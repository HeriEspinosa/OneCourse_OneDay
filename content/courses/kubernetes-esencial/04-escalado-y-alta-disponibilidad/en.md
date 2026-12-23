---
title: Autoscaling and high availability
slug: scaling-and-high-availability
objective: Calculate HorizontalPodAutoscaler scaling and apply PodDisruptionBudgets and topology spread to keep services available.
minutes: 50
---

## The real-world situation

Natalia is a platform engineer at a concert ticketing company. When a major tour goes on sale, traffic jumps tenfold in two minutes. Until now, the team added replicas by hand the night before and removed them the next day; if the announcement came early or someone forgot, the site went down at the very moment of highest revenue.

One Tuesday with no special sales, something worse happens. The cloud provider upgrades the cluster's nodes and drains three at once. All three replicas of the payments API were in the same zone and on those nodes, so for four minutes none are available. Natalia needs two different things: a cluster that scales on its own with demand, and the guarantee that no maintenance operation can leave a critical service without replicas.

## The concept

**Horizontal Pod scaling.** The **HorizontalPodAutoscaler** (HPA) adjusts a Deployment's replica count by comparing a metric with its target. With CPU, the metric is the **percentage of usage relative to requests**, which is why the HPA cannot work without requests. The formula is:

`desired replicas = ⌈ current replicas × (current utilization ÷ target utilization) ⌉`

To avoid flapping, the HPA does not act when the ratio is within a 10% **tolerance**, and when scaling down it applies a **stabilization window** (300 s by default) so it does not remove replicas because of a momentary dip. The result is always bounded by `minReplicas` and `maxReplicas`. For event-driven workloads (messages in a queue, pending requests), **KEDA** extends the HPA with dozens of metric sources and allows scaling to zero.

**Cluster scaling.** If the HPA asks for more Pods than fit, they stay `Pending`. Tools such as **Cluster Autoscaler** or **Karpenter** detect those Pods and add nodes within one or two minutes; when nodes are no longer needed, they consolidate them. **Vertical scaling** (VPA) recommends or adjusts requests, and since Kubernetes 1.35 it can do so in place without recreating the Pod.

**Availability during disruptions.** Kubernetes distinguishes involuntary disruptions (a failing node) from **voluntary** ones (drains, upgrades, consolidation). For the latter there are **PodDisruptionBudgets** (PDBs): `minAvailable` or `maxUnavailable` state how many replicas must stay up, and `kubectl drain` waits before evicting Pods that would break the budget. To survive a zone outage, **topologySpreadConstraints** spread replicas across zones and nodes.

| Mechanism | What it adjusts | Responds to |
|---|---|---|
| HPA | Replica count | CPU, memory or custom metrics |
| KEDA | Replicas, even down to zero | Queues, events and external metrics |
| VPA / in-place resize | Requests and limits | Each container's real usage |
| Cluster Autoscaler / Karpenter | Node count | `Pending` Pods or underused nodes |
| PodDisruptionBudget | Minimum replicas during voluntary disruptions | Drains and upgrades |
| topologySpreadConstraints | Where replicas are placed | Node or zone failures |

## Worked example

Natalia sets up an HPA for the API with a 60% CPU target, `minReplicas: 4` and `maxReplicas: 40`. Each Pod has `requests.cpu: 500m`.

When the sale opens, the 4 replicas use 450m on average, which is 90% of their requests. The ratio is 90 ÷ 60 = 1.5, outside the tolerance, so the HPA asks for ⌈4 × 1.5⌉ = 6 replicas. A minute later, with more traffic, the average utilization of the 6 is 95% and it asks for ⌈6 × 95 ÷ 60⌉ = 10. The Pods that do not fit stay `Pending`, and Karpenter adds two nodes in about 70 seconds. When utilization drops to 63%, the ratio is 1.05 and the HPA does nothing: it is within the tolerance.

For maintenance, a PDB is created and replicas are spread across zones:

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: payments
spec:
  maxUnavailable: 1
  selector:
    matchLabels: { app: payments }
---
# Excerpt from the payments Deployment
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector:
      matchLabels: { app: payments }
```

With 6 replicas across 3 zones (2 per zone) and `maxUnavailable: 1`, the next node upgrade drains one at a time and waits for each evicted Pod to reschedule before continuing. Even if a whole zone fails, 4 replicas keep serving.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| HPA without CPU requests | It cannot compute utilization and does not scale | Requests based on measured usage |
| `minReplicas: 1` for critical services | A single failure or drain takes the service down | A minimum of 2–3 spread replicas |
| `maxReplicas` with no real ceiling | A loop or an attack drives up cost | A maximum based on capacity and budget |
| A PDB with `minAvailable` equal to the replica count | It blocks every drain and upgrade | Allow at least one disruption at a time |
| All replicas in the same zone | A zone outage takes down the service | `topologySpreadConstraints` by zone |
| Scaling a queue-bound service on CPU | The HPA does not see the real pressure | Queue metrics through KEDA |

## Professional judgment

Autoscaling does not replace sizing: if requests do not reflect real usage, the HPA scales too late or too early. Start by measuring, set realistic requests, and pick the metric that best represents the service's pressure: CPU for compute-bound APIs, queue length for workers, latency or requests per second when your metrics system supports it.

Design limits as a budget. `maxReplicas` protects your bill and the dependencies behind the service, such as the database, which also has a connection ceiling. For predictable peaks, combine autoscaling with scheduled pre-scaling, because new nodes take minutes to be ready.

Availability is designed before the incident: PDBs so maintenance never leaves you without replicas, zone spreading to survive losing one, and regular tests draining nodes in staging.

## Checklist

- [ ] Every Deployment with an HPA has requests defined.
- [ ] `minReplicas` and `maxReplicas` are justified by availability and cost.
- [ ] Critical services have a PDB that allows draining one at a time.
- [ ] Replicas are spread across zones with `topologySpreadConstraints`.
- [ ] Workers scale on their queue length, not only on CPU.

:::callout[Key idea]{type="key"}
The HPA multiplies replicas by the ratio between usage and target, with a tolerance and limits; the cluster autoscaler provides the nodes. PodDisruptionBudgets and zone spreading ensure that neither maintenance nor a zone outage leaves your service without replicas.
:::
