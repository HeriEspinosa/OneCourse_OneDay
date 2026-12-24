---
title: Asynchrony with async and await
slug: async-await
objective: Write asynchronous code with async/await, Task.WhenAll and CancellationToken without blocking threads or losing exceptions.
minutes: 50
---

## A real situation

A customer's summary page takes 900 ms: it asks for the profile, the orders and the recommendations one after another, at 300 ms each. Under load it is worse: with 200 users at once, requests queue up even though the CPU is at 10%. The code contains `GetOrdersAsync(id).Result`, which keeps a thread idle while it waits for the network. And when a user closes the tab, the server keeps working for nobody.

## The concept

**`await` waits without holding a thread.** When a method reaches an `await` on something that has not finished, it is suspended and **gives the thread back**, which serves another request. When the response arrives, the method continues. Asynchrony does not make a query faster: it lets you serve more users with the same threads.

**An `async` method returns `Task` or `Task<T>`.** The task represents the work in progress: it can finish well, fail or be cancelled. If it fails, the exception is stored in it and rethrown when you `await` it. A task nobody awaits takes its error away silently.

**Sequential or concurrent.** The task starts **when you call the method**, not when you await it:

```csharp
var a = await GetAAsync(); // B does not start until A finishes
var b = await GetBAsync();

var taskA = GetAAsync();   // both start now
var taskB = GetBAsync();
await Task.WhenAll(taskA, taskB);
```

`Task.WhenAll` returns the results **in the order of the tasks**, not in the order they finish. If several fail, `await` rethrows a single exception; all of them remain in the `Exception` property of the combined task.

**Async all the way.** `.Result` and `.Wait()` block the thread. In desktop applications they can cause a deadlock; in ASP.NET Core they exhaust the available threads under load. If a method waits for something asynchronous, it must be `async` too, all the way up to the controller.

**`async void` only for event handlers.** The caller can neither await it nor catch its errors: an exception inside it ends the process.

**Cooperative cancellation.** A `CancellationToken` signals that the result is no longer needed. It does not stop anything by force: each operation must receive it and respect it. That is why it is passed to every call.

## Worked example

**Step 1. Start together whatever does not depend on each other.** The 900 ms drop to about 300:

```csharp
app.MapGet("/customers/{id}/summary", async (string id, CustomerApi api, CancellationToken ct) =>
{
    var profile = api.GetProfileAsync(id, ct);
    var orders = api.GetOrdersAsync(id, ct);
    var tips = api.GetTipsAsync(id, ct);
    await Task.WhenAll(profile, orders, tips);
    return new Summary(await profile, await orders, await tips);
});
```

After `WhenAll`, each `await` returns its result instantly. ASP.NET Core supplies `ct` and cancels it if the client disconnects.

**Step 2. Set a time limit.** Recommendations are optional and must not delay the page:

```csharp
using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
cts.CancelAfter(TimeSpan.FromMilliseconds(400));
var tips = api.GetTipsAsync(id, cts.Token);
```

The linked token is cancelled for either reason: the client left or time ran out. When awaiting `tips`, catch `OperationCanceledException` and return an empty list if `ct` has not been cancelled.

**Step 3. Limit concurrency in batches.** Starting 10,000 calls with `WhenAll` would bring the provider down. To process many items:

```csharp
await Parallel.ForEachAsync(
    customerIds,
    new ParallelOptions { MaxDegreeOfParallelism = 8, CancellationToken = ct },
    async (id, token) => await api.SyncAsync(id, token));
```

**Step 4. Do not share what does not support concurrency.** An Entity Framework `DbContext` allows only one operation at a time. Running two queries in parallel takes two contexts.

:::callout[Try it on your machine]{type="tip"}
Create two methods with `await Task.Delay(300)` and use `Stopwatch` to measure the sequential version and the `Task.WhenAll` one. Then replace an `await` with `.Result` and run `dotnet-counters monitor` under load: you will see the thread pool queue grow.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `.Result` or `.Wait()` | Queued requests with low CPU | `await` up to the entry point |
| Needless `await` inside a `foreach` | The duration is the sum of all the calls | `Task.WhenAll` or `Parallel.ForEachAsync` |
| Forgetting an `await` | Warning CS4014 and errors that vanish | Await the task |
| `async void` | The process ends without reaching the `catch` | Return `Task` |
| `await` inside `lock` | Error CS1996 | `SemaphoreSlim` with `WaitAsync` |

## Professional judgment

Use asynchrony to wait for **input and output**: network, disk, database. For heavy computation it adds nothing, and wrapping it in `Task.Run` inside a web request just swaps one thread for another. Parallelize what is independent, always with a limit when the user decides the number of items. Accept a `CancellationToken` in every public asynchronous method and pass it all the way down. And decide for each call what happens if it is slow, if it fails and if nobody is waiting for the answer anymore.

## Checklist

- [ ] There is no `.Result`, `.Wait()` or `async void` in my server code.
- [ ] Independent work starts together and is awaited with `Task.WhenAll`.
- [ ] The `CancellationToken` reaches the last call.
- [ ] Batches have a maximum concurrency.
- [ ] No task is left without being awaited.

:::callout[Key idea]{type="key"}
`await` frees the thread while you wait. Start independent work together, await everything you start, pass the cancellation token and never block with `.Result`.
:::
