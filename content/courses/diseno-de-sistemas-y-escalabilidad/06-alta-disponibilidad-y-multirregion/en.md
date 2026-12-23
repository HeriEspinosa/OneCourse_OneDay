---
title: High availability and multi-region architectures
slug: high-availability-and-multi-region
objective: Calculate the availability of serial and parallel architectures and choose multi-zone and multi-region strategies by RPO and RTO.
minutes: 50
---

## The real-world situation

A payments platform promises its customers 99.95% availability, but everything runs in a single zone of a cloud provider. Last month, an outage in that zone took it offline for 3 hours, and restoring from backups took another 2, with 40 minutes of transactions lost. Management asks how much it would cost to survive the loss of a zone, or of an entire region, and what can honestly be promised. You are asked for the numbers and the architecture.

## The concept

**Measuring availability.** Availability is the fraction of time the service works. Each "nine" divides the allowed downtime by ten:

| Availability | Allowed downtime per year | Per month (30 days) |
|---|---|---|
| 99% | ~3.65 days | ~7.2 hours |
| 99.9% | ~8.8 hours | ~43 minutes |
| 99.95% | ~4.4 hours | ~22 minutes |
| 99.99% | ~53 minutes | ~4.3 minutes |

**Serial and parallel.** If a request goes through components **in series**, availabilities **multiply**: five components at 99.9% give 0.999⁵ ≈ 99.5%. Every synchronous dependency subtracts. With **redundant components in parallel**, the system fails only if all of them fail: two independent replicas at 99% give 1 − 0.01² = 99.99%. Redundancy multiplies the nines, as long as failures are truly independent. A synchronous dependency with a 99.5% SLA caps your availability at that value, unless you decouple it with caching, queues, or an alternative provider.

**RPO and RTO.** **RPO** (Recovery Point Objective) is the maximum acceptable data loss; **RTO** (Recovery Time Objective), the maximum time to restore service. Both are set per service and decide the strategy:

| Strategy | Typical RTO | Typical RPO | Cost |
|---|---|---|---|
| Backup and restore | Hours | Hours | Low |
| Pilot light: replicated data, minimal compute | Tens of minutes | Minutes | Medium |
| Warm standby | Minutes | Seconds or minutes | High |
| Multi-region active-active | Seconds | Near zero | Very high |

**Zones and regions.** Between **zones** in the same region, latency is 1–2 ms, so replication is **synchronous**, and RPO is zero when a zone fails. Between **regions**, latency is tens of milliseconds, and replication is **asynchronous**, with an RPO of seconds. The **PACELC** theorem sums up the dilemma: during a partition, you choose between consistency and availability, and in normal operation, between latency and consistency.

**Failover without split brain.** Promoting a replica requires **quorum** and **fencing** the old primary; otherwise, two nodes accept writes and the data diverges. If failover depends on DNS, TTLs must be short.

**Backups that work.** Encrypted backups, immutable or kept in another account or region, and **periodic test restores**: a backup that has never been restored is not a backup.

## Worked example

**Step 1. Objectives.** Payments: RPO 0 for a zone failure and under 1 minute for a region failure; RTO of 5 minutes. Reports: RPO of 24 hours and RTO of 8 hours.

**Step 2. Multi-zone.** The payments database moves to a primary with a synchronous replica in another zone and automatic failover; the API runs in three zones behind the load balancer.

**Step 3. Multi-region.** A second region on warm standby receives asynchronous replication; regional failover is automated with a runbook and 60-second DNS TTLs.

**Step 4. Dependencies.** The anti-fraud provider, with a 99.5% SLA, gets a degraded mode with local rules so it does not cap payment availability.

**Step 5. Rehearsal.** Every quarter a zone failure is simulated and, every six months, a region failure. The last regional drill restores service in 4 minutes and loses 12 seconds of data.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Promising nines without calculating them | SLAs impossible to meet | Calculate serial and parallel |
| Everything in one zone | Total outages from a local failure | Multi-zone with automatic failover |
| Weak synchronous dependencies | Availability drops to the provider's | Decouple or degrade |
| Failover without fencing | Two primaries and divergent data | Quorum and fencing |
| Backups never restored | Surprises on disaster day | Periodic test restores |
| Plans nobody rehearses | Real RTO far above the plan | Scheduled drills |

## Professional judgment

- **Each nine costs ten times more.** Choose availability according to the real impact of an outage.
- **Set RPO and RTO per service.** Not everything needs active-active.
- **What is not rehearsed does not work.** Failovers and restores are practiced.
- **Remove weak synchronous dependencies.** Your availability never exceeds that of what you call in series.

## Checklist

- [ ] I calculated the critical path's availability in series and in parallel.
- [ ] Each service has a defined RPO and RTO.
- [ ] Critical components run in several zones with automatic failover.
- [ ] The multi-region strategy matches the recovery objectives.
- [ ] Failover uses quorum and fencing, and DNS TTLs are short.
- [ ] Backups are restored, and failovers are rehearsed periodically.

:::callout[Key idea]{type="key"}
Availability is calculated: in series it multiplies downward, and in parallel it rises with redundancy. RPO and RTO decide the strategy, from backups to active-active, and only regular drills prove the plan works.
:::
