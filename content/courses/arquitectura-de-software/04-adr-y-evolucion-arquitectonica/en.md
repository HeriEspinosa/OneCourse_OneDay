---
title: 'ADRs and architectural evolution: modular monolith vs microservices'
slug: adr-and-architectural-evolution
objective: Evaluate modular monolith versus microservices trade-offs and draft a defensible ADR with context, alternatives and consequences.
minutes: 50
---

## The real-world situation

Raquel is the lead architect at FlowLedger, a supplier payments fintech that has grown from 8 to 25 developers in a year. The Node.js monolith takes 40 minutes to pass the *pipeline*, ships twice a week and every deployment is tense. In a meeting, the CTO proposes splitting it into twelve microservices "like the big companies do". Others argue the problem is the lack of internal order, not the monolith.

Nobody remembers why earlier decisions were made: why there are two different queues, why reports read from a replica or why GraphQL was abandoned. Every discussion starts from scratch. Raquel needs to decide with judgment and write down the why, so the decision can be revisited with data instead of opinions.

## The concept

**Modular monolith and microservices.** A **modular monolith** deploys as one unit but is internally split into modules with strict boundaries. **Microservices** are separately deployable units, each with its own data. Neither option is better in the abstract:

| Aspect | Modular monolith | Microservices |
|---|---|---|
| Deployment | One for everything | Independent per service |
| Consistency | Local transactions | Eventual consistency and sagas |
| Operations | One application to observe | Many, with network, queues and traces |
| Team autonomy | Limited by the shared deployment | High if boundaries are good |
| Cost of a boundary mistake | Low: code moves | High: data and contracts move |

Microservices pay off when there are real needs for independent deployment, different scaling per part or autonomy for many teams. If internal boundaries are unclear, splitting code into services just turns function calls into network calls: a **distributed monolith**.

**Conway's law.** Systems tend to mirror the communication structure of the teams that build them. Architecture boundaries and team boundaries must be designed together.

**Architecture Decision Records.** An ADR is a short document that records an important decision:

- **Title and status:** proposed, accepted, superseded.
- **Context:** the problem, forces and constraints, with data.
- **Alternatives considered:** with their pros and cons.
- **Decision:** what will be done.
- **Consequences:** what is gained, what is lost and what will be monitored.

ADRs are stored next to the code and are not rewritten: if a decision changes, a new ADR supersedes the previous one.

**Reversibility.** Some decisions are two-way doors (easy to undo) and others one-way. The latter deserve more analysis and are best delayed until there is evidence.

## Worked example

Raquel gathers data before deciding. The *pipeline* takes 40 minutes because the whole test suite runs on every change; deployments fail mostly because of database migrations touching tables shared by several teams; and only the notifications module has a different load pattern, with month-end peaks ten times larger.

Raquel writes ADR-012, "FlowLedger evolution: modular monolith with selective extraction":

- **Context:** 25 developers in four teams, 2 deployments a week, a 40-minute *pipeline* and 60% of deployment failures caused by shared migrations.
- **Alternatives:** twelve microservices; the monolith as it is; a modular monolith.
- **Decision:** reorganize into five modules aligned with the four teams plus a platform module, with per-module database schemas and dependency rules in CI; run only the tests of affected modules; extract notifications as the first independent service.
- **Consequences:** transactional consistency in payments is kept; the cost of running one extra service is accepted; it will be reviewed in six months with deployment frequency, lead time and change failure rate.

Six months later, the *pipeline* takes 12 minutes, the team deploys daily and deployment failures have halved. The next extraction candidate will be decided with a new ADR and with data.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Microservices because it is fashionable | A distributed monolith, slower and more fragile | Decide based on measured needs |
| Splitting without clear internal boundaries | Services coupled by synchronous calls | Modularize before distributing |
| A database shared between services | Deployments coupled through the schema | Own data per module or service |
| Unrecorded decisions | Repeated debates and lost context | Short ADRs next to the code |
| ADRs without alternatives or consequences | Decisions that cannot be revisited | Context with data, options and review criteria |

## Professional judgment

Start from the problem, not the solution. "We need microservices" is not a problem; "deployments fail because of shared migrations" is, and it admits several solutions with very different costs.

Prefer reversible decisions and postpone irreversible ones until there is evidence. Modularizing a monolith is cheap to adjust; undoing a bad split into services is not.

Write short, honest ADRs. Their value lies in the context and the accepted consequences: a year from now, someone will know why it was decided that way and which data to look at to change it.

## Checklist

- [ ] The problem is described with data before choosing an architecture.
- [ ] At least three alternatives have been compared.
- [ ] Module and team boundaries have been designed together.
- [ ] The ADR records context, decision, consequences and review criteria.
- [ ] Irreversible decisions are made with evidence.

:::callout[Key idea]{type="key"}
Decide architecture by the problems you measure, not by fashion: modularize before distributing, extract services only where there is a real need and record each decision in an ADR with context, alternatives, consequences and when to revisit it.
:::
