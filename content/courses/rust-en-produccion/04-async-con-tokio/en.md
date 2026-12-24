---
title: Async with Tokio
slug: async-with-tokio
objective: Diagnose asynchronous Rust code with Tokio that blocks the runtime, loses tasks or cancels work halfway.
minutes: 50
---

## A real situation

Your bookings service queries three providers per request. It uses `async` everywhere and still gets stuck with 100 users: responses arrive in bursts and even `/health` takes seconds. The CPU is busy on a single core. On top of that, some confirmation emails are never sent, without any error in the log. The code compiles, and the Rust compiler is demanding, but it cannot warn you that you are blocking the runtime.

## The concept

**A future does nothing until it is awaited.** Calling an `async` function returns a `Future`: a description of the work. It runs when you `.await` it or hand it to the runtime. Forgetting the `.await` produces a compiler warning (*futures do nothing unless you `.await` or poll them*).

**Tokio shares tasks among a few threads.** A task gives up its thread **only at each `.await`**. Between two `.await` points, the code must be short: if it computes for 200 ms or calls `std::thread::sleep`, that thread serves nobody else. That is *blocking the runtime*.

- To wait: `tokio::time::sleep`, never `std::thread::sleep`.
- For blocking code or long computation: `tokio::task::spawn_blocking`, which uses separate threads.

**Concurrency inside a function or in tasks:**

- `tokio::join!(a, b)` advances several futures at once in the same task and waits for them all. `try_join!` ends at the first error.
- `tokio::spawn(f)` creates an independent task that **starts immediately**. It returns a `JoinHandle`: if you discard it, the task goes on, but you lose its result and its errors.
- `JoinSet` groups tasks and hands them over as they finish. When dropped, it cancels the remaining ones.

**Cancelling means no longer advancing.** If a future is dropped, it stops at whichever `.await` it was on. It happens with `timeout`, with the losing branches of `select!` and when a client disconnects. That is why an operation with two steps that must go together can be left halfway.

**`Send` across an `.await`.** A task can change threads at each `.await`, so everything it holds must be `Send`. A standard library `MutexGuard` is not, and the compiler rejects it: *future cannot be sent between threads safely*.

## Worked example

**Step 1. Query at the same time, with a time limit.**

```rust
async fn quotes(seat: u32) -> Result<(Quote, Quote), QuoteError> {
    let both = async { tokio::try_join!(fetch_quote("north", seat), fetch_quote("south", seat)) };
    tokio::time::timeout(Duration::from_millis(800), both)
        .await
        .map_err(|_| QuoteError::Timeout)?
}
```

Two 300 ms calls take about 300 ms, not 600. If time runs out, both are cancelled.

**Step 2. Take the heavy work out of the runtime.**

```rust
let pdf = tokio::task::spawn_blocking(move || render_ticket(&booking)).await?;
```

`/health` responds instantly again, because generating the PDF no longer occupies Tokio's threads.

**Step 3. Do not lose errors in loose tasks.** The email was sent with `tokio::spawn(send_email(…))` and nobody looked at the result:

```rust
let mut tasks = JoinSet::new();
for booking in bookings {
    tasks.spawn(send_email(booking));
}
while let Some(result) = tasks.join_next().await {
    match result {
        Ok(Ok(())) => {}
        Ok(Err(error)) => tracing::error!(%error, "email not sent"),
        Err(error) => tracing::error!(%error, "the task panicked"),
    }
}
```

There are two levels of error: the one from your function and the `JoinError`, which signals a panic or a cancellation.

**Step 4. Release the lock before awaiting.**

```rust
let user = {
    let sessions = state.sessions.lock().unwrap();
    sessions.get(&token).cloned()
}; // the lock is released here
let profile = load_profile(user).await;
```

`std::sync::Mutex` is fine in asynchronous code if the lock is brief and does not cross an `.await`. `tokio::sync::Mutex` is for when it has to cross one.

**Step 5. Shut down in order.** A `CancellationToken`, from the `tokio-util` package, notifies the tasks. Each one checks it in a `select!`, finishes what it has in hand and leaves. `main` waits for all of them with a maximum time.

:::callout[Try it on your machine]{type="tip"}
Create a service with two routes: one that does a 3-second `std::thread::sleep` and `/health`. Send as many requests to the first one as you have cores and call `/health`. Repeat with `tokio::time::sleep`. To see it live, try `tokio-console`.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `std::thread::sleep` or long computation in a task | The whole service gets stuck | `tokio::time::sleep` or `spawn_blocking` |
| `.await` one after another without dependency | Latency is the sum | `join!` or `try_join!` |
| `tokio::spawn` without looking at the result | Errors nobody sees | `JoinSet` or awaiting the handle |
| A lock that crosses an `.await` | The future is not `Send` | Limit its scope |
| Starting one task per item without a cap | Memory and connections exhausted | `Semaphore` or `buffer_unordered(n)` |

## Professional judgment

Use async when the program spends its time **waiting** for many things; for computation, threads or `rayon`. Do not make a function asynchronous if it waits for nothing: `async` spreads to everyone who calls it. Choose a single runtime, which in practice is Tokio, and compatible libraries. And for each `select!` or `timeout`, ask yourself what happens if the future is cut at that very `.await`: if the answer is "it charges but does not save", move it to a task of its own.

## Checklist

- [ ] No task computes or blocks between two `.await` points.
- [ ] Independent work is awaited together, with a time limit.
- [ ] Every task started has someone who collects its result.
- [ ] No standard lock crosses an `.await`.
- [ ] I know what is left halfway if each operation is cancelled.

:::callout[Key idea]{type="key"}
In Tokio, a task only gives up its thread at each `.await`. Do not block between them, collect the result of whatever you start and think about what happens on cancellation.
:::
