---
title: Managing technical debt and negotiating sustainable capacity
slug: technical-debt-and-sustainable-capacity
objective: Translate technical debt and Deployment Rework Rate into business cost to negotiate sustainable capacity with Product and leadership.
minutes: 50
---

## The real-world situation

Hugo is director of engineering at Facturalia, an invoicing software for businesses. Almost a third of deployments are urgent fixes, the payments module breaks every time it is touched and the main service still runs on Node.js 20, unsupported since April 2026. When Hugo asked leadership for "a quarter to refactor," the answer was that the commercial plan did not allow it. The frustrated team proposes stopping everything for three months and rewriting from scratch. Hugo knows neither position will work.

## The concept

**Technical debt as a financial decision.** Ward Cunningham coined the metaphor: a deliberate shortcut lets you ship sooner (the **principal**), but keeping it unpaid charges **interest** on every future change. Martin Fowler's quadrant distinguishes **deliberate, prudent** debt ("we ship with a simple design and improve it once demand is validated") from reckless or accidental debt. Not all code someone dislikes is debt.

**Hotspots.** An ugly but stable module nobody has touched in two years charges almost no interest. Dangerous debt lives where **frequent changes**, **high complexity** and **heavy production rework** meet. Crossing the repository's change history with incidents reveals those hotspots.

**Translating into business language.** "We need to refactor the payments module because it is coupled" cannot be compared with committed revenue. Symptoms must be translated into opportunity cost, revenue risk and predictability:

| Technical signal | Evidence | Business impact |
|---|---|---|
| Coupled modules and fragile tests | 29% rework rate, 19% change fail rate | Almost one in three deployments is an urgent patch |
| Slow continuous integration and coupled deployments | Lead time from 1.5 to 8 days | Delays on commitments to large customers |
| Unsupported platform (Node.js 20, end of support April 2026) | Vulnerabilities without official patches | Risk in security audits and renewals |
| Contention on shared tables | High latency and locking incidents | Service level penalties and customer churn |

**Sustainable capacity models.** Full product freezes rarely work: they stall revenue, destroy leadership's trust and tend to drag on. Three combined mechanisms work better:

1. **A continuous technical health budget:** 15% to 25% of capacity, reserved every quarter for hotspots, with visible milestones.
2. **Shared goals between Engineering and Product:** each technical investment tied to an outcome the business understands (for example, bringing rework rate below 12% to deliver the roadmap).
3. **Real cost inside features:** if a feature touches a hotspot, its estimate includes the necessary cleanup.

## Worked example

Hugo prepares the conversation with leadership:

1. **Hotspots.** Crossing six months of changes and incidents, three modules account for 70% of rework. The old but stable report generator is left out.
2. **Cost.** With 40 engineers and a 29% rework rate, about 1.5 team-months per quarter go to fixes. Two large customers have also received late deliveries.
3. **Proposal.** 20% of capacity for two quarters, focused on the three modules and migrating to Node.js 24, with a goal shared with Product: rework rate below 12% and lead time under 3 days.
4. **Visibility.** A fortnightly review of figures and progress with Product.

Leadership approves because it sees the cost in money and a bounded plan. After two quarters, rework rate falls to 11% and the team regains capacity for the roadmap.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Asking for time with technical arguments | The business cannot compare it | Translate into cost and revenue |
| Stopping everything to rewrite | Stalls revenue and usually drags on | A continuous 15–25% budget |
| Fixing debt "in spare time" | There is never spare time | Reserved, visible capacity |
| Rewriting cold code | Moves no metric | Target hotspots |
| Hiding the cost in estimates | The problem becomes invisible | Include cleanup in the estimate |
| Investment without measurable goals | Trust is lost | Goals shared with Product |

## Professional judgment

People who manage technical debt with judgment treat it as an economic decision, not a complaint. They use data to find hotspots and leave stable code alone even if they dislike it. They translate each technical problem into money, timelines and risks the business understands. They propose continuous, bounded capacity instead of big rewrites. And they are accountable through measurable goals shared with Product, so that technical investment gains credibility every quarter.

## Checklist

- [ ] Debt is identified with change and incident data.
- [ ] Hotspots are prioritized, not cold code.
- [ ] Each problem is translated into business impact.
- [ ] There is a continuous technical health budget.
- [ ] Investments have goals shared with Product.
- [ ] Estimates include the necessary cleanup.
- [ ] Unsupported platforms are in the plan.
- [ ] There are periodic reviews with figures.

:::callout[Key idea]{type="key"}
Technical debt is negotiated in business language: cost, revenue at risk and predictability. Target hotspots with continuous capacity and measurable goals, not big rewrites.
:::
