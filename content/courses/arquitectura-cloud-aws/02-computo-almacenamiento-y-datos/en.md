---
title: Compute, S3 storage and managed databases
slug: compute-s3-and-managed-databases
objective: Choose between EC2, ECS/Fargate and Lambda, S3 storage classes and managed RDS or Aurora engines from workload needs.
minutes: 45
---

## Choosing compute: EC2, ECS/Fargate or Lambda

Picking the wrong compute layer either bloats your operational overhead or hits hard platform limits. As a rule of thumb, move up in abstraction unless your workload truly demands host-level control:

| Service | Unit | OS management | Limit / Billing | Best fit |
|---|---|---|---|---|
| **Amazon EC2** | Virtual machine | You manage OS and patches | No timeout; per second (On-Demand, Savings Plans, Spot) | GPUs, local NVMe disks, legacy software or core-based licenses |
| **ECS on Fargate** | Container (Task) | AWS manages nodes and kernel | No timeout; per vCPU and RAM per second | HTTP APIs, microservices and batch jobs over 15 minutes |
| **AWS Lambda** | Function | Fully managed | **Max 15 min**, up to 10 GB RAM; per request and GB-ms | Event handlers (S3, SQS, EventBridge), webhooks and spiky traffic |

On EC2 and Fargate, **AWS Graviton (ARM64)** processors deliver stronger price-performance than x86 for modern Linux workloads. On **Lambda**, watch two classic bottlenecks: cold starts (mitigated with *Provisioned Concurrency* or *SnapStart* for Java, .NET and Python) and connection exhaustion on relational databases, solved by placing **Amazon RDS Proxy** in front of the engine.

## Amazon S3: storage classes and security

**Amazon S3** delivers **11 nines (99.999999999%)** of designed durability by replicating objects across at least three Availability Zones (except *One Zone-IA* and *Express One Zone*, which reside in one AZ). Matching storage class to access pattern cuts bills by up to 80%:

- **S3 Standard:** frequent access with millisecond latency.
- **S3 Intelligent-Tiering:** shifts objects automatically across access tiers with no retrieval fees; ideal when access patterns are unpredictable.
- **S3 Standard-IA / One Zone-IA:** infrequent access; charges per GB retrieved and enforces a **128 KB** minimum object size and **30-day** minimum duration.
- **S3 Glacier (Instant, Flexible and Deep Archive):** long-term archiving with **90- to 180-day** minimums; *Deep Archive* offers the lowest rate for compliance retention with multi-hour restores.
- **S3 Express One Zone:** single-digit millisecond latency in one AZ for analytics and ML training.

Every new bucket enables **Block Public Access**, default **SSE-S3 (AES-256)** encryption and *Bucket Owner Enforced* (ACLs disabled). When compliance requires key-level CloudTrail auditing and controlled rotation, enable **SSE-KMS** together with **S3 Bucket Keys** to sharply reduce KMS API calls.

:::callout[Never make an S3 bucket public to serve assets]{type="tip"}
Keep Block Public Access turned on and deliver static files or downloads through **Amazon CloudFront** with **Origin Access Control (OAC)**, or via short-lived presigned URLs.
:::

## Managed databases: RDS versus Aurora

**Amazon RDS** automates backups, patching and **Multi-AZ** failover for PostgreSQL, MySQL, MariaDB, SQL Server, Oracle and Db2. A *Multi-AZ DB Instance* keeps a synchronous standby purely for failover, while a *Multi-AZ DB Cluster* provides one writer and two readable standbys with lower write latency.

**Amazon Aurora** (PostgreSQL- and MySQL-compatible) decouples compute from a distributed storage volume that writes **6 copies across 3 AZs** automatically, self-heals up to 128 TiB, supports up to 15 low-latency read replicas sharing that volume, and offers **Aurora Serverless v2**, scaling capacity in seconds and even pausing to 0 ACUs when idle.

- `✗` Running a 45-minute ETL in Lambda or opening direct connections from 500 concurrent Lambdas to RDS PostgreSQL.
- `✓` Running the ETL as an on-demand ECS Fargate task and placing RDS Proxy in front of RDS or Aurora to pool connections.
