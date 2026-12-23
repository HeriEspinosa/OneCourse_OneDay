---
title: Fail-fast configuration, health probes and graceful shutdown
slug: fail-fast-config-and-graceful-shutdown
objective: Validate startup configuration, separate health probes, and implement graceful shutdown on SIGTERM.
minutes: 50
---

## The real-world situation

Valeria leads the backend of a medical appointments platform that deploys several times a day on Kubernetes. Three symptoms have been repeating for weeks. Every *rolling* deployment logs between 40 and 80 `502 Bad Gateway` errors. One Friday, the database has a 20-second outage during maintenance and, instead of degrading, the whole API goes down for 6 minutes because Kubernetes keeps restarting the pods. And last week a replica started with a misspelled `DATABASE_URL`, passed its probes, and failed only when the first patient tried to book.

All three causes share the same root: the service does not know how to start, how to report its state, or how to shut down. This lesson makes the process lifecycle explicit: validate before listening, answer the right question in each probe, and drain traffic before exiting.

## The concept

**Fail-fast configuration.** A process must never open its HTTP port with missing or malformed environment variables. All configuration is validated in a single startup module: types are converted (`PORT`, `SHUTDOWN_TIMEOUT_MS`), URLs and secrets are required, documented defaults are applied and, if anything fails, the process exits with code `1` reporting only the **names** of the invalid variables, never their values. The rest of the code receives a typed configuration object and never reads `process.env` again.

**Probes with different questions.** Orchestrators call endpoints with opposite purposes, and mixing them up turns a degradation into an outage:

| Probe | Question | What it checks | Effect of a failure |
|---|---|---|---|
| **Startup** | Has it finished starting? | Configuration loaded and server listening | Kubernetes waits before enabling the other probes |
| **Liveness** (`/healthz`) | Is the process still alive? | Internal health only: the event loop answers | The orchestrator **restarts the container** |
| **Readiness** (`/readyz`) | Can it take traffic right now? | Critical dependencies and a state other than `draining` | The load balancer **stops sending it new traffic** |

**Graceful shutdown on SIGTERM.** During a deployment or a scale-down, the orchestrator sends `SIGTERM` and grants a grace window (30 s by default through `terminationGracePeriodSeconds`) before `SIGKILL`. Shutdown is an idempotent state machine:

1. **`ready`**: the server handles traffic.
2. **`SIGTERM` or `SIGINT`**: with no requests in flight, resources are closed and the process moves to `stopped` with code `0`. With active work, it transitions **only once** to `draining`; a second `SIGTERM` does not restart the timer.
3. **`draining`**: `/readyz` answers `503`, `server.close()` stops accepting new connections, new requests receive `503` with `Connection: close`, and active ones finish.
4. **End of draining**: with `inFlight` at `0`, pools, queues and telemetry exporters are closed and the process exits with `0`.
5. **Safety timer**: if `SHUTDOWN_TIMEOUT_MS` runs out with hung requests, the incident is logged and the exit is forced with code `1`, always before `SIGKILL` arrives.

## Worked example

Valeria starts with startup. Scattered reads of `process.env` are replaced by a single schema:

```ts
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1024).max(65535),
  DATABASE_URL: z.url().refine((u) => u.startsWith('postgres')),
  SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120_000).default(20_000),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const names = parsed.error.issues.map((i) => i.path.join('.'));
  logger.fatal({ invalidVars: names }, 'invalid configuration');
  process.exit(1);
}
export const config = parsed.data;
```

The replica with the misspelled `DATABASE_URL` now dies at startup, the deployment halts, and nobody sees an error in production.

Next come the probes. Liveness no longer runs `SELECT 1`: it answers `200` as long as the event loop responds. Readiness checks the process state plus a database pool indicator updated in the background. During the next 20-second outage, pods stop receiving new traffic but none restarts; when the database returns, the service recovers on its own within 3 seconds.

Finally, the shutdown timings are tuned. The load balancer has a 60 s idle timeout, so `server.keepAliveTimeout` is set to 65 s so the server is never the first to close a reusable connection. A 5 s `preStop` hook lets the load balancer remove the pod before draining starts, and `SHUTDOWN_TIMEOUT_MS` stays at 20 s, so 5 + 20 = 25 s fits under the 30 s grace window. Over the next ten deployments, `502` errors go from an average of 60 to zero.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| Reading `process.env` inside controllers | The failure appears minutes later, in front of a real user | Configuration module validated at startup |
| Printing the whole `process.env` in an error log | Leaks secrets to the logging platform | Report only the names of invalid variables |
| Querying the database in the liveness probe | A database outage restarts every pod (*crash loop*) | Dependencies only in readiness |
| Calling `process.exit(0)` on `SIGTERM` | Cuts in-flight requests and produces `502` | Drain with `server.close()` and exit at zero |
| `SHUTDOWN_TIMEOUT_MS` longer than the grace window | `SIGKILL` arrives before pools and telemetry close | Timeout + `preStop` below `terminationGracePeriodSeconds` |
| `keepAliveTimeout` shorter than the load balancer's | The server closes connections the balancer reuses | `keepAliveTimeout` a few seconds higher |

## Professional judgment

Think of the lifecycle as part of the feature, not as infrastructure. A service that cannot shut down breaks the promise of zero-downtime deployments, and one that starts with invalid configuration moves the error to the worst possible moment. The rule is simple: fail early and loudly at startup, and fail slowly and orderly at shutdown.

Each probe answers a single question. If an external dependency can go down without your process being broken, that dependency never belongs in liveness. Review the timings as a budget: `preStop` plus draining plus resource cleanup must fit with margin inside the grace window, and the server keep-alive must exceed the load balancer's.

Finally, test shutdown automatically. A test that sends `SIGTERM` with requests in flight and checks that they complete successfully catches regressions you would otherwise only see during the next deployment under real traffic.

## Checklist

- [ ] Configuration is validated in a single module before the port opens.
- [ ] Configuration errors show variable names, never values.
- [ ] Liveness does not depend on external services; readiness reflects draining.
- [ ] `SIGTERM` starts an idempotent drain with a safety timer.
- [ ] Shutdown timings fit inside the orchestrator's grace window.

:::callout[Key idea]{type="key"}
A professional service fails early at startup and shuts down slowly: validate configuration before listening, let each probe answer only its own question, and drain in-flight requests before exiting.
:::
