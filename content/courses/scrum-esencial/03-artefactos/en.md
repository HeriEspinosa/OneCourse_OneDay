---
title: Artifacts and commitments
slug: artifacts-and-commitments
objective: Apply the Scrum artifacts and their commitments to protect the Sprint Goal and the Definition of Done under real pressure.
minutes: 50
---

## The real-world situation

Midway through a sprint, the team behind an invoicing app faces two pressures at once. The sales director asks to add "just a small change" for an important customer, even though it has nothing to do with the Sprint Goal. And, on the last day, a feature is "almost done": it works, but it has no automated tests and has not passed code review. The director wants to show it in the Sprint Review and release it that same afternoon. If the team gives in on both, the sprint loses its focus and the product piles up technical debt nobody can see.

## The concept

Scrum artifacts represent work or value and are designed to provide **transparency**. The 2020 Guide gives each one a **commitment** that makes it measurable:

| Artifact | What it is | Commitment |
|---|---|---|
| **Product Backlog** | An emergent, ordered list of what is needed to improve the product. The single source of work for the Scrum Team. | **Product Goal:** the future state of the product, the long-term objective. |
| **Sprint Backlog** | The Sprint Goal, the selected items and the plan for delivering them. Created by the Developers and updated during the sprint. | **Sprint Goal:** the single objective for the sprint; it provides focus and flexibility on the exact work. |
| **Increment** | A concrete stepping stone toward the Product Goal. It adds to previous ones and must be **usable**. | **Definition of Done:** the formal description of the state the work must reach to become part of the Increment. |

**The Sprint Goal provides focus.** It is set in Sprint Planning and **does not change** during the sprint. What can be adjusted is the **work** needed to achieve it: if something turns out more complex, the Developers discuss it with the Product Owner and renegotiate scope without abandoning the goal. If something new and urgent arrives, it goes to the Product Backlog; only if it makes the Sprint Goal obsolete can the Product Owner cancel the sprint.

**The Definition of Done is not negotiable.** The moment an item meets the Definition of Done, an Increment is born. **If it does not meet it, it is not released or presented at the Sprint Review**: it returns to the Product Backlog. A typical Definition of Done includes reviewed code, passing automated tests, met acceptance criteria, updated documentation and deployment to the test environment. If the organization has one as a standard, every Scrum Team follows it as a minimum.

## Worked example

The Scrum Master helps the team respond to each pressure with the commitments:

1. **The director's "small change."** It has no relation to the Sprint Goal ("customers can pay invoices by instant bank transfer"). The Scrum Master invites the director to talk with the Product Owner, who adds it to the Product Backlog and orders it first for the next sprint, which starts in eight days. The director agrees: they know exactly when it will arrive.
2. **The "almost done" feature.** It does not meet the Definition of Done: tests and review are missing. It is not presented as done. At the Sprint Review, the team explains what was completed, what is pending and why; the Product Owner returns the item to the Product Backlog and orders it for the next sprint.
3. **In the retrospective**, the team notices that tests get left for the end and decides to write them alongside the code.

The important customer gets the change a week later, with no bugs. The team's credibility rises because what it calls done is done.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Accepting unrelated new work mid-sprint | Focus is lost and the goal is at risk | Send it to the Product Backlog through the Product Owner |
| Changing the Sprint Goal whenever something comes up | The goal stops guiding the team | Keep it and renegotiate only the scope |
| Presenting "almost done" work | Stakeholders decide about something that does not exist | Show only what meets the Definition of Done |
| Lowering the Definition of Done under time pressure | Invisible technical debt grows | Keep it and adjust the scope |
| A Sprint Backlog nobody updates | The plan stops reflecting reality | Have the Developers update it daily |
| A Product Backlog with no Product Goal | The items have no shared direction | Define and communicate the Product Goal |

## Professional judgment

A sound Scrum Team uses the commitments as negotiating tools, not excuses. Faced with an urgent request, it explains when the request can come in and why, instead of simply saying no. It protects the Sprint Goal without rigidity: it adjusts the work as it learns but does not abandon the goal. It defends the Definition of Done because that is what makes the real state of the product transparent. And it improves the Definition of Done over time, adding quality criteria as the team matures.

## Checklist

- [ ] There is a Product Goal known to the whole team.
- [ ] Each sprint has a clear Sprint Goal that does not change during the sprint.
- [ ] New requests reach the Product Backlog through the Product Owner.
- [ ] The Sprint Backlog is updated daily and reflects the real plan.
- [ ] We have a written Definition of Done that everyone knows.
- [ ] We only present and release what meets it.
- [ ] We review and improve the Definition of Done in retrospectives.

:::callout[Key idea]{type="key"}
Each artifact has a commitment that provides transparency: Product Goal, Sprint Goal and Definition of Done. Protect the sprint's focus by sending new work to the Product Backlog, and never present as done anything that does not meet the Definition of Done.
:::
