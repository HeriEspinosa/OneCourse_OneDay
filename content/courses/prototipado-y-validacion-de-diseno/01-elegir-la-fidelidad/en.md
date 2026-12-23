---
title: Choosing prototype fidelity based on uncertainty
slug: choosing-prototype-fidelity
objective: Choose the right prototype fidelity to resolve flow, comprehension, visual, or complex interaction uncertainty.
minutes: 50
---

## The real-world situation

Inés is a product designer at Cestia, an online supermarket. The task is to redesign the step where customers choose a delivery slot and decide what to do if an item is out of stock. Last time, the team spent three weeks polishing 40 high-fidelity screens in Figma. The first user test showed the order of steps made no sense: customers wanted to see available slots before filling the cart. Nobody wanted to throw away so much work, so it launched with patches. Inés wants to choose better how much to invest in each prototype.

## The concept

**Prototype to answer a question.** A prototype is not a pretty draft of the final version: it is a **cheap experiment** to test a hypothesis before investing weeks of engineering. Too much fidelity early causes two failures:

- **Sunk cost:** the team defends a flawed design because it took days to polish.
- **Misdirected feedback:** users and stakeholders comment on colors and borders when the order of steps does not even work.

Too little fidelity fails too: a paper sketch will never reveal whether contrast fails on a phone or a filter is clumsy with real latency.

**Uncertainty versus fidelity matrix.** First identify the riskiest uncertainty; then choose the minimum level that gives reliable evidence:

| Main uncertainty | Artifact | What it validates well | What it does not validate |
|---|---|---|---|
| Flow and mental model | Paper or whiteboard sketch (15–45 min) | Step order, redundant steps, expectations | Legibility, aesthetics, touch ergonomics |
| Comprehension and hierarchy | Low- or mid-fidelity wireframe (2–6 h) | Labels, grouping, density | Visual trust, contrast, micro-states |
| Aesthetics, accessibility and guided tasks | Clickable prototype in a design tool (0.5–2 days) | Contrast, touch target size, linear flows | Free text, real search, latency |
| Complex interaction and real data | Code prototype (0.5–3 days) | Keyboard, drag and drop, combined filters, real response | Exploring five different concepts in an hour |

**Two fidelity axes.** Many teams confuse them:

- **Visual fidelity:** how close it looks to the final finish.
- **Functional and data fidelity:** how much it behaves like the real product, with real data.

A prototype with final typography and perfect shadows has high visual fidelity, but low functional fidelity if it only lets you tap one button with made-up data. An unstyled screen in code, connected to 3,000 real products, has low visual fidelity and high functional fidelity. Each axis is chosen separately, according to the question.

**Real content from the start.** Placeholder text and ideal data hide problems. Even at low fidelity, use long names, prices with decimals, out-of-stock items and error messages. Visual finish goes up only once the structure has survived the first tests.

**Every prototype is disposable.** Including code prototypes. They are written to learn, not for production: they lack the security, tests and architecture required.

**The minimum viable fidelity rule.** Before opening any tool, write in one line which risk you want to eliminate and which result would make you discard the proposal.

## Worked example

Inés separates the redesign's uncertainties.

1. **Flow.** Is the slot chosen before or after filling the cart? Inés sketches two versions on paper and tests them in one afternoon with five customers. Four prefer to see slots first: they worry about filling the cart and not getting delivery tomorrow. Cost: two hours.
2. **Comprehension.** Do they understand the substitution options ("substitute with similar," "do not substitute," "call me")? A wireframe with real text shows that "similar" creates distrust: the team tests "substitute with the same product from another brand" and comprehension rises from 3 to 5 out of 5 participants.
3. **Trust and accessibility.** For the final summary, with prices and slots, a clickable prototype is built in the brand's style. Contrast of struck-through prices and button size on a 360 px phone are checked.
4. **Complex interaction.** The slot picker depends on real-time availability and updates when the address changes. A code prototype with a real day's data shows that, with 300 ms of latency, customers tap twice. A loading state is added and double submission is blocked.

In one week, the team answers four different questions with four different artifacts, and nothing is polished in high fidelity before the flow works.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| High fidelity from day one | Sunk cost and feedback on details | Start with the flow risk |
| Paper to validate visual trust | False negatives | Raise visual fidelity when it matters |
| Placeholder text and ideal data | Problems show up in production | Realistic content from the start |
| Simulating complex interactions with static screens | Reveals neither latency nor combinations | Code prototype |
| Confusing visual and functional fidelity | The wrong axis gets tested | Choose each axis per question |
| Shipping the prototype to production | Debt and failures | Treat it as disposable |

## Professional judgment

Designers who prototype with judgment start from the question, not the tool. They identify the riskiest uncertainty, choose the cheapest artifact that answers it with real behavior, and separate visual from functional fidelity. They use realistic content from the start, raise the finish only once the structure works and throw the prototype away once it has done its job.

## Checklist

- [ ] The question the prototype answers is written down.
- [ ] The result that would discard the proposal is written down.
- [ ] The main uncertainty is identified.
- [ ] Visual and functional fidelity are chosen separately.
- [ ] Realistic text and data are used.
- [ ] The flow is validated before the finish.
- [ ] Complex interactions are tested in code.
- [ ] The prototype does not go to production.

:::callout[Key idea]{type="key"}
Choose the minimum fidelity that answers your question with real behavior: paper for flow, wireframes for comprehension, clickable prototypes for visual trust and code for complex interaction.
:::
