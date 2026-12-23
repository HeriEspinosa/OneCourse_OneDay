---
title: Controlled concurrency, worker threads and request context
slug: concurrency-and-worker-threads
objective: Design bounded concurrency in Node.js by combining promise limits, worker_threads pools, and per-request context.
minutes: 50
---

## The real-world situation

Elena works on an online training platform that sells courses to companies. A new customer uploads a CSV with 12,000 employees to enroll them in bulk. The import endpoint does what seems natural: `await Promise.all(rows.map(createStudent))`. In under a second it fires 12,000 queries at a pool of 20 connections; most wait in line, many exceed their timeout, the database hits 100% CPU, and every other customer sees the platform down for five minutes.

That same month a second problem appears: when a learner finishes a course, the API generates the PDF certificate on the main thread. Each PDF takes 250 ms of CPU and, during end-of-quarter peaks, event loop lag exceeds 3 seconds. Elena realizes there are two opposite problems: too much uncontrolled I/O concurrency and too much CPU work on the wrong thread. On top of that, the logs make it impossible to tell which line belongs to which import.

## The concept

**Bounded I/O concurrency.** `Promise.all` limits nothing: it starts every promise at once. For large batches, the right tool is a **concurrency limit** (a semaphore): at most *N* tasks in flight and, when one finishes, the next starts. The value of *N* is not picked at random; it comes from the scarcest resource, usually the connection pool or the provider's rate limit. Combine the limit with `Promise.allSettled` when every item must be processed even if some fail, and with `AbortSignal` to cancel the batch if the client leaves.

**CPU off the main thread.** **`worker_threads`** run JavaScript on threads with their own event loop and heap. They are the right choice for CPU work: generating PDFs, resizing images, compressing or parsing large files. Creating a worker costs tens of milliseconds and memory, so production code uses a fixed-size **pool** (for example with Piscina) with a bounded queue. Data travels between threads through `postMessage`, which copies via *structured clone*; for large buffers, transfer an `ArrayBuffer` instead of copying it.

| Tool | Solves | Does not solve |
|---|---|---|
| Concurrency limit (semaphore) | Saturation of pools, external APIs and memory | CPU work on the main thread |
| `worker_threads` pool | Heavy CPU without blocking the event loop | Massive I/O; adds message copy cost |
| `cluster` module | Several processes on one machine without an orchestrator | On Kubernetes, scaling replicas is better |
| External queue (BullMQ, SQS) | Long work, retries and spikes | Immediate synchronous responses |
| `AsyncLocalStorage` | Per-request context (requestId, tenant) | Sharing state across threads or processes |

**Per-request context.** `AsyncLocalStorage`, from `node:async_hooks`, propagates a store through every asynchronous operation born from a request. It is the foundation for every log line, query and trace span carrying the same `requestId` or `traceparent` without passing it as a parameter through every function.

In containers, size pools by the **pod's CPU limit**, not by the cores of the host machine. A pod with 2 vCPU and a 16-worker pool only gets more context switches and more memory use.

## Worked example

Elena rewrites the import with a limit of 8 simultaneous tasks, less than half of the 20-connection pool, so the rest of the platform still has free connections:

```ts
import { AsyncLocalStorage } from 'node:async_hooks';

export const requestContext = new AsyncLocalStorage<{ requestId: string }>();

async function runWithLimit<T>(items: T[], limit: number, task: (item: T) => Promise<void>) {
  let next = 0;
  const lanes = Array.from({ length: limit }, async () => {
    while (next < items.length) {
      const item = items[next++];
      await task(item);
    }
  });
  await Promise.all(lanes);
}
```

Each enrollment takes about 40 ms, so the full batch lasts roughly 12,000 × 40 / 8 = 60,000 ms, one minute. Since that is still too long for an HTTP request, the endpoint now returns `202 Accepted` with a job identifier and the import runs in the background, reporting progress at `GET /imports/{id}`. Failed rows are collected in a report instead of aborting the whole batch.

For certificates, a pool of 3 workers runs in 4 vCPU pods, leaving one core for the main thread. At 250 ms per PDF, the pool produces about 12 certificates per second. The pool queue is capped at 200 tasks; when it fills up, the API answers `503` with `Retry-After` instead of piling up memory. Finally, each request is wrapped in `requestContext.run({ requestId }, ...)` and the logger adds the `requestId` automatically. At the next quarter close, p99 lag stays at 25 ms and every import can be traced end to end.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| `Promise.all` over thousands of items | Saturates pools, providers and memory | A concurrency limit derived from the scarcest resource |
| Creating a new worker per request | Startup latency and runaway memory | Fixed pool with a bounded queue |
| More workers than the pod's vCPU | Context switches and lower throughput | Size by the container's CPU limit |
| Sending huge objects through `postMessage` | Copying costs as much as the work | Transfer an `ArrayBuffer` or pass storage references |
| Using `cluster` inside Kubernetes pods | Duplicates process management and hides metrics | One process per container and horizontal scaling |
| Passing `requestId` by hand through every function | It gets lost as soon as someone forgets it | `AsyncLocalStorage` at the request boundary |

## Professional judgment

Before adding concurrency, identify what kind of work you have. If it is I/O waiting, the event loop is already concurrent: what you need is a limit so you do not saturate the shared resource. If it is CPU, no number of promises will fix it: you need another thread, another process or a queue.

Derive every limit from a real number: pool connections, requests per second the provider accepts, the pod's vCPU or available memory. Document that reasoning next to the configuration so nobody raises the value "to go faster" without understanding what it saturates.

When an operation takes more than a few seconds, take it out of the HTTP request: answer `202`, process in the background, and expose progress. And always propagate context with `AsyncLocalStorage`, because a concurrent system you cannot trace is a system you cannot debug.

## Checklist

- [ ] No large batch uses `Promise.all` without a concurrency limit.
- [ ] Every limit is derived from a measurable resource and documented.
- [ ] CPU work runs in a fixed-size worker pool with a bounded queue.
- [ ] Long operations answer `202` and run in the background.
- [ ] Logs and traces carry the request context through `AsyncLocalStorage`.

:::callout[Key idea]{type="key"}
Professional concurrency is concurrency with limits: bound I/O by the scarcest resource, move CPU to a worker pool sized to the pod, and propagate each request's context so you can trace it.
:::
