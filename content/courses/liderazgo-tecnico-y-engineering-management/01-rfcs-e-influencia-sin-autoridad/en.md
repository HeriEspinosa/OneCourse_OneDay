---
title: Dual-track technical leadership, RFCs and influence without authority
slug: rfcs-and-influence-without-authority
objective: Structure Staff Engineer and Engineering Manager accountabilities and drive a cross-team RFC without formal authority.
minutes: 50
---

## The real-world situation

Irene is a Staff Engineer at Pagonet, a payments platform with 60 engineers across seven teams. Each team publishes events its own way and integrations break every few weeks. Irene proposes a shared event bus, but has no direct reports. The first attempt was a 15-page document posted without warning in the general channel: it got 80 comments, two teams objected out of nowhere and, after a month, nobody knew who was supposed to decide. Meanwhile, one team's Engineering Manager started deciding design details that were not theirs to decide.

## The concept

**The dual track.** Beyond the senior level, careers split into two paths equivalent in impact and pay: **individual contribution** (Staff and Principal Engineer) and **management** (Engineering Manager). Neither sits "below" the other; they work as allies alongside Product.

| Dimension | Staff / Principal Engineer | Engineering Manager |
|---|---|---|
| Main responsibility | Cross-team technical direction, standards, architecture and ambiguous problems | People, hiring, performance, team health and delivery commitments |
| Role in technical decisions | Proposes solutions, lays out alternatives and aligns criteria across teams | Ensures a clear process, protects design time and owns the outcome |
| Source of influence | Technical credibility, systems view and strong writing | Organizational authority and relationship with the business |
| Typical failure | Reassigning priorities or evaluating peers without a mandate | Dictating implementation details or blocking code reviews |

Will Larson describes several Staff archetypes (tech lead, architect, solver, right hand). In all of them, the lever is not giving orders but reducing uncertainty and multiplying the impact of several teams.

**RFCs and design documents.** For decisions affecting several teams, improvised meetings reward whoever talks loudest and are soon forgotten. An **RFC** (Request for Comments) moves the debate into writing before months are invested. A good cycle has four phases:

1. **Talk before publishing.** One-on-one conversations with the two or three most affected people to learn their constraints.
2. **A short draft.** Context with data, goals, **non-goals**, at least two alternatives plus the option of doing nothing, pros and cons, migration and rollback plan, and open questions.
3. **A time-boxed review.** Usually three to five working days, separating blocking objections from preferences. Rigor depends on whether the decision is reversible.
4. **Closing with a single decider.** The **DACI** model (Driver, Approver, Contributors, Informed) is set at the start. When the deadline passes, the approver decides and documents it, and the team applies **disagree and commit**.

**RFC and ADR.** The RFC is for deliberating. When it closes, the decision and its review conditions are summarized in an **ADR** (Architecture Decision Record) in the repository.

**Influence without authority.** It means showing how the proposal improves shared metrics (reliability, delivery time, developer experience) and making the recommended path the easiest one, with templates and ready-to-use golden paths.

## Worked example

Irene redoes the process:

1. **Roles.** With the Engineering Managers, Irene agrees that technical direction for the bus is Irene's, and that each manager decides their team's planning and capacity. The DACI: Irene drives, the engineering director approves, the tech leads of the seven teams contribute and the rest of the company is informed.
2. **Before publishing.** Irene talks to the two teams that objected. One needs to keep message ordering; the other cannot migrate before its quarterly close. Both constraints go into the draft.
3. **A three-page draft.** It includes three alternatives (shared bus, shared library, do nothing) and explicitly leaves out migrating historical events.
4. **A five-day review.** There are 18 comments, two of them blocking, and both are resolved.
5. **Closing.** The director approves, Irene writes the ADR and publishes a template that lets a team start using the bus in an afternoon.

Within two quarters, five of the seven teams use the bus and integration breakages fall from one every three weeks to one per quarter.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Publishing a surprise RFC | Triggers defensive reactions | Talk to affected people first |
| 15-page documents | Nobody reads them in full | Two to four pages with non-goals |
| Requiring unanimity | The decision never closes | One approver (DACI) |
| Escalating every disagreement | Wears out leadership | Escalate only priority clashes |
| A manager dictating design | Oversteps the technical role | Respect the agreed split |
| Deciding without a record | Debates repeat | An ADR in the repository |

## Professional judgment

People who lead without formal authority make clear from the start who does what between the technical and management roles. They listen before proposing and write short documents with alternatives and explicit limits. They define who decides before opening the debate and time-box the review. They make their proposal easy to adopt with concrete tools. And they document each decision so the next team does not have to argue it again.

## Checklist

- [ ] The split between technical and management roles is agreed.
- [ ] Affected people were consulted before publishing.
- [ ] The RFC has goals and non-goals.
- [ ] There are at least two alternatives and the option of doing nothing.
- [ ] The DACI is defined from the start.
- [ ] The review has a fixed deadline.
- [ ] The decision is recorded in an ADR.
- [ ] There is a template or easy path to adopt the proposal.

:::callout[Key idea]{type="key"}
Without formal authority, you influence through clear writing, prior conversations and a time-boxed process with one decider. The RFC is for deliberating; the ADR is for remembering what was decided.
:::
