---
title: Incremental migration with Strangler Fig
slug: incremental-migration-strangler-fig
objective: Plan the incremental replacement of a legacy system with Strangler Fig, branch by abstraction, shadow traffic and controlled retirement.
minutes: 50
---

## The real-world situation

Gabriela leads the modernization of an insurer's claims system: a twelve-year-old PHP application with a 400-table database and business logic spread across code, stored procedures and *triggers*. Two years ago the company tried to rewrite it from scratch. After eighteen months, the new version still did not cover half the cases and the old system had kept changing, so the project was cancelled.

Now leadership wants to try again, but without another leap into the void. The system cannot stop, adjusters use it daily and nobody knows all its rules. Gabriela needs a plan that delivers value every few weeks, can be stopped at any point without losing what was achieved and reduces risk step by step.

## The concept

**Why full rewrites fail.** A big-bang rewrite chases a moving target: while it is being built, the original system keeps changing. It delivers no value until the end, concentrates risk in a single change and forces you to discover every hidden rule at once.

**Strangler Fig.** The pattern, described by Martin Fowler, is named after a fig tree that grows around a host tree until it replaces it. A **facade** (a *proxy* or gateway) is placed in front of the old system. Then, feature by feature, the new version is built and the facade diverts the corresponding traffic to it. When a part of the old system no longer receives traffic, it is retired.

**Complementary techniques.**

| Technique | What it is for |
|---|---|
| **Characterization tests** | Capturing current behavior before changing it, even if nobody documented it |
| **Branch by abstraction** | Introducing an interface inside the old code to swap the implementation without long branches |
| **Shadow traffic** | Sending real requests to the new system as well and comparing responses without affecting users |
| **Progressive rollout** | Moving traffic to the new system by percentages, with immediate rollback |
| **Anticorruption layer** | Translating the old system's model so it does not contaminate the new one |

**Data.** It is the hardest part. While both systems coexist, data must stay in sync. Writing to both databases at once from the application reproduces the dual-write problem; it is safer for one system to own each piece of data and for the other to receive changes through events or change data capture (CDC).

**Prioritizing.** Start with features that have visible value and bounded risk, for example a high-traffic read-only lookup, and leave the most entangled ones for later.

## Worked example

Gabriela maps the system into twelve capabilities and ranks them by value and risk. The first is the claim status lookup: 45% of traffic, read-only and without complex dependencies.

A gateway is placed in front of the PHP application that, at first, sends everything to the old system. The team builds the new lookup service, which reads a data replica fed by CDC from the old database. Before exposing it, they write characterization tests with 300 real claims.

For two weeks, the gateway shadows every lookup and compares responses. 0.4% do not match: the old system rounds deductible amounts in an undocumented way. The team reproduces the rule, documents it and the difference drops to zero. Then real traffic moves in phases: 5%, 25%, 50% and 100%, with one-click rollback.

For claim registration, which does write data, Gabriela uses branch by abstraction: a `ClaimRegistration` interface is introduced into the PHP code with the old implementation, and later replaced by one that calls the new service, which becomes the owner of that data and publishes events back to the old database.

Nine months later, 70% of traffic goes to the new system, three modules of the old one have been retired along with their tables and every phase delivered visible improvements to the adjusters. The project could be stopped at any moment without losing what was achieved.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Rewriting everything at once | Years without value and concentrated risk | Incremental replacement by capability |
| Changing without capturing current behavior | Lost hidden rules | Characterization tests and shadow traffic |
| Dual writes from the application | Out-of-sync data | One owner per piece of data and sync via events or CDC |
| Moving 100% of traffic in one go | Incidents with no way back | Progressive rollout with immediate rollback |
| Never retiring the old code | Two systems to maintain forever | Planned retirement once traffic is gone |

## Professional judgment

Design the migration so each step is worth it on its own. If the project stops tomorrow, what has been migrated must keep working and delivering value; that is the best protection against cuts and shifting priorities.

Respect the old system: it holds years of business rules, many undocumented. Characterization tests and shadow traffic are how you discover them before users do.

Measure progress by what is retired, not only by what is built. The goal is not to have a new system but to stop maintaining the old one; celebrate every module switched off.

## Checklist

- [ ] The system is split into capabilities ranked by value and risk.
- [ ] A facade controls which system each request goes to.
- [ ] Current behavior is captured with characterization tests and shadow traffic.
- [ ] Each piece of data has a single owner and is synced via events or CDC.
- [ ] There is a retirement plan for each part of the old system.

:::callout[Key idea]{type="key"}
Replace a legacy system little by little: a facade diverting traffic capability by capability, characterization tests and shadow traffic so hidden rules are not lost, a single owner per piece of data and retiring old code as the real measure of progress.
:::
