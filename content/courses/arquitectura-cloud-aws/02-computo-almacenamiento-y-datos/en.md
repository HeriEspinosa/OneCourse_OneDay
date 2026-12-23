---
title: Compute, S3 storage and managed databases
slug: compute-s3-and-managed-databases
objective: Choose between EC2, ECS/Fargate and Lambda, S3 storage classes and managed RDS or Aurora engines from workload needs.
minutes: 50
---

## The real-world situation

Julián is the technical lead of a video course platform. The nightly job that transforms viewing statistics runs on Lambda and fails one night in three because it takes about 45 minutes and Lambda cuts off at 15. During course launches, the API, also on Lambda, opens up to 500 simultaneous connections to PostgreSQL on RDS, which starts rejecting clients with `too many connections`.

Storage is no better. The 80 TB of videos sit in S3 Standard even though 75% have not been played in the last six months, and the bucket is public because that way "videos load faster". Julián needs to choose, for each piece, the service that fits how it works, instead of using the same one for everything.

## The concept

**Choosing compute.** The rule of thumb is to move up in abstraction as long as the workload does not require control of the machine:

| Service | Unit | Who manages the OS | Limits and billing | Ideal case |
|---|---|---|---|---|
| **EC2** | Virtual machine | You | No duration limit; per second, with Savings Plans or Spot | GPUs, local NVMe disks, legacy software or per-core licenses |
| **ECS with Fargate** | Container (task) | AWS | No duration limit; per vCPU and memory per second | APIs, microservices and batch jobs longer than 15 minutes |
| **Lambda** | Function | AWS | Maximum 15 minutes and 10 GB of memory; per invocation and GB·ms | S3, SQS or EventBridge events, webhooks and intermittent traffic |

On EC2 and Fargate, **Graviton** (ARM64) processors usually offer better price-performance than x86 for modern Linux workloads. On Lambda there are two classic bottlenecks: cold starts, mitigated with *Provisioned Concurrency* or *SnapStart* (Java, Python and .NET), and relational database connection exhaustion, solved with **RDS Proxy**.

**S3 classes.** S3 offers a designed durability of 11 nines by replicating across at least three AZs (except *One Zone-IA* and *Express One Zone*). The right class can cut a large share of the spend:

| Class | Use | Conditions |
|---|---|---|
| Standard | Frequent access | No minimum duration |
| Intelligent-Tiering | Unknown access pattern | Moves objects between tiers with no retrieval fee |
| Standard-IA / One Zone-IA | Infrequent access | Per-GB retrieval fee; 30-day and 128 KB minimums |
| Glacier Instant, Flexible and Deep Archive | Archive | 90 to 180-day minimums; Deep Archive takes hours to restore |
| Express One Zone | Single-digit millisecond latency | One AZ only; analytics and ML |

New buckets come with **Block Public Access**, SSE-S3 encryption and ACLs disabled. Content is served through **CloudFront** with **Origin Access Control**, or with presigned URLs, never by making the bucket public.

**Managed databases.** **RDS** automates backups, patching and **Multi-AZ** failover for PostgreSQL, MySQL, MariaDB, SQL Server, Oracle and Db2. **Aurora** (PostgreSQL and MySQL compatible) separates compute from a distributed storage layer that writes 6 copies across 3 AZs, supports up to 15 read replicas on the same volume, and offers **Aurora Serverless v2**, which scales in seconds and can pause at 0 ACUs when idle.

## Worked example

Julián starts with the nightly job. It is packaged as a container and run as a scheduled ECS task on Fargate with Graviton, 2 vCPU and 4 GB. It no longer has a duration limit, finishes in about 40 minutes and costs less than a dollar per run.

For the API, **RDS Proxy** goes between Lambda and PostgreSQL. The proxy keeps a pool of 60 real connections that it multiplexes across invocations; at the next launch, with 500 concurrent executions, the database never exceeds 60 connections and rejects no clients. *Provisioned Concurrency* is enabled only on the login functions, the ones that suffered most from cold starts.

Next comes storage. Public access to the bucket is disabled and videos are served through CloudFront with OAC, which also brings them closer to learners in other countries. A lifecycle rule moves videos to Intelligent-Tiering after 30 days and to Glacier Instant Retrieval after 180. With about 60 TB moving from Standard (roughly 0.023 USD per GB per month) to Glacier Instant Retrieval (roughly 0.004 USD), the savings come to about 60,000 GB × 0.019 USD ≈ 1,140 USD a month, without any learner noticing a difference on playback.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| Jobs longer than 15 minutes on Lambda | Timeouts and costly retries | ECS with Fargate or AWS Batch |
| Hundreds of Lambdas connecting straight to RDS | Connection exhaustion | RDS Proxy |
| A public bucket to serve content | Data exposure and no access control | CloudFront with OAC or presigned URLs |
| Everything in S3 Standard | Paying frequent-access prices for cold data | Lifecycle rules or Intelligent-Tiering |
| Moving small or short-lived objects to IA or Glacier | Size and duration minimums make the change more expensive | Check object size and lifetime before changing class |
| Aurora for every small database | Higher cost without using its strengths | RDS or Aurora Serverless v2 depending on the usage pattern |

## Professional judgment

Choose the service by the shape of the workload, not by habit. Ask how long each execution lasts, how predictable traffic is, how much control you need over the machine, and who will operate the system. Lambda shines with short, irregular events; Fargate with continuous services and long jobs; EC2 when you need hardware or control the others do not offer.

In storage, the access pattern decides the class. Measure before moving: S3 Storage Lens and access reports show which data is truly cold. Keep duration and size minimums in mind, because moving data you will delete in a month into an archive class costs more.

For databases, start with managed options and pick the engine by data model and real scale. Connections are a limited resource: when compute scales elastically, put a proxy or pool in front.

## Checklist

- [ ] No job that can exceed 15 minutes runs on Lambda.
- [ ] Functions that access relational databases go through RDS Proxy.
- [ ] No bucket is public; content is served through CloudFront with OAC.
- [ ] Large buckets have lifecycle rules based on measured access.
- [ ] Production databases are Multi-AZ and their engine is justified.

:::callout[Key idea]{type="key"}
Choose compute by the workload's duration and pattern, the S3 class by measured access frequency, and the database by data model and scale. In front of a relational database with elastic compute, always put a connection proxy.
:::
