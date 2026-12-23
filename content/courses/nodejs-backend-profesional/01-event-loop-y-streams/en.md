---
title: Event loop, streams and Node.js LTS lifecycle
slug: event-loop-and-streams
objective: Diagnose event loop blocking, handle stream backpressure, and choose the right Node.js LTS release line.
minutes: 50
---

## The real-world situation

Lucía is a backend developer at a logistics company. Their Node.js API serves shipment tracking for 40,000 customers and, for months, p99 latency stayed under 90 ms. One Monday, the sales team starts downloading a new monthly delivery report as a compressed CSV. From that moment, every download freezes the instance for several seconds: the `/healthz` endpoint stops responding, Kubernetes restarts the pod, and customers who only wanted to look up a tracking number get `502` errors.

The report code looked harmless: an `async` function that read every row, built one giant string with `JSON.stringify`, compressed it with `zlib.gzipSync`, and sent it with `res.end()`. Nobody spotted the problem in code review, because the word `async` gave a false sense that the work "ran somewhere else". This lesson teaches you to see what the team missed: what the main thread actually executes, how memory flows through a stream, and which Node.js release line to build on.

## The concept

Node.js runs your JavaScript on **a single main thread** driven by the **libuv event loop**. That model scales to tens of thousands of connections because network waiting (TCP sockets, HTTP, database queries) is delegated to the operating system through `epoll`, `kqueue` or `IOCP`, and the thread only wakes a callback when data is ready. While that thread runs synchronous code, however, the whole process goes deaf: it accepts no requests, answers no probes and flushes no buffers.

Each loop iteration walks through fixed phases: **timers** (`setTimeout`, `setInterval`), **pending callbacks**, **poll** (reading and dispatching I/O), **check** (`setImmediate`) and **close callbacks**. Between phases, the `process.nextTick` and microtask queues (`Promise.then`, `queueMicrotask`) are drained completely. That is why a recursive `process.nextTick` or an endless chain of resolved promises also blocks the server: the loop never reaches the `poll` phase.

Not all I/O is handled by the operating system. File operations (`fs`), `dns.lookup`, asynchronous compression (`zlib`) and expensive cryptography (`crypto.scrypt`, `pbkdf2`) use the **libuv thread pool**, with 4 threads by default, tunable through `UV_THREADPOOL_SIZE` before the process starts using it. When that pool saturates, requests wait even if the CPU is idle.

| Workload type | Event loop impact | Recommended strategy |
|---|---|---|
| Asynchronous HTTP or SQL | None; the OS handles the wait | Bounded concurrency and timeouts |
| Asynchronous `fs.promises`, `zlib` or `crypto.scrypt` | Uses the libuv thread pool | Watch saturation and cap concurrency |
| `JSON.parse` of tens of MB, `gzipSync`, backtracking regexes | **Blocks the whole process** | Chunked streams, payload limits or `worker_threads` |

The second piece is **streams** and **backpressure**. When a fast producer (a file, a SQL cursor) feeds a slow consumer (a mobile client on poor coverage), chunks pile up in memory. Every `Writable` has a `highWaterMark`; when `write(chunk)` returns `false`, the producer must pause until the `drain` event. The `pipeline` function from `node:stream/promises` does all of this for you: it propagates backpressure, destroys the chain when any link fails, and closes descriptors.

The third piece is the **support line**. Up to Node.js 26, even versions were LTS and odd ones were short-lived *Current* branches. Starting with Node.js 27, the project moves to a yearly schedule: each major version ships in April, becomes LTS in October, and gets 36 months of total support.

| Line | Status in December 2026 | End of life | Recommended use |
|---|---|---|---|
| **Node.js 26** | Active LTS (since Oct 2026) | April 2029 | New services; ships Temporal by default, V8 14.6 and Undici 8 |
| **Node.js 24** | Maintenance LTS | April 2028 | Stable production with a migration plan to 26 |
| **Node.js 22** | Maintenance LTS | April 2027 | Migrate this quarter |
| **Node.js 20 and 25** | **EOL** | Expired | Retire; no more security patches |
| **Node.js 27** | Alpha (first on the yearly schedule) | April 2030 | Compatibility testing only until its April 2027 release |

## Worked example

Lucía starts by measuring instead of guessing. The team enables `monitorEventLoopDelay` from `node:perf_hooks` and exports the 99th percentile as a metric:

```ts
import { monitorEventLoopDelay } from 'node:perf_hooks';

const lag = monitorEventLoopDelay({ resolution: 20 });
lag.enable();
setInterval(() => {
  metrics.gauge('event_loop_lag_p99_ms', lag.percentile(99) / 1e6);
  lag.reset();
}, 10_000);
```

The dashboard shows 2.3 s lag spikes exactly when the report is downloaded. A CPU profile taken with `node --cpu-prof` confirms that `JSON.stringify` and `gzipSync` consume 92% of the time in those spikes. The report has 380,000 rows and the final string weighs 410 MB before compression, which also pushes pod memory to 1.4 GB.

The fix replaces the giant string with a flow: a database cursor that emits rows, a `Transform` that turns each row into a CSV line, and an asynchronous `createGzip()`, all joined with `pipeline` into the HTTP response:

```ts
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

res.setHeader('Content-Type', 'text/csv');
res.setHeader('Content-Encoding', 'gzip');
await pipeline(db.streamDeliveries(month), toCsvLine, createGzip(), res);
```

After the deployment, p99 lag returns to 18 ms during downloads, peak memory drops to 90 MB, and the liveness probe never fails again. If a client cancels halfway through, `pipeline` destroys the cursor and releases the pool connection, something the original code never did. To finish, Lucía schedules the migration from Node.js 22 to Node.js 26 before April 2027.

## Common mistakes and anti-patterns

| Anti-pattern | Why it fails | Professional alternative |
|---|---|---|
| Wrapping `gzipSync` or a huge `JSON.stringify` in an `async` function | `async` does not switch threads; the work stays synchronous | Streams with `pipeline` or a bounded `worker_threads` pool |
| Reading 500 MB with `fs.promises.readFile()` to forward it | Loads everything into RAM and triggers OOM under concurrency | `createReadStream` + `pipeline` |
| Ignoring the `false` returned by `res.write(chunk)` | The buffer grows without bound for slow clients | Pause until `drain` or use `pipeline` |
| Using `.pipe()` without error handling | A failure midway leaves descriptors and connections open | `pipeline`, which destroys the whole chain |
| Raising `UV_THREADPOOL_SIZE` to 128 "just in case" | More threads compete for CPU and memory without fixing the cause | Measure saturation and cap `fs`/`crypto` concurrency |
| Keeping Node.js 20 in production | It no longer receives security patches | Plan the migration to 24 or 26 with regression tests |

## Professional judgment

A professional backend treats the main thread as a scarce resource. The question you ask in every code review is not "is this function `async`?", but "how much synchronous CPU time does it use per request, and how does that grow with the input size?". Any operation whose cost depends on the size of a file, a payload or a query must be processed in chunks or off the main thread.

Always measure before optimizing: event loop lag, thread pool usage and memory per request tell you where the problem is; the CPU profile tells you which line causes it. Alert on sustained p99 lag above 50–100 ms, because it shows up long before health checks fail.

As for versions, choose the active LTS for new services and never let a line reach end of life in production. With the yearly schedule arriving in 2027, the upgrade cadence becomes predictable: plan one migration per year, run it with the test suite and a canary deployment, and review the documented breaking changes, such as the removal of the internal `_stream_*` modules in Node.js 26.

## Checklist

- [ ] I measure event loop lag (p99) and have an alert configured.
- [ ] No route runs synchronous work whose cost grows with input size.
- [ ] I chain streams with `pipeline` and respect backpressure.
- [ ] I know which operations use the libuv thread pool and cap their concurrency.
- [ ] My services run on an LTS line with a planned migration date.

:::callout[Key idea]{type="key"}
`async` does not mean "on another thread". The event loop serves thousands of clients only if none of them steals synchronous CPU; process in chunks with `pipeline`, measure lag, and always run on an LTS line.
:::
