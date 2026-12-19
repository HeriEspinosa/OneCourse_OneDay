---
title: The Product Manager role and the four product risks
slug: role-and-four-product-risks
objective: Distinguish empowered product teams from feature factories and assign the four product risks across the product trio.
minutes: 45
---

## Feature factories versus empowered product teams

Many software teams ship code every two weeks without moving a single business metric. John Cutler popularized the term **feature factory** for this operating mode, which Marty Cagan contrasts with **empowered product teams**. The divide is not Scrum versus Kanban or the ticketing tool in use; it is who owns the problem and how success is measured.

| Dimension | Feature factory | Empowered product team |
|---|---|---|
| **Source of work** | Fixed list of solutions handed down by executives or internal teams | Customer or business problem (outcome) assigned to the team |
| **PM role** | Delivery coordinator and backlog scribe for stakeholder requests | Owner of value and business viability; co-creates evidence-backed solutions |
| **Engineering involvement** | Brought in late only to estimate and code | Joins discovery early to shape feasible, higher-leverage solutions |
| **Success metric** | Output: features shipped on schedule and sprint velocity | Outcome: measurable change in user behavior and business impact |

## What a Product Manager owns—and does not own

A Product Manager is neither a "mini-CEO" with reporting authority over design and engineering nor a ticket clerk translating stakeholder wishes into acceptance criteria. The PM's job is to bring deep knowledge of **customers**, **product data**, **market dynamics**, and **business constraints** so the team invests in the highest-leverage problem.

- ✗ **Backlog scribe antipattern:** collecting requests from sales or executives, writing specs without validating the underlying problem, and handing them off to engineering.
- ✗ **"Mini-CEO" antipattern:** dictating UI layouts to designers or imposing technical architectures and arbitrary deadlines on developers.
- ✓ **Modern product practice:** operating as a **product trio** (Product Manager, Product Designer, and Tech Lead) that explores, tests, and decides what to build together.

Role boundaries also matter across frameworks. In Scrum, *Product Owner* is a team-level accountability focused on maximizing product value and ordering the Product Backlog; *Product Management* is a broader discipline covering product strategy, market discovery, pricing, and commercial viability. A PM often holds the Product Owner accountability on a Scrum team, whereas cross-team schedules and delivery dependencies sit with a Project or Delivery Manager.

## The four product risks

Engineering capacity is too expensive to learn after launch that nobody wants a feature or that it violates compliance rules. Before committing full build capacity, the product trio systematically addresses **four product risks** during discovery:

| Risk | Core question | Primary owner | Early validation method |
|---|---|---|---|
| **Value** | Will customers buy it or choose to use it? | Product Manager | Customer interviews, demand tests, letters of intent |
| **Usability** | Can users figure out how to use it without friction? | Product Designer | Interactive prototypes and usability testing |
| **Feasibility** | Can engineering build it within our time, stack, and scale? | Tech Lead / Engineering | Technical spikes and architectural proofs of concept |
| **Business viability** | Does this work for legal, privacy, margins, sales, and support? | Product Manager | Reviews with legal, finance, security, and operations |

:::callout[Clear ownership, continuous collaboration]{type="key"}
Each risk has a single primary owner, yet none should be validated in isolation. Pulling engineering in only after designs are frozen—or checking legal, security, and unit economics the week before launch—turns cheap discovery lessons into expensive rework.
:::
