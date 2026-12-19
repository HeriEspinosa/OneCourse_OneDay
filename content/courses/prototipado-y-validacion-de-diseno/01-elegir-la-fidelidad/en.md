---
title: Choosing prototype fidelity based on uncertainty
slug: choosing-prototype-fidelity
objective: Choose the right prototype fidelity to resolve flow, comprehension, visual, or complex interaction uncertainty.
minutes: 45
---

## Prototype to answer a question, not to decorate

A prototype is not a polished preview of the final product: it is an **inexpensive experiment** built to test a specific hypothesis before spending weeks of engineering effort. Picking overly high fidelity too early creates two expensive traps: **sunk-cost bias** (teams defend a broken concept because they spent days polishing Figma components) and **feedback drift** (users and stakeholders debate button colors or corner radii when the step sequence itself does not make sense).

Conversely, testing visual trust or intricate interactions at too low a fidelity produces false negatives: a paper sketch will never reveal whether text contrast breaks on mobile or whether a keyboard-driven filter feels sluggish under real latency.

## Uncertainty versus fidelity matrix

Start by naming the riskiest assumption behind the change, then pick the lowest fidelity capable of producing reliable behavioral evidence:

| Primary uncertainty | Recommended artifact | What it validates well | What it fails to validate |
|---|---|---|---|
| **Flow and mental model** (step order, branching) | Paper or whiteboard sketch (15–45 min) | Step sequence, redundant screens, and early expectations | Real legibility, brand polish, or touch ergonomics |
| **Comprehension and hierarchy** (labels, layout, priority) | Low/mid-fidelity wireframe (2–6 h) | Copy clarity, information grouping, and content density | Visual trust, color contrast, or micro-states |
| **Visual polish, accessibility, and guided tasks** | Interactive Figma prototype (0.5–2 days) | WCAG 2.2 AA contrast, ≥ 24×24 CSS px touch targets, linear tasks | Freeform typing, live search queries, or network latency |
| **Complex interaction and live data** | Coded prototype (HTML/JS or sandbox, 0.5–3 days) | Keyboard shortcuts, drag-and-drop, combined filters, real APIs | Exploring five divergent directions in one hour |

## Visual fidelity versus functional and data fidelity

Teams routinely conflate these independent axes. A Figma prototype with final typography and crisp shadows has **high visual fidelity** yet **low functional fidelity** when every click follows a single hardcoded path over fake data. Meanwhile, an unstyled HTML and JavaScript prototype wired to 3,000 real catalog records has low visual fidelity and maximum functional fidelity.

- ✗ **Antipattern:** Filling wireframes with *Lorem ipsum* and ideal data ("Jane Doe", "$10"), only to discover in production that legal labels wrap awkwardly and users misunderstand domain terms.
- ✓ **Senior practice:** Use realistic copy and edge-case data from low fidelity onward—long names, multi-currency totals, real error strings—and raise visual polish only after structure and comprehension survive testing.
- ✗ **Antipattern:** Manually wiring 45 static Figma frames to imitate typeahead search combined with three live filter facets.
- ✓ **Senior practice:** Build a throwaway coded prototype backed by real or synthetic records to observe perceived latency, keyboard focus, and unexpected queries before committing engineering architecture.

:::callout[The minimum viable fidelity rule]{type="key"}
Before opening Figma or a code editor, write down in one sentence the risk you need to resolve today and the evidence that would make you discard the approach. Pick the cheapest artifact that yields real behavioral signal, and treat every prototype—including coded ones—as disposable: never ship throwaway prototype code straight to production.
:::
