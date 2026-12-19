---
title: 'ADRs and architectural evolution: modular monolith vs microservices'
slug: adr-and-architectural-evolution
objective: Evaluate modular monolith versus microservices trade-offs and draft a defensible ADR with context, alternatives and consequences.
minutes: 45
---

## Architecture as trade-off management

The First Law of Software Architecture (Mark Richards and Neal Ford) summarizes the craft: **everything in architecture is a trade-off**. If you believe you found a design with no downsides, you have not uncovered its hidden costs yet.

The most expensive organizational mistake in product engineering is **premature distribution**: adopting microservices to fix poor modularity. If two modules lack clean boundaries inside one process, putting a network hop between them does not remove coupling; it creates a **distributed monolith** plagued by network latency, partial failures, distributed transactions, and lockstep deployments.

## Modular monolith vs microservices

| Dimension | Modular monolith | Microservices |
|---|---|---|
| **Team shape (Conway's Law)** | 1 to 3 teams sharing a release pipeline | Multiple autonomous teams shipping independently |
| **Boundaries and data** | CI-enforced module facades and isolated schemas | Dedicated datastores and versioned network contracts |
| **Consistency** | Local ACID transactions when appropriate | Eventual consistency, sagas and outbox patterns |
| **Refactoring cost** | Low: moving code across modules fits in one PR | High: requires backward-compatible contracts and rollouts |
| **Observability** | Simple in-process traces and profiling | Requires OpenTelemetry and W3C Trace Context (`traceparent`) from day one |

Time your architectural evolution using objective signals such as the **5 DORA metrics**: *Deployment Frequency*, *Lead Time for Changes*, *Failed Deployment Recovery Time*, *Change Fail Rate*, and **Deployment Rework Rate** (unplanned deployments caused by incidents). Extract a service only when a concrete driver demands it: a sharply different scaling profile (such as CPU-heavy PDF rendering), genuine multi-team release contention, or strict compliance isolation. When that trigger fires, extract the capability incrementally with the **Strangler Fig** pattern—never through a risky big-bang rewrite.

## Architecture Decision Records (ADRs)

An **Architecture Decision Record (ADR)** is a concise Markdown document versioned alongside the codebase (`docs/adr/0012-modular-monolith.md`) recording **why** an architecturally significant choice was made under the constraints of that moment.

- **Status:** `Proposed`, `Accepted`, `Deprecated`, or `Superseded by ADR-XXXX`.
- **Context and drivers:** measurable facts (team size, traffic, bottlenecks), never vague opinions.
- **Options considered:** at least two realistic alternatives with their costs.
- **Decision and consequences:** active voice, expected gains, accepted downsides, and **revisit triggers**.

Never silently edit an accepted ADR to rewrite history: when constraints shift, create a new ADR that supersedes the previous one so future engineers understand the full rationale.

## Weak vs defensible ADRs

- `✗` "We chose microservices because they are modern and scale better."
- `✓` "With 10 engineers and 1,800 req/min we keep a modular monolith with isolated PostgreSQL schemas plus an async PDF worker; we will revisit extracting `billing` if engineering grows past 3 squads or release queue wait exceeds 2 days."

:::callout[Document revisit triggers up front]{type="info"}
Writing down measurable thresholds that invalidate an ADR ends circular debates and gives the organization clear, objective criteria for when to evolve the architecture.
:::
