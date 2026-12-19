---
title: Dual-track technical leadership, RFCs and influence without authority
slug: rfcs-and-influence-without-authority
objective: Structure Staff Engineer and Engineering Manager accountabilities and drive a cross-team RFC without formal authority.
minutes: 45
---

## The dual-track technical leadership model

Once an engineering organization grows past 20 or 30 engineers, no single leader can hold every architectural and people decision at once. Career growth beyond Senior Engineer splits into a **dual track** with equivalent impact and compensation: **Individual Contributor (Staff / Principal Engineer)** and **Engineering Manager (EM)**. Neither track outranks the other; they operate as a deliberate leadership partnership alongside Product.

| Dimension | Staff / Principal Engineer (IC) | Engineering Manager (EM) |
|---|---|---|
| **Primary accountability** | Cross-team technical direction, standards, evolutionary architecture and ambiguous problem solving | People growth, hiring, performance, team health, capacity and delivery commitments |
| **Role in technical decisions** | Proposes options, exposes trade-offs and aligns design standards across squads | Ensures a healthy decision process, protects design time and owns delivery accountability |
| **Source of influence** | Technical credibility, system context and crisp writing (no direct reports) | Organizational authority over the team plus direct alignment with business leadership |
| **Classic failure mode** | Reassigning roadmap headcount or judging peer performance without mandate | Dictating low-level implementation details or becoming a pull-request bottleneck |

Using Will Larson's well-known taxonomy, Staff+ engineers flex across archetypes (**Tech Lead**, **Architect**, **Solver**, **Right Hand**) depending on company needs. Across every archetype, their multiplier is not issuing directives, but reducing ambiguity and raising execution quality across teams.

## Running an effective RFC and Design Doc process

For decisions spanning multiple services or squads, ad-hoc meetings scale poorly: they reward the loudest voice and evaporate within weeks. A **Request for Comments (RFC)** or **Design Doc** shifts alignment into asynchronous writing before teams commit months of build effort.

A repeatable RFC lifecycle avoids analysis paralysis through four stages:

1. **Targeted pre-socialization:** before broadcasting a draft to `#engineering`, hold brief 1:1 conversations with the 2 or 3 most affected technical leads. Dropping a surprise specification triggers defensiveness and misses critical constraints.
2. **Concise, falsifiable draft:** present data-backed context, goals, **explicit non-goals** (to curb scope creep), at least two viable options alongside doing nothing, honest trade-offs, migration/rollback steps, and focused open questions.
3. **Time-boxed review window:** set a firm deadline (typically 3 to 5 business days), separate blocking risks from style preferences, and match review rigor to reversibility (*two-way door* versus *one-way door* decisions).
4. **Explicit sign-off with one decision maker:** informed alignment is not unanimity. Declare roles up front using **DACI** (*Driver*, *Approver*, *Contributors*, *Informed*). When the review window closes, the *Approver* makes the call and teams align via **disagree and commit**.

## Exercising influence without formal authority

Leading without direct authority relies on anchoring technical proposals in shared business and operational outcomes (reliability, lead time, developer friction) and making the right path the *easiest* path through paved roads and reusable templates.

- `✗` Dropping a 15-page RFC cold in a company channel, waiting for 100% unanimity, and escalating routine technical debates to the VP.
- `✓` Pre-socializing constraints with impacted squads, keeping the RFC to 2–4 pages with clear non-goals, closing through the DACI *Approver*, and escalating only when strategic priorities conflict.

:::callout[RFC vs ADR: two complementary artifacts]{type="key"}
Use an **RFC** to deliberate, surface objections, and align multiple squads *before* committing engineering investment. Once the *Approver* closes the RFC, capture the final choice and its revisit triggers in an immutable **ADR** alongside the codebase.
:::
