---
title: Probes, resources and diagnosis
slug: probes-resources-and-diagnosis
objective: Configure a container's health probes and resources, and diagnose CrashLoopBackOff and OOMKilled with kubectl.
minutes: 50
---

## The real-world situation

Raúl is on call at a fintech when the alert fires: after the 16:00 deployment, the payments service has its Pods in `CrashLoopBackOff`. The old replicas still serve traffic, but the rollout is stuck and nobody knows why. While Raúl investigates, another team writes in: their reporting service restarts on its own every three or four hours with status `OOMKilled`, and someone suggests "raising the memory limit to 4 GB and forgetting about it".

The first impulse is to delete the Pods and see if they fix themselves. But deleting is not diagnosing: the new Pod will inherit the same problem and the evidence from the old one will be lost. This lesson gives you the method Raúl applies: what probes tell Kubernetes, how resources affect scheduling and stability, and which commands reveal the cause within minutes.

## The concept

**Probes: three different questions.** Kubernetes does not know whether your application works; you tell it through probes.

| Probe | Question | If it fails |
|---|---|---|
| **startupProbe** | Has it finished starting? | The other probes wait; if it runs out of attempts, the container restarts |
| **readinessProbe** | Can it take traffic right now? | The Pod leaves the Service's EndpointSlices; it is not restarted |
| **livenessProbe** | Is it still alive or has it hung? | Kubernetes **restarts** the container |

Each probe is tuned with `periodSeconds`, `timeoutSeconds` and `failureThreshold`. The tolerance window is `periodSeconds × failureThreshold`: a startupProbe with `periodSeconds: 2` and `failureThreshold: 30` grants 60 seconds to start without delaying hang detection afterward. Liveness must only check the process itself; if it checks the database, a database outage restarts every Pod in a loop.

**Resources: requests and limits.** **Requests** are what the scheduler reserves to place a Pod on a node; **limits** are the allowed maximum. If a container exceeds its **memory** limit, the kernel kills it (**OOMKilled**, exit code 137); if it exceeds its **CPU** limit, it is throttled, not killed. Depending on how you declare them, the Pod gets a quality-of-service class: **Guaranteed** (requests equal to limits), **Burstable** or **BestEffort** (nothing declared), which is the first to be evicted when a node runs out of memory. Since Kubernetes 1.35 you can change a Pod's resources in place without recreating it, and in 1.38 Pod-level resources, shared across its containers, are stable.

**Diagnosis in four commands:**

```bash
kubectl get pods                          # status and restart count
kubectl describe pod payments-7d9f…       # events, last state and exit code
kubectl logs payments-7d9f… --previous    # logs from the container that just died
kubectl get events --sort-by=.lastTimestamp
```

| Status | Usual cause | Where to look |
|---|---|---|
| `CrashLoopBackOff` | The process exits on startup: missing configuration, code error | `logs --previous` |
| `OOMKilled` | It exceeded its memory limit: a leak or a badly sized limit | `describe` and memory metrics |
| `ImagePullBackOff` | Image does not exist or registry access is denied | Pod events |
| `Pending` | No node has the requested resources available | Scheduler events |

## Worked example

Raúl starts with the payments service. `kubectl describe` shows `Last State: Terminated, Exit Code: 1` and five restarts. `kubectl logs --previous` gives the cause in one line: `invalid configuration: PAYMENTS_WEBHOOK_SECRET`. The deployment added a new variable nobody created in the production Secret. Once the Secret is created from the secrets manager, the rollout continues on its own and, because the Deployment used `maxUnavailable: 0`, no customer noticed the failure.

Next comes the reporting service, a Node.js process with a 512 MiB limit. Metrics show the container's memory climbing from 300 to 512 MiB in about four hours, at which point `OOMKilled` arrives. Two problems show up. First, the V8 heap was not capped, so the process did not know it had to collect garbage before reaching the container limit. Second, a memory profile reveals an in-memory cache with no maximum size.

The fix combines both: the cache is capped at 5,000 entries, `--max-old-space-size=384` leaves room for off-heap buffers, and resources are tuned to `requests: 512Mi` and `limits: 640Mi` based on measured usage. A week later, memory stabilizes at 420 MiB with no restarts. Raising the limit to 4 GB would only have delayed the failure and reserved memory other services needed.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| Liveness that queries the database | A database outage restarts every Pod | Process-only liveness; dependencies in readiness |
| No startupProbe for slow starts | Liveness kills the container before it finishes starting | A startupProbe with a suitable window |
| Pods without requests | The scheduler overloads nodes and the HPA cannot compute percentages | Requests based on measured usage |
| Raising memory limits without investigating | The leak remains and capacity is wasted | A memory profile and right-sized limits |
| Deleting the Pod as a first reaction | The logs and events that explain the cause are lost | `describe` and `logs --previous` before acting |
| A container memory limit without tuning the runtime | The process does not know it has a cap and dies from OOM | Tune the heap or runtime below the limit |

## Professional judgment

Probes are a contract: each must answer only its own question and tell the truth. A readiness probe that always returns `200` and a liveness probe that depends on external services are equally dangerous, because they mislead Kubernetes in opposite directions.

Size resources with data, not intuition. Measure real usage for a week, set requests near the typical percentile, and leave headroom in memory limits. Many teams prefer no CPU limit on latency-sensitive services to avoid throttling, but always keep the request and the memory limit.

During an incident, collect evidence before acting: status, events, exit code and logs from the previous container. With those four pieces of data you solve most cases within minutes, and what you learn becomes an alert or a test for next time.

## Checklist

- [ ] Every container has readiness, liveness and, if it starts slowly, a startupProbe.
- [ ] Liveness does not depend on databases or external services.
- [ ] Every container declares requests and a memory limit based on data.
- [ ] The runtime (heap, workers) is tuned to the container limit.
- [ ] Before deleting a Pod, I save `describe` and `logs --previous`.

:::callout[Key idea]{type="key"}
Probes tell Kubernetes when to send traffic and when to restart; resources tell it where to place each Pod and how much it may consume. When something fails, `describe` and `logs --previous` give you the cause before deleting the Pod makes it disappear.
:::
