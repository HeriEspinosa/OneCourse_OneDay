---
title: Probes, resources and diagnosis
slug: probes-resources-and-diagnosis
objective: Configure a container's health probes and resources, and diagnose CrashLoopBackOff and OOMKilled with kubectl.
minutes: 50
---

## Kubernetes needs to know whether your application is fine

| Probe | Question it answers | If it fails… |
|---|---|---|
| **readinessProbe** | Can it receive traffic right now? | The Pod leaves the Service until it recovers; it is not restarted |
| **livenessProbe** | Is it still alive or is it hung? | Kubernetes **restarts** the container |
| **startupProbe** | Has it finished starting? | The other probes wait; useful for slow startups |

```yaml
readinessProbe:
  httpGet: { path: /health/ready, port: 3000 }
  periodSeconds: 5
livenessProbe:
  httpGet: { path: /health/live, port: 3000 }
  periodSeconds: 10
  failureThreshold: 3
```

A classic mistake: having the *liveness* probe check the database. If the database goes down, Kubernetes restarts **all** your Pods in a loop and fixes nothing. Liveness only checks the process itself; dependencies belong, at most, in readiness.

## Resources: requests and limits

```yaml
resources:
  requests: { cpu: 250m, memory: 256Mi }
  limits:   { memory: 512Mi }
```

- **requests:** what the scheduler reserves to place the Pod on a node.
- **limits:** the maximum. If the container exceeds its **memory** limit, the kernel kills it (**OOMKilled**). If it exceeds the **CPU** limit, it is slowed down (*throttling*), not killed.
- The **HorizontalPodAutoscaler** adds or removes replicas based on CPU, memory or other metrics, and needs `requests` defined to compute percentages.

## Diagnosis in four commands

```bash
kubectl get pods                       # status: Running, Pending, CrashLoopBackOff…
kubectl describe pod api-7d9f…         # events: missing resources, image not found, failed probes
kubectl logs api-7d9f… --previous      # logs of the container that just died
kubectl get events --sort-by=.lastTimestamp
```

| Status | Usual cause |
|---|---|
| `CrashLoopBackOff` | The process exits on startup (missing configuration or secret, code error); check `logs --previous` |
| `OOMKilled` | It exceeded the memory limit: a leak or a limit that is too low |
| `ImagePullBackOff` | Missing image or tag, or no permission for the registry |
| `Pending` | No node has the resources requested in `requests` |

:::callout[Restarting is not diagnosing]{type="tip"}
Deleting the Pod may make the symptom disappear for a few minutes. Before that, save `describe` and `logs --previous`: the cause is there.
:::
