---
title: FinOps and AWS cost optimization
slug: finops-and-aws-cost-optimization
objective: Diagnose AWS bill spikes and apply FinOps levers across networking, rightsizing, storage and tag governance.
minutes: 50
---

## The real-world situation

Óscar gets a call from the CFO: the logistics company's AWS bill has gone from 38,000 to 61,000 USD in two months, with no growth in customers. Nobody can explain the jump. Engineering suspects the new routing service; product suspects the test environments. A vendor has already called to offer a three-year savings plan "with an immediate 40% discount".

Óscar knows that signing a commitment on a bill nobody understands would lock the problem in. First, three questions need answers: what the money is spent on, who spends it, and which part of the spend adds no value. This lesson follows the method Óscar applies, from diagnosis to rate commitments.

## The concept

**FinOps** is not about cutting servers until availability breaks. It is a practice in which engineering, finance and product make continuous decisions based on **unit economics**: cost per order, per active customer or per million requests. Its cycle has three phases: **Inform** (visibility and per-team attribution), **Optimize** (remove waste and tune rates) and **Operate** (automate policies and budgets).

On AWS, visibility relies on **Cost Explorer** (analysis by service and usage type), **Data Exports / CUR 2.0** (granular detail for analytics), **Budgets** (alerts on actual and forecast spend) and **Cost Anomaly Detection** (alerts within hours on abnormal jumps).

Almost every runaway bill concentrates the overspend in four areas:

| Area | Symptom | Usual cause | Fix |
|---|---|---|---|
| **Network and NAT** | A spike in `NatGateway-Bytes` or `DataTransfer-Regional-Bytes` | Private subnets reading S3 or DynamoDB through the NAT; cross-AZ traffic | Gateway Endpoints and zone-local traffic |
| **Compute** | Instances at 8–15% CPU; `dev` and `staging` running 24/7 | Oversizing, no shutdown and everything On-Demand | Compute Optimizer, off-hours shutdown, Graviton and Savings Plans |
| **Storage** | EBS and S3 grow with no new customers | Orphaned volumes, `gp2` disks, snapshots with no retention, unused public IPv4 addresses (0.005 USD/h), incomplete multipart uploads | Cleanup, `gp2` → `gp3` (~20% savings), lifecycle rules |
| **Governance** | A large share of spend has no owner | Resources without tags or IaC controls | Cost allocation tags, *tag policies* and pipeline validation |

The order of the levers matters: **1)** attribute with tags and alerts, **2)** cut obvious waste, **3)** rightsize, and **4)** only then commit to rates with **Compute Savings Plans** (flexible across EC2, Fargate and Lambda) or **Reserved Instances** for RDS, covering the stable baseline.

## Worked example

Óscar starts with Cost Explorer grouped by usage type. Three line items explain almost the whole jump: 9,200 USD a month in NAT Gateway processing, 6,800 USD in `dev` and `staging` instances, and 3,100 USD in EBS. In addition, 40% of the spend has no `owner` tag, so nobody can confirm who it belongs to.

The NAT charge has a clear cause: the new routing service downloads maps from S3 out of private subnets, about 200 TB a month. A Gateway Endpoint for S3 removes almost all of that line item. The test environments were running 168 hours a week; scheduling them for 8:00 to 20:00 on weekdays brings them down to 60 hours, 64% less. In EBS, 140 `available` volumes with no attached instance turn up, along with `gp2` disks that are migrated to `gp3`.

With those changes and the rightsizing Compute Optimizer suggests, the bill drops to about 41,000 USD within six weeks. Only then does Óscar analyze the compute baseline that never falls below 18,000 USD a month and buy a one-year Compute Savings Plan covering 80% of that baseline, leaving the rest On-Demand to absorb changes. Cost Anomaly Detection per service and a budget per team are also enabled, so the next jump is caught within hours rather than on the bill.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| Buying three-year Savings Plans on today's bill | Waste is locked in for years | Optimize usage first and commit only the stable baseline |
| Moving stateful databases to Spot | Interruptions and possible data loss | Spot only for interruption-tolerant workloads |
| Cutting without measuring impact | Performance or availability drops | Rightsize with metrics and verify afterward |
| Test environments running 24/7 | Paying for hours nobody uses | Scheduled off-hours shutdown |
| Untagged spend | Impossible to attribute costs and owners | Mandatory tags validated in IaC |
| Reviewing the bill once a month | Jumps are discovered weeks late | Anomaly detection and budgets with alerts |

## Professional judgment

Always start with visibility. Without attribution, any optimization is a gamble and any cost conversation ends in guesses. When every line item has an owner, teams can decide with data.

Next, optimize usage before rates. A 30% discount on resources you do not need is still money thrown away. Usage levers (endpoints, shutdowns, cleanup, rightsizing) are reversible and fast; rate commitments last one or three years, so they come last and only cover what you know will keep existing.

Finally, measure in business terms. A cost per order that falls while volume grows is good news even if the total bill rises; a cost per order that rises is a design signal worth investigating.

## Checklist

- [ ] All relevant spend carries owner and cost center tags.
- [ ] I have anomaly alerts and budgets per team or service.
- [ ] S3 and DynamoDB are reached without going through a NAT Gateway.
- [ ] Test environments shut down outside working hours.
- [ ] I only commit to rates on the stable baseline, after optimizing usage.

:::callout[Key idea]{type="key"}
Attribute first, then remove waste and rightsize, and only at the end commit to rates on the stable baseline. A discount on resources you do not need is still money thrown away.
:::
