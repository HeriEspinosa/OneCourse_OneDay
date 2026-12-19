---
title: VPC networking, routing and perimeter security
slug: vpc-networking-and-security
objective: Design a VPC topology with subnets, route tables, VPC Endpoints, Security Groups and ALB load balancing.
minutes: 45
---

## VPC anatomy and CIDR addressing

An **Amazon VPC** (Virtual Private Cloud) is your isolated network inside a single AWS **Region**, spanning all of its **Availability Zones (AZs)**. Its IPv4 CIDR block ranges from `/16` (65,536 addresses) to `/28` (16 addresses). Before provisioning it, choose ranges that do not overlap with other VPCs or corporate networks so you never block future **VPC Peering** or **Transit Gateway** links.

Every **subnet** lives inside one AZ. AWS reserves **5 IP addresses** in every subnet: the first four (network, VPC router, internal DNS and one reserved) plus the last (broadcast). A `/24` subnet (256 addresses) therefore provides **251 usable IPs**, not 254.

## Public subnets, private subnets and route tables

What makes a subnet public or private is not its name, but its **route table**:

- **Public subnet:** carries a default `0.0.0.0/0` route pointing to an **Internet Gateway (IGW)**. It hosts load balancers and NAT Gateways, almost never application servers or databases.
- **Private subnet:** has no direct route to the IGW. Workloads carry no public IP and accept no inbound traffic from the internet. For outbound access (pulling packages or calling external APIs), `0.0.0.0/0` points to a **NAT Gateway** deployed in a public subnet.
- **Isolated private subnet:** has no route to the internet or NAT; it houses databases and internal caches.

Routing applies *longest prefix match*: the local route for the VPC CIDR always takes priority over broader routes and cannot be deleted.

```text
Internet ──▶ IGW ──▶ [Public subnet: ALB + NAT GW]
                          │                  ▲
                    (HTTPS traffic)   (outbound APIs)
                          ▼                  │
                 [Private subnet: ECS/EC2] ──┘
                          │ (Gateway Endpoint → S3/DynamoDB, no NAT)
                          ▼
                 [Isolated subnet: RDS / Aurora]
```

## NAT Gateway versus VPC Endpoints

Sending **Amazon S3** or **DynamoDB** traffic through a NAT Gateway burns money needlessly: you pay an hourly fee per NAT plus roughly $0.045 per GB processed, while routing traffic off the direct private path.

| Mechanism | Supported services | Cost and path |
|---|---|---|
| **Gateway Endpoint** | Amazon S3 and DynamoDB | Free (route table entry); 100% private traffic |
| **Interface Endpoint (PrivateLink)** | ECR, Secrets Manager, CloudWatch Logs, SQS, STS and dozens more | Private ENI with hourly per-AZ fee and lower per-GB charge at scale |
| **NAT Gateway** | Any public internet destination | Hourly per-AZ fee plus per-GB data processing charge |

:::callout[One NAT Gateway per AZ in production]{type="warning"}
Sharing a single NAT Gateway across two AZs creates a single point of failure and triggers cross-AZ data transfer charges. Deploy one NAT per AZ with its own private route table, and always add Gateway Endpoints for S3 and DynamoDB.
:::

## Security Groups, Network ACLs and ALB load balancing

An **Application Load Balancer (ALB)** operates at **Layer 7 (HTTP/HTTPS/gRPC)**, terminates TLS with ACM certificates and forwards requests to target groups in private subnets across at least two AZs. Network defense relies on two distinct controls:

| Feature | Security Group (SG) | Network ACL (NACL) |
|---|---|---|
| Scope | Network interface (ENI) or resource | Entire subnet |
| State | **Stateful**: return traffic is allowed automatically | **Stateless**: return traffic on ephemeral ports `1024-65535` must be allowed |
| Rules | `Allow` only (implicit deny); evaluates all rules | Numbered `Allow` and `Deny`; first match wins |
| Source | CIDR or direct reference to another Security Group | CIDR ranges only |

- `✗` Opening port `5432` to `0.0.0.0/0` or placing the database inside a public subnet.
- `✓` Chaining Security Group references: `ALB-SG` allows `443` from the internet, `App-SG` accepts traffic only from `ALB-SG`, and `DB-SG` accepts `5432` only from `App-SG`.
