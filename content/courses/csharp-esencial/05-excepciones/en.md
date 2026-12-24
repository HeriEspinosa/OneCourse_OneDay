---
title: Exceptions and releasing resources
slug: exceptions
objective: Handle exceptions with when filters, retry only transient failures and release resources with using.
minutes: 50
---

## A real situation

The billing service fails in the middle of the night and the log only says "Payment error". A `catch (Exception)` captures everything, logs it without detail and carries on. Three problems were hiding behind that message: the provider was taking too long to respond, some customers had been deleted and there was a programming bug. All three were retried five times. On top of that, every failure left a connection open, until the database stopped accepting new ones.

## The concept

**An exception interrupts the normal flow** and travels up the call stack until someone catches it. Whoever catches it must **know what to do with it**. If not, it is better to let it through.

**Catch the specific type.** The `catch` blocks are evaluated in order: concrete types first and general ones afterwards. The other way round does not compile (CS0160).

**Filters with `when`.** A filter decides whether the block applies **before** the exception is caught. If it returns `false`, the exception continues as if that `catch` did not exist:

```csharp
catch (Exception ex) when (IsTransient(ex) && attempt < maxAttempts)
```

**`throw;` preserves the origin.** `throw ex;` resets the stack trace and you lose the line where the failure started (the analyzer warns with CA2200). To rethrow, write `throw;` and nothing else. To add context, throw a new exception and pass the original one as `InnerException`.

**`using` always releases.** Files, connections and transactions implement `IDisposable`. With `using var connection = …;`, `Dispose` is called when leaving the scope, with or without an error, and in reverse order of creation. It is the short form of a `try`/`finally`. For asynchronous resources there is `await using`.

**When not to use exceptions.** They are for the exceptional: they cost far more than an `if` and hide the flow. A form with wrong data is an expected case: use `TryParse`, return null or a result with the errors. Arguments that should never be wrong are protected with exceptions, and .NET has ready-made methods: `ArgumentException.ThrowIfNullOrWhiteSpace(id)`.

**Transient or permanent.** A transient failure may go away by itself: a timeout, a 503, a 429. A permanent one will always repeat: a 404, invalid data, a bug. Retrying a permanent failure only adds load and delay.

## Worked example

**Step 1. Name what is transient.** A pattern describes it in a single place:

```csharp
static bool IsTransient(Exception ex) => ex is TimeoutException
    or TaskCanceledException { InnerException: TimeoutException }
    or HttpRequestException
    {
        StatusCode: HttpStatusCode.ServiceUnavailable or HttpStatusCode.TooManyRequests
    };
```

`HttpClient` signals its own timeout with a `TaskCanceledException` whose cause is a `TimeoutException`; that is why it is in the pattern.

**Step 2. Retry with a limit and a growing wait.**

```csharp
async Task<T> WithRetryAsync<T>(
    Func<CancellationToken, Task<T>> action, int maxAttempts, CancellationToken ct)
{
    for (var attempt = 1; ; attempt++)
    {
        try
        {
            return await action(ct);
        }
        catch (Exception ex) when (IsTransient(ex) && attempt < maxAttempts)
        {
            var wait = 200 * Math.Pow(2, attempt - 1) + Random.Shared.Next(100);
            await Task.Delay(TimeSpan.FromMilliseconds(wait), ct);
        }
    }
}
```

On the last attempt the filter returns `false`, and the original exception reaches the caller intact. No second `catch` is needed. The random part of the wait prevents every client from retrying at the same time.

**Step 3. Add context at the edge of the module.**

```csharp
sealed class PaymentUnavailableException(string paymentId, Exception inner)
    : Exception($"Payment {paymentId} could not be processed", inner)
{
    public string PaymentId { get; } = paymentId;
}
```

The log shows which payment failed, and the inner exception keeps the technical cause.

**Step 4. A single general catch point.** In ASP.NET Core, a global handler logs the unexpected once and responds with a 500 without internal details. Showing the stack trace to the client would reveal information that is useful to an attacker.

**Step 5. Beware of charging twice.** A `TimeoutException` does not tell you whether the charge went through. Before retrying an operation that moves money, send an idempotency key so that the provider discards the duplicate.

:::callout[Try it on your machine]{type="tip"}
In a real project, do not write your own retry policy: use `Microsoft.Extensions.Http.Resilience`, which adds waits, limits and circuit breakers to `HttpClient`. Here you write it by hand to understand what it decides for you.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Empty `catch (Exception)` | Failures nobody sees | Catch the specific type or let it through |
| `throw ex;` | The trace starts at the `catch` | `throw;` |
| Retrying any error | Useless calls after a 404 | A `when` filter with the transient ones |
| Not releasing connections | They run out after many failures | `using` or `await using` |
| Exceptions to validate input | Lots of `catch` in the normal flow | `TryParse` or a result with errors |

## Professional judgment

Before writing a `catch`, answer what you will do: **recover**, **add context** or **translate** the error at the edge. If it is none of the three, it does not belong there. Create your own exceptions only when someone will catch them differently. Log each failure once, where the decision about it is made. And do not catch `OperationCanceledException` as if it were an error: it means someone asked to stop.

## Checklist

- [ ] Every `catch` has a clear reason.
- [ ] I retry only transient failures, with a maximum and a wait.
- [ ] I rethrow with `throw;` and keep the cause in `InnerException`.
- [ ] Everything that is `IDisposable` is in a `using`.
- [ ] The client never sees stack traces or internal details.

:::callout[Key idea]{type="key"}
Catch only what you know how to solve: a `when` filter separates transient from permanent, `throw;` preserves the origin and `using` releases resources no matter what.
:::
