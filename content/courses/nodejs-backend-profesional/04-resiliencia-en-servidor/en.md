---
title: Server resilience, timeouts and production fault defense
slug: server-resilience-and-timeouts
objective: Resolve Node.js API latency and outage incidents using timeouts, CPU isolation, and safe degradation.
minutes: 45
---

## Cascading failures in a production Node.js API

In a single-threaded server sharing sockets and connection pools, a localized defect rapidly turns into a full outage. Three root causes routinely compound one another in production:

1. **Unbounded outbound calls:** a `fetch()` or SQL query with no timeout holds sockets, promises, and pool slots indefinitely whenever an upstream vendor slows down.
2. **Event loop starvation:** synchronous compression, multi-megabyte serialization, or catastrophic regex backtracking freezes every route and causes the orchestrator to restart pods when `/healthz` times out.
3. **Unclean shutdowns and crashes:** killing processes without draining in-flight requests or setting `keepAliveTimeout` below the load balancer's idle timeout triggers bursts of `502 Bad Gateway` errors.

## Defense layers and production budgets

Every network, memory, and compute boundary requires explicit limits before shipping:

| Mechanism | What it protects | Concrete Node.js setup |
|---|---|---|
| **Outbound timeouts** | Sockets and connection pools | `fetch(url, { signal: AbortSignal.timeout(4000) })` |
| **Server timeouts** | *Slowloris* attacks and `502` races | Tune `headersTimeout`, `requestTimeout`, and `keepAliveTimeout` > LB idle (e.g. 65 s vs 60 s) |
| **Ingress limits** | Process RAM and JSON parser | Enforce body size caps (e.g. 256 KB for JSON) and per-instance concurrency bounds |
| **Safe retries** | Transient faults (`503`, `429`, network) | Exponential backoff + jitter, max 2–3 attempts, strictly for idempotent calls |
| **Circuit breaker & bulkhead** | Cascading upstream failure | *Closed → open → half-open* transitions; fail fast with `503` (RFC 9457) and `Retry-After` |
| **CPU isolation** | Event loop p99 latency | `pipeline()` streams, bounded `worker_threads`, or an async job queue |

```ts
const controller = AbortSignal.any([
  requestSignal,
  AbortSignal.timeout(4_000),
]);

const response = await fetch('https://tax.partner.internal/stamp', {
  method: 'POST',
  body: payload,
  signal: controller,
});
```

Combining `requestSignal` with `AbortSignal.any()` cancels the downstream call as soon as the caller disconnects, eliminating wasted server work. Once an upstream dependency crosses the failure threshold, a **circuit breaker** trips to *open* to fail fast without exhausting sockets, then probes recovery cautiously in *half-open* state.

## Fatal errors and antipatterns that worsen outages

- `✗` Tight-loop immediate retries (*retry storm*): amplifies load precisely when an upstream service is struggling, and retrying `400`/`422` or non-idempotent payments without an `Idempotency-Key` creates duplicate side effects.
- `✗` Swallowing crashes via `process.on('uncaughtException', () => {})`: keeps serving live traffic from corrupted process state.
- `✓` Emit structured JSON logs for fatal exceptions and `unhandledRejection` correlated with W3C Trace Context (`traceparent`), run a bounded drain, and exit with status `1` so the orchestrator replaces the instance cleanly.

:::callout[End-to-end latency budget]{type="key"}
The combined duration of downstream timeouts and retries must always stay below the API gateway or load balancer timeout. If your Node.js service retries for 25 seconds while the gateway cuts off at 15, your backend burns CPU and database connections computing answers no client will ever read.
:::
