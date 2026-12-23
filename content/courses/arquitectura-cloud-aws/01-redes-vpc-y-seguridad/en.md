---
title: VPC networking, routing and perimeter security
slug: vpc-networking-and-security
objective: Design a VPC topology with subnets, route tables, VPC Endpoints, Security Groups and ALB load balancing.
minutes: 50
---

## The real-world situation

Rocío joins a handmade-goods marketplace as cloud architect. The company grew quickly on AWS's default VPC. Everything lives in public subnets: the API, the workers and the PostgreSQL database, which has port `5432` open to `0.0.0.0/0` "just in case". The VPC uses `172.31.0.0/16`, the same range as the office network, so the corporate VPN cannot connect without conflicts.

On top of that, the bill shows 270 USD a month in NAT Gateway processing, almost all of it from workers reading images from S3. The company is about to open a second country, and Rocío must design a new network that isolates data, does not block future connections to other networks, and does not pay for traffic that could flow for free.

## The concept

An **Amazon VPC** is your isolated network within a **Region**, spanning all its **Availability Zones**. Its IPv4 CIDR block ranges from `/16` (65,536 addresses) to `/28` (16). Choose it so it does not overlap other VPCs or corporate networks, or you will block future links through **VPC Peering** or **Transit Gateway**. Each **subnet** lives in a single AZ, and AWS reserves **5 addresses** in it: the first four and the last one. A `/24` yields 251 usable IPs, not 254.

Whether a subnet is public or private is decided by its **route table**, not its name:

- **Public:** has `0.0.0.0/0` to an **Internet Gateway**. It hosts load balancers and NAT Gateways, rarely applications.
- **Private:** no route to the Internet Gateway; any internet egress it needs goes through a **NAT Gateway** in a public subnet.
- **Isolated:** no route to the internet; it hosts databases and caches.

The VPC CIDR's local route always wins by *longest prefix match* and cannot be removed.

```text
Internet ──▶ IGW ──▶ [Public subnet: ALB + NAT GW]
                          │                  ▲
                    (HTTPS traffic)    (egress to APIs)
                          ▼                  │
                 [Private subnet: ECS/EC2] ──┘
                          │ (Gateway Endpoint → S3/DynamoDB without NAT)
                          ▼
                 [Isolated subnet: RDS / Aurora]
```

**Cheap private egress.** Sending traffic to S3 or DynamoDB through a NAT Gateway costs an hourly rate plus about 0.045 USD per GB processed. VPC **endpoints** avoid that path:

| Mechanism | Services | Cost and path |
|---|---|---|
| **Gateway Endpoint** | S3 and DynamoDB | Free; a route table entry |
| **Interface Endpoint** (PrivateLink) | ECR, Secrets Manager, CloudWatch Logs, SQS, STS and many more | Hourly cost per AZ and per GB, cheaper than NAT at high volume |
| **NAT Gateway** | Any public destination | Hourly cost per AZ and a per-GB charge |

**A two-layer perimeter.** The **Application Load Balancer** works at layer 7, terminates TLS with ACM certificates and spreads traffic to targets in private subnets across at least two AZs. Behind it, two filters:

| Feature | Security Group | Network ACL |
|---|---|---|
| Scope | Network interface or resource | Whole subnet |
| State | Stateful: responses return automatically | Stateless: ephemeral ports `1024-65535` must be allowed |
| Rules | `Allow` only; all are evaluated | Numbered `Allow` and `Deny`; first match wins |
| Source | CIDR or another Security Group | CIDR only |

## Worked example

Rocío picks `10.40.0.0/16` for the new VPC, a range no other company network uses, and reserves `10.41.0.0/16` for the second country. It is split across three AZs with three subnet types: public `/24`s for the ALB and NAT Gateways, private `/20`s for the application containers (4,091 usable IPs each, room to grow) and isolated `/24`s for the database.

One NAT Gateway goes into each AZ, each with its own private route table, so losing one zone does not cut egress for the others and there are no cross-zone traffic charges. A Gateway Endpoint is added for S3, plus Interface Endpoints for ECR and Secrets Manager. The workers read about 6 TB a month from S3 through the NAT: 6,000 GB × 0.045 USD ≈ 270 USD a month that disappear with the free endpoint.

For the perimeter, Security Groups are chained by reference: `alb-sg` accepts `443` from the internet, `app-sg` only accepts the application port from `alb-sg`, and `db-sg` only accepts `5432` from `app-sg`. The database moves to an isolated subnet with no public IP. During the migration, an external scan confirms that the only port visible from the internet is the load balancer's `443`, and the office VPN can now connect without address conflicts.

## Common mistakes and anti-patterns

| Anti-pattern | Risk | Professional alternative |
|---|---|---|
| Using the default VPC in production | Public subnets by design and overlapping ranges | A dedicated VPC with a planned CIDR |
| A CIDR that overlaps other networks | No way to connect via peering, Transit Gateway or VPN | An organization-wide addressing plan |
| A database in a public subnet or open to `0.0.0.0/0` | Direct exposure to attacks from the internet | An isolated subnet and a Security Group by reference |
| Reading S3 from private subnets through the NAT | Unnecessary per-GB charges | A free Gateway Endpoint |
| A single NAT Gateway for every AZ | A single point of failure and cross-zone traffic | One NAT per AZ with its own route table |
| IP-based rules between application tiers | They break when scaling and are hard to audit | References between Security Groups |

## Professional judgment

Design the network for three years from now, not for today. The CIDR range is nearly impossible to change without migrating; plan addressing for the whole organization and leave gaps for new regions, environments and acquisitions.

Place each component in the most restrictive subnet that still lets it work: only what must receive internet traffic goes in public subnets, and what stores data should have no internet egress. Express relationships between tiers with Security Groups that reference each other, because they describe intent ("the app talks to the database") rather than addresses that change.

Read the network bill as a design signal. High NAT or cross-zone transfer costs usually mean traffic is taking the wrong path.

## Checklist

- [ ] The VPC has a CIDR that overlaps no other network in the organization.
- [ ] There are public, private and isolated subnets in at least two AZs.
- [ ] Each AZ has its own NAT Gateway and private route table.
- [ ] S3 and DynamoDB are reached through Gateway Endpoints.
- [ ] Security Groups are chained by reference, and the database has no public IP.

:::callout[Key idea]{type="key"}
The route table decides whether a subnet is public, private or isolated. Plan non-overlapping CIDRs, put each component in the most restrictive subnet possible, use endpoints so you do not pay NAT for S3, and chain Security Groups by reference.
:::
