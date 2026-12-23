---
title: High availability, SLAs, RPO and disaster recovery
slug: high-availability-and-disaster-recovery
objective: Calculate series and parallel availability, SLA downtime budgets and design Multi-AZ or Multi-Region recovery from RPO and RTO.
minutes: 50
---

## The real-world situation

Marina is an architect at a telemedicine platform that has just signed a 99.95% SLA for appointment booking with a hospital network. The contract also requires losing no more than 5 minutes of clinical data (RPO) and recovering service within an hour after a regional disaster (RTO).

The current architecture was not designed with those numbers in mind: the API runs in a single availability zone, the database is an RDS instance without Multi-AZ, and booking waits synchronously for confirmation from an external video call provider with a 99.9% SLA. Last month, a zone outage took the service offline for 50 minutes, more than double what the new contract will allow. Marina needs to prove with calculations that the new design complies, rather than trusting that "AWS is very reliable".

## The concept

**Composite availability.** Combining components changes the result depending on whether they depend on or back each other up:

- **In series:** the request fails if **any** component goes down. Availabilities multiply: `A = A₁ × A₂ × … × Aₙ`. Two 99.9% services in series give 99.80%. Every mandatory synchronous dependency subtracts availability.
- **In parallel:** the system only fails if **all** components fail at once: `A = 1 − (1 − A₁) × (1 − A₂)`. Two independent 99% nodes give 99.99%.

**Downtime budget.** An SLA becomes minutes by multiplying the unavailability fraction by 43,200 minutes per month (30 days) or 525,600 per year:

| SLA | Maximum downtime per month | Maximum downtime per year |
|---|---|---|
| 99% | 432 min (~7.2 h) | ~3.65 days |
| 99.9% | 43.2 min | ~8.76 h |
| 99.95% | 21.6 min | ~4.38 h |
| 99.99% | 4.32 min | ~52.6 min |
| 99.999% | ~26 s | ~5.26 min |

The AWS SLA covers its infrastructure, not your application: a faulty deployment or a migration that locks tables takes your service down without AWS breaching anything.

**RPO, RTO and strategies.** **RPO** is the maximum tolerable data loss, measured in time, and dictates the replication type. **RTO** is the maximum time to get back into operation and dictates how much infrastructure you keep ready. **Multi-AZ** allows synchronous replication with near-zero RPO against a data center failure. **Multi-Region** protects against a full regional outage, but distance forces asynchronous replication (Aurora Global Database, S3 cross-region replication, DynamoDB Global Tables).

| Strategy | Typical RTO | Typical RPO | Ongoing cost |
|---|---|---|---|
| Backup & Restore | Hours | Hours | Minimal |
| Pilot Light | Tens of minutes | Minutes | Low: data replicated, compute off |
| Warm Standby | Minutes | Seconds to minutes | Medium: scaled-down environment always on |
| Multi-Site Active-Active | Near zero | Near zero | Highest |

## Worked example

Marina models a booking's critical path as four components in series. In the proposed design, the API runs in two AZs at 99.5% availability per zone, which in parallel gives `1 − 0.005² = 99.9975%`. With the ALB (99.99%), RDS Multi-AZ (99.95%) and the video provider (99.9%), the total is `0.9999 × 0.999975 × 0.9995 × 0.999 ≈ 99.84%`, below the contracted 99.95%.

The calculation shows where to act. First, the video call does not need to block the booking: the appointment is confirmed and the video link is generated asynchronously, with a second fallback provider. With two providers in parallel, that component becomes `1 − 0.001² = 99.9999%`. Even so, the total stays at 99.94%: now the database is the limit. Moving to Aurora, with a 99.99% SLA, the chain reaches `0.9999 × 0.999975 × 0.9999 × 0.999999 ≈ 99.977%`. That is about 10 minutes of downtime per month, below the 21.6 allowed, with room for deployments.

For a regional disaster, a 5-minute RPO and a one-hour RTO point to **Pilot Light**: Aurora Global Database replicates to the secondary region within seconds, the infrastructure is defined in code and deployed with zero replicas, and a runbook rehearsed every quarter scales up compute and switches DNS. In the first drill, full recovery takes 34 minutes.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| Deploying in a single AZ | A zone outage takes the service down | At least two AZs for compute and data |
| Adding instead of multiplying availabilities in series | Promising an SLA the architecture cannot reach | Calculate the full chain of synchronous dependencies |
| Synchronous external dependencies on the critical path | The provider's SLA caps yours | Asynchronous processing, degradation or a redundant provider |
| Multi-region active-active for an RTO measured in hours | Far higher cost than needed | Choose the strategy that meets RPO and RTO exactly |
| A recovery plan that has never been rehearsed | The real RTO is unknown until disaster strikes | Regular drills with measured times |
| Confusing the AWS SLA with your application's | Self-inflicted outages nobody planned for | An error budget that includes deployments and changes |

## Professional judgment

Calculate before you promise. A system's availability is a property of its architecture, and simple arithmetic can estimate it. That calculation tells you which component limits the result and where to invest: sometimes removing a synchronous dependency is cheaper than duplicating infrastructure.

Each extra nine multiplies cost and complexity. Agree with the business on the level it really needs and can pay for, and translate the SLA into minutes so the whole team understands the error budget, including deployments and migrations.

Choose the recovery strategy from the RPO and RTO targets, not from fashion, and rehearse it. A recovery plan that has not been tested is not a plan: it is a hypothesis.

## Checklist

- [ ] I have calculated the composite availability of the critical path.
- [ ] The architecture meets the SLA with headroom for deployments and changes.
- [ ] No synchronous external dependency caps the SLA without an alternative.
- [ ] RPO and RTO are agreed in writing and justify the chosen strategy.
- [ ] Recovery is rehearsed regularly and its real time is measured.

:::callout[Key idea]{type="key"}
In series, availabilities multiply; in parallel, failure probabilities multiply. Calculate the critical path before signing an SLA, remove unnecessary synchronous dependencies, and choose the recovery strategy that meets RPO and RTO exactly.
:::
