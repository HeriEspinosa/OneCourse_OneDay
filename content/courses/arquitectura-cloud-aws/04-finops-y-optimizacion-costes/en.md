---
title: FinOps and AWS cost optimization
slug: finops-and-aws-cost-optimization
objective: Diagnose AWS bill spikes and apply FinOps levers across networking, rightsizing, storage and tag governance.
minutes: 45
---

## What FinOps is and the Inform → Optimize → Operate loop

**FinOps** is not blindly cutting servers until availability breaks. It is an operating practice (FinOps Foundation) where engineering, finance and product make ongoing trade-offs guided by **unit economics** (cost per order, per active customer or per million requests). The loop repeats three phases: **Inform** (visibility and team attribution), **Optimize** (removing waste and tuning rates) and **Operate** (automating guardrails and budgets).

On AWS, visibility starts by pairing four native tools: **AWS Cost Explorer** (breakdown by service and *Usage Type*), **Data Exports / CUR 2.0** (granular billing feeds for analytics), **AWS Budgets** (alerts on actual and forecasted spend) and **AWS Cost Anomaly Detection** (automated alerts within hours of unusual spikes).

## The four classic leaks in an AWS bill

Most surprise production bills trace back to four recurring leaks:

| Area | Typical symptom | Common root cause | Direct fix |
|---|---|---|---|
| **Networking & NAT** | Spike in `NatGateway-Bytes` or `DataTransfer-Regional-Bytes` | Private subnets pulling TB from S3/DynamoDB through NAT or chatty cross-AZ traffic | **Gateway Endpoints** (free for S3/DynamoDB) and AZ-local traffic routing |
| **Compute** | Instances sitting at 8–15% CPU and `dev`/`staging` up 24/7 | Overprovisioning, no off-hours scheduling and 100% On-Demand pricing | **AWS Compute Optimizer**, off-hours shutdowns, **Graviton** and **Compute Savings Plans** |
| **Storage** | EBS and S3 spend climbing without new customers | Orphaned `available` EBS volumes, legacy `gp2` disks, unpruned snapshots, idle public IPv4s ($0.005/h) and failed multipart uploads | Delete orphaned volumes, migrate `gp2` → `gp3` (~20% cheaper), add **S3 Lifecycle** rules and release EIPs |
| **Governance** | 40% of spend has no identifiable owner | Resources deployed without mandatory tags or IaC enforcement | Activate **Cost Allocation Tags** (`env`, `service`, `owner`, `cost-center`) with **Tag Policies** and IaC checks |

## The right order of optimization

Optimizing in the wrong sequence locks waste into multi-year contracts:

- `✗` Buying 3-year **Savings Plans** or **Reserved Instances** against today's inflated bill before auditing actual usage.
- `✗` Moving a stateful production database onto **EC2 Spot** instances without interruption-tolerant architecture.
- `✓` Follow a disciplined sequence: **1)** attribute spend with tags and early anomaly alerts → **2)** eliminate obvious waste (NAT-to-S3 egress, orphaned volumes, off-hours `dev` shutdowns) → **3)** rightsize compute and migrate to `gp3` and Graviton → **4)** commit only your steady baseline with **Compute Savings Plans** (flexible across EC2, Fargate and Lambda) or **Reserved Instances** for RDS.

:::callout[Optimize usage first, commit rates second]{type="key"}
A 30% discount on capacity you do not need is still 70% wasted spend. Fix network leaks and rightsize workloads before signing 1- or 3-year commitments.
:::
