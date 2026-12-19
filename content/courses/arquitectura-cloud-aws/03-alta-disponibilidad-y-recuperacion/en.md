---
title: High availability, SLAs, RPO and disaster recovery
slug: high-availability-and-disaster-recovery
objective: Calculate series and parallel availability, SLA downtime budgets and design Multi-AZ or Multi-Region recovery from RPO and RTO.
minutes: 50
---

## Composite availability: series versus parallel

**Availability** measures the percentage of time a system serves traffic properly. In distributed architectures, combining components shifts the outcome sharply depending on whether they depend on each other (**series**) or back each other up (**parallel**):

- **Components in series:** a request fails if **any** dependency fails (for example, an API synchronously querying a database). Multiply their availabilities expressed between 0 and 1:

> A_series = A₁ × A₂ × … × Aₙ

Two **99.9%** (`0.999`) services in series drop to `0.999 × 0.999 = 0.998001` (**99.80%**). Every mandatory synchronous dependency **lowers** overall availability.

- **Components in parallel (active redundancy):** the system fails only if **every** replica fails simultaneously (for example, two independent nodes across two AZs behind an ALB). Subtract the joint failure probability from 1:

> A_parallel = 1 − (1 − A₁) × (1 − A₂)

For two identical nodes with availability `a`: `1 − (1 − a)²`. Two **99%** (`0.99`) nodes in parallel climb to `1 − 0.01² = 0.9999` (**99.99%**).

## SLA downtime budgets

An **SLA** (Service Level Agreement) commits to a minimum availability percentage. To translate it into real downtime minutes, multiply the unavailability fraction `(100 − SLA) ÷ 100` by **43,200 minutes** in a 30-day month (or **525,600 minutes** in a 365-day year):

| SLA | Max downtime / month (30 days) | Max downtime / year |
|---|---|---|
| **99%** (two nines) | 432 min (~7.2 h) | ~3.65 days |
| **99.9%** (three nines) | 43.2 min | ~8.76 h |
| **99.95%** | 21.6 min | ~4.38 h |
| **99.99%** (four nines) | 4.32 min | ~52.6 min |
| **99.999%** (five nines) | ~26 s | ~5.26 min |

Every extra nine multiplies both infrastructure spend and operational complexity; target the level the business actually justifies.

:::callout[AWS SLAs do not guarantee your application SLA]{type="warning"}
AWS covers underlying infrastructure, yet a bad release, a locking schema migration or a single-AZ deployment will take your product offline without AWS ever breaching its SLA.
:::

## RPO, RTO and Multi-AZ versus Multi-Region strategies

Two targets drive every disaster recovery (DR) plan:

- **RPO (Recovery Point Objective):** maximum tolerable data loss measured in time (for instance, "lose no more than 5 minutes of orders"). It dictates backup cadence or replication mode.
- **RTO (Recovery Time Objective):** maximum tolerable time to restore service after an outage. It dictates how much infrastructure stays pre-provisioned.

**Multi-AZ** (multiple Availability Zones within one Region) delivers 1–2 ms latency, enabling **synchronous** replication (RDS Multi-AZ, Aurora across 3 AZs) with near-zero RPO against facility failures. **Multi-Region** protects against a full regional outage or global latency needs, but physical distance requires **asynchronous** replication (Aurora Global Database, S3 CRR, DynamoDB Global Tables) and higher spend:

| DR strategy | Typical RTO | Typical RPO | Ongoing cost |
|---|---|---|---|
| **Backup & Restore** | Hours | Hours | Lowest (remote backups only) |
| **Pilot Light** | Tens of minutes | Minutes | Low (data replicated, compute off) |
| **Warm Standby** | Minutes | Seconds to minutes | Medium (scaled-down live stack) |
| **Multi-Site Active-Active** | Near zero | Near zero | Highest (parallel live traffic) |

- `✗` Engineering Multi-Site Active-Active when the business accepts a 2-hour RTO on a tight budget.
- `✓` Treating Multi-AZ as the production baseline and picking the Multi-Region tier that matches agreed RPO and RTO targets.
