---
title: The Product Manager role and the four product risks
slug: role-and-four-product-risks
objective: Distinguish empowered product teams from feature factories and assign the four product risks across the product trio.
minutes: 50
---

## The real-world situation

Paula has just joined Agendo, appointment software for clinics and beauty salons, as a product manager. The team ships every two weeks without fail, but customer churn has not dropped in a year. The backlog is filled by requests from sales and leadership, already turned into solutions: "WhatsApp reminders," "new calendar," "export to PDF." Engineering only sees proposals once they are designed, to estimate them. The previous product manager spent the day writing tickets. Paula wants to change how the team works, not just the task list.

## The concept

**Feature factory versus empowered team.** John Cutler coined the term **feature factory** for teams that ship nonstop without moving any metric. Marty Cagan, in *Empowered* (2020), contrasts them with **empowered product teams**. The difference is not the methodology or the ticketing tool, but who decides which problem to solve and how success is measured.

| Dimension | Feature factory | Empowered team |
|---|---|---|
| Source of work | Fixed solutions requested by other departments | A problem or outcome assigned to the team |
| PM's role | Coordinate delivery and write others' requirements | Own value and viability |
| Engineering | Joins at the end to estimate and code | Takes part from the start and proposes solutions |
| Success | Features shipped on time | A measurable change in user behavior |

**What a product manager does.** A PM is not a "mini CEO" with authority over design and engineering, nor a scribe turning requests into user stories. The PM brings deep knowledge from four sources:

- **Customers.**
- **Data.**
- **The market.**
- **The business:** finance, sales, legal and support.

With that knowledge, the team decides what is worth building. The work happens in a **product trio**: product manager, designer and a lead engineer, who research, prototype and decide together.

**Product manager and product owner.** In Scrum, *product owner* is an accountability focused on maximizing the value of a team's backlog. *Product management* is a broader discipline: strategy, discovery, pricing and commercial viability. In many teams the product manager also takes on the product owner role. Coordinating schedules and cross-team dependencies belongs to project or delivery management.

**The four product risks.** Cagan sums up in four what can go wrong with a solution. The trio tackles them before committing full engineering capacity:

| Risk | Question | Primary owner | Early validation |
|---|---|---|---|
| Value | Will they choose it or pay for it? | Product manager | Interviews, demand tests |
| Usability | Can they use it without friction? | Designer | Prototypes and usability tests |
| Feasibility | Can we build it with our time, technology and scale? | Engineering | Spikes and proofs of concept |
| Business viability | Does it work for legal, margins, sales and support? | Product manager | Review with legal, finance and operations |

Each risk has a primary owner, but none is assessed alone. If engineering only sees the design once it is approved, or legal reviews in launch week, the team pays for the full rework.

## Worked example

Paula applies the approach to the most urgent request: "WhatsApp reminders," which sales is promising to several customers.

1. **From request to problem.** Paula asks what problem it solves. Behind it is **no-shows**: clinics lose 12 % of their appointments on average because the patient does not turn up. That is the outcome the team can move.
2. **Value.** In eight interviews, six clinics confirm that no-shows cost them money, but three already send SMS messages by hand and still have no-shows. Perhaps the problem is not the channel, but that cancelling or changing an appointment is not easy.
3. **Usability.** The designer tests a prototype: the message includes confirm, change and cancel buttons. Five of six patients use it without help.
4. **Feasibility.** The lead engineer confirms in a two-day spike that the messaging platform requires approved templates and that bulk sending has daily limits.
5. **Viability.** With finance, the trio calculates the cost per message against the plan's price. With legal, they review patient consent to receive messages.
6. **Decision.** The trio proposes reminders with a rescheduling option, first by SMS and email, with WhatsApp as a second phase. The goal is to cut no-shows from 12 % to 8 %.

Sales gets a clear explanation: what will be done, why and how success will be measured.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| PM as ticket writer | Building without validating the problem | Own value and viability |
| PM as "mini CEO" | Overrides design and engineering | Decide as a trio |
| Engineering only at the end | Solutions and technical risks are missed | Involve it from discovery |
| Measuring only delivery | Nobody knows whether it worked | Measure outcomes |
| Reviewing legal and margins at the end | Rework or blockers | Validate viability early |
| Treating risks separately | Each department optimizes its own part | Review them together in the trio |

## Professional judgment

A product manager with judgment turns requests into problems and problems into measurable outcomes. The PM works in a trio and contributes knowledge of customers, data, market and business, without imposing solutions. The trio tackles all four risks before committing team capacity and communicates clearly what will be done and why, including when the answer is "not yet."

## Checklist

- [ ] Every request is translated into a problem.
- [ ] The team has a measurable outcome assigned.
- [ ] The trio decides together what to build.
- [ ] Engineering takes part from discovery.
- [ ] The value risk has customer evidence.
- [ ] Usability has been tested with a prototype.
- [ ] Feasibility has been checked with a spike.
- [ ] Viability has been reviewed with legal and finance.

:::callout[Key idea]{type="key"}
An empowered team receives problems, not feature lists. The trio tackles value, usability, feasibility and viability risks before committing engineering capacity.
:::
