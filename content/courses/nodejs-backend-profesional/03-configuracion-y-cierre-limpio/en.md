---
title: Fail-fast configuration, health probes and graceful shutdown
slug: fail-fast-config-and-graceful-shutdown
objective: Validate startup configuration, separate health probes, and implement graceful shutdown on SIGTERM.
minutes: 45
---

## Fail-fast configuration at process startup

A production backend must never boot with missing or malformed environment variables only to crash minutes later on live traffic. The **fail-fast** pattern validates `process.env` before binding the HTTP port: it coerces types (`PORT`, `SHUTDOWN_TIMEOUT_MS`), enforces required URLs and secrets, and exits with status `1` if anything is wrong.

- `✗` Reading `process.env.DATABASE_URL` lazily inside a route handler or dumping the full `process.env` object to error logs.
- `✓` Parsing the entire configuration in one startup module (for example with Zod 4) and reporting only the **names** of invalid variables, never their values.

```ts
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1024).max(65535),
  DATABASE_URL: z.url().refine((u) => u.startsWith('postgres')),
  SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120_000).default(30_000),
});
```

## Separating liveness and readiness probes

Orchestrators such as Kubernetes poll two endpoints with opposite purposes. Mixing them turns a brief downstream hiccup into a cluster-wide outage.

| Probe | Question it answers | What to check | Effect of returning `503` |
|---|---|---|---|
| **Liveness** (`/healthz`) | Is the process alive and its event loop responsive? | Internal process health only | The orchestrator **restarts the container** |
| **Readiness** (`/readyz`) | Can this replica accept new traffic right now? | Ready dependencies and state `!== draining` | The load balancer **stops routing new traffic** |

- `✗` Running `SELECT 1` against PostgreSQL inside the **liveness** probe: a 15-second database blip puts every pod into a *crash loop* simultaneously.
- `✓` Keeping **liveness** at `200` even while `draining`, while flipping **readiness** to `503` as soon as shutdown starts.

## Graceful shutdown state machine on SIGTERM

During a rolling deployment or scale-down, the orchestrator sends `SIGTERM` and grants a grace period (commonly 30 seconds) before terminating the container with `SIGKILL`. A clean shutdown follows a strict, idempotent state machine:

1. **`starting` → `ready`**: validate configuration, initialize pools, and start listening.
2. **Receiving `SIGTERM` or `SIGINT`**: if no requests are active (`inFlight === 0`), close resources and move to `stopped` (`exitCode = 0`). If work is in progress, transition once into **`draining`** (a duplicate `SIGTERM` is ignored so the deadline never resets).
3. **While `draining`**: `/readyz` returns `503`, `server.close()` stops accepting new connections, and any late request gets `503` with `Connection: close` while in-flight requests complete.
4. **Drain completed**: once `inFlight` hits `0`, close database pools, queues, and telemetry exporters → **`stopped`** (`exitCode = 0`).
5. **Safety timer**: if `SHUTDOWN_TIMEOUT_MS` expires with hung requests, log the incident and force exit **`forced`** (`exitCode = 1`).

:::callout[Load balancer propagation and keep-alive]{type="info"}
In Kubernetes, pod termination and endpoint removal happen asynchronously: traffic can still arrive over reused `keep-alive` connections for a few seconds. Flipping `/readyz` to `503`, rejecting late requests with `Connection: close`, and setting `server.keepAliveTimeout` slightly above the load balancer's idle timeout eliminates `502 Bad Gateway` spikes during rollouts.
:::
