---
title: Server resilience, timeouts and production fault defense
slug: server-resilience-and-timeouts
objective: Resolve Node.js API latency and outage incidents using timeouts, CPU isolation, and safe degradation.
minutes: 50
---

## The real-world situation

Rodrigo is on call at an electronic invoicing software company. Every invoice the API issues must be stamped by an external tax provider. One Friday at 18:10, the provider starts answering in 30 seconds instead of 300 ms. The API has no timeout on that call, so every request holds a socket and a database pool connection while it waits. Within four minutes the pool is exhausted, routes unrelated to stamping (looking up customers, downloading PDFs) also hang, and the gateway starts cutting requests at 15 seconds with `504`.

To make matters worse, the HTTP client retries automatically three times with no delay, so the degraded provider receives four times more traffic exactly when it can least handle it. A localized failure in one dependency has become a full outage. This lesson is about setting explicit limits so that someone else's problem does not become your incident.

## The concept

In a single-threaded server with shared resources, failures cascade. The three most common root causes amplify each other: **outbound calls without timeouts**, which hold sockets and connections; **event loop blocking**, which freezes every route and makes the liveness probe fail; and **restarts without graceful shutdown**, which add bursts of `502` to every recovery attempt.

The defense is to put a limit on every resource:

| Mechanism | What it protects | Node.js configuration |
|---|---|---|
| **Client timeouts** | Sockets and connection pool | `fetch(url, { signal: AbortSignal.timeout(4000) })` |
| **Server timeouts** | *Slowloris* and load balancer races | `headersTimeout`, `requestTimeout` and `keepAliveTimeout` above the balancer |
| **Input limits** | Memory and the JSON parser | Maximum body size (e.g. 256 KB) and per-instance concurrency |
| **Safe retries** | Transient failures (`503`, `429`, network) | *Exponential backoff* with *jitter*, 2–3 attempts, idempotent operations only |
| **Circuit breaker** | Cascades when a provider is down | *closed → open → half-open* states; fail fast with `503` and `Retry-After` |
| **Bulkhead** | Isolation between features | A dedicated pool or concurrency limit per dependency |
| **CPU isolation** | Event loop latency | `pipeline()`, bounded `worker_threads` or external queues |

All these limits are governed by an **end-to-end time budget**: the sum of timeouts, retry delays and processing must stay below the gateway timeout. Otherwise your service burns CPU and connections producing responses nobody will receive.

With `AbortSignal.any()` you combine client cancellation with your own timeout, so if the user closes the connection, the outbound call is cancelled and no ghost work remains:

```ts
const signal = AbortSignal.any([requestSignal, AbortSignal.timeout(4_000)]);
const response = await fetch('https://tax.partner.internal/stamp', {
  method: 'POST',
  body: payload,
  signal,
});
```

## Worked example

After the incident, Rodrigo redesigns the stamping call starting from the budget. The gateway cuts at 15 s, so 2 s are reserved for the rest of the request and 13 s remain for the provider. With a 4 s timeout per attempt, 2 attempts and a 200–400 ms jittered delay, the worst case is 4 + 0.4 + 4 = 8.4 s: it fits with margin.

Next comes a circuit breaker: if more than 50% of a 20-request window fails, the circuit goes *open* and for 30 s immediately answers `503` with `Content-Type: application/problem+json` and `Retry-After: 30`, without touching the provider. After that it enters *half-open*, lets one probe request through, and returns to *closed* if it succeeds. Unstamped invoices are stored with status `pending_stamp` in a queue, and a worker retries them once the provider recovers, using one `Idempotency-Key` per invoice so nothing is stamped twice.

Finally, a bulkhead: stamping may use only 10 of the pool's 40 connections at once. During the provider's next slowdown, p99 latency for customer and PDF routes stays at 120 ms, the gateway logs no `504`, and the 1,800 pending invoices stamp themselves within 11 minutes once the provider is back to normal.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| Outbound calls without timeouts | Sockets and connections held until the pool runs out | `AbortSignal.timeout` on every call |
| Retrying instantly in a loop (*retry storm*) | Multiplies load on a saturated provider | Exponential backoff with jitter and an attempt cap |
| Retrying `400`, `422` or payments without an `Idempotency-Key` | Duplicates side effects or repeats client errors | Retry only transient failures on idempotent operations |
| Timeouts that add up to more than the gateway's | Work nobody receives and internal saturation | End-to-end time budget |
| `process.on('uncaughtException', () => {})` | The process keeps serving in an inconsistent state | Log, drain within a bound, and exit with `1` |
| Raising the liveness timeout to hide blocking | Users keep waiting and the problem persists | Diagnose blocking with a CPU profile and lag metrics |

## Professional judgment

Resilience is not about avoiding every failure but about deciding in advance how your system fails. For each dependency, ask: how long am I willing to wait? What happens if it does not answer? Can I return something useful without it? The answers become timeouts, a circuit breaker and a concrete degradation, such as queuing the work or serving cached data.

Retry with discipline: only transient errors, only idempotent operations, and always with growing, randomized delays. An uncontrolled retry is the fastest way to turn someone else's degradation into your own outage.

For fatal errors, favor consistency over keeping the process alive: log the error with its `traceparent`, start a bounded drain, and let the orchestrator bring up a healthy replica. A process that stays alive with corrupted memory is more dangerous than one that restarts.

## Checklist

- [ ] Every outbound call has a timeout and is cancelled if the client disconnects.
- [ ] The sum of timeouts and retries fits inside the gateway timeout.
- [ ] Retries use jittered backoff and apply only to idempotent operations.
- [ ] Critical dependencies have a circuit breaker and their own concurrency limit.
- [ ] Fatal errors are logged and trigger an orderly restart.

:::callout[Key idea]{type="key"}
Put a limit on every resource and a budget on every request: timeouts, disciplined retries, circuit breakers and bulkheads keep one dependency's failure from becoming the outage of your whole service.
:::
