---
title: Event loop, streams and Node.js LTS lifecycle
slug: event-loop-and-streams
objective: Diagnose event loop blocking, handle stream backpressure, and choose the right Node.js LTS release line.
minutes: 45
---

## One JavaScript thread over libuv asynchronous I/O

Node.js runs your JavaScript on a single main thread driven by the **libuv event loop**. That model handles tens of thousands of concurrent connections because network operations (TCP sockets, HTTP calls, database queries) are delegated to the operating system (`epoll`, `kqueue`, or `IOCP`) and invoke a callback only when data is ready.

Each loop tick passes through distinct phases: **timers** (`setTimeout`, `setInterval`), **pending callbacks**, **poll** (reading and dispatching I/O events), **check** (`setImmediate`), and **close callbacks**. Between phase transitions, Node.js drains `process.nextTick` and the microtask queue (`Promise.then`, `queueMicrotask`). A recursive `process.nextTick` chain starves the `poll` phase and freezes every open socket.

Not all I/O is kernel-driven: filesystem calls (`fs`), blocking DNS lookups (`dns.lookup`), compression (`zlib`), and heavy crypto (`crypto.scrypt`) execute on the **libuv thread pool** (4 threads by default, tunable via `UV_THREADPOOL_SIZE` before work starts).

## Asynchronous I/O versus CPU-bound tasks

While the main thread runs synchronous JavaScript, the server stops accepting requests and misses health probes.

| Workload | Event loop impact | Production strategy |
|---|---|---|
| Async HTTP or SQL queries | None; wait handled by the OS | Bounded concurrency and timeouts |
| Async `fs.promises`, `zlib`, or `crypto.scrypt` | Consumes the libuv thread pool | Monitor pool saturation and concurrency |
| Huge `JSON.parse`, `gzipSync`, catastrophic regex | **Blocks the entire server** | Chunked streaming, payload limits, or `worker_threads` |

- `✗` Wrapping `zlib.gzipSync(buffer)` inside an `async` function: it still executes synchronously on the main thread.
- `✓` Streaming with `zlib.createGzip()` or offloading heavy computation to a bounded `worker_threads` pool.

## Streams and backpressure

When reading a large file or query result for a slower HTTP client, the producer emits chunks faster than the consumer drains its buffer. Ignoring that imbalance buffers data in RAM until the container crashes with **OOM**.

- `✗` Loading 500 MB with `fs.promises.readFile()` or calling `res.write(chunk)` without checking for a `false` return value.
- `✓` Composing source, transforms, and destination with `pipeline` from `node:stream/promises`: it propagates backpressure, aborts the chain on errors, and closes descriptors cleanly.

```ts
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

await pipeline(
  createReadStream('/data/report.ndjson'),
  createGzip(),
  response,
);
```

When writing manually, if `writable.write(chunk)` returns `false` (buffer reached `highWaterMark`), call `readable.pause()`, wait for the `drain` event, and resume with `readable.resume()`.

## Node.js LTS support lifecycle (December 2026)

Production workloads belong exclusively on **LTS** (even-numbered) release lines. Odd-numbered lines are short-lived *Current* releases intended for early testing.

| Release line | Status (Dec 2026) | End of life | Recommended use |
|---|---|---|---|
| **Node.js 26 (`Lithium`)** | Active LTS | April 2029 | New services and target upgrades |
| **Node.js 24 (`Krypton`)** | Maintenance LTS | April 2028 | Stable production; native type-stripping and OpenSSL 3.5 |
| **Node.js 22 (`Jod`)** | Maintenance LTS | April 2027 | Keep only with an active upgrade plan |
| **Node.js 20** | **EOL** (Apr 2026) | Expired | Retire immediately; no security patches |

:::callout[Measure lag before optimizing]{type="tip"}
Enable `monitorEventLoopDelay({ resolution: 20 })` from `node:perf_hooks` and export its p99 metric. Sustained lag above 50 ms exposes synchronous bottlenecks or GC pressure well before health probes fail.
:::
