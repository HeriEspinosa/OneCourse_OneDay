---
title: Structured design critiques and edge-case specifications
slug: design-critiques-and-edge-cases
objective: Run goal-driven design critiques backed by evidence and specify edge cases for long text, errors, permissions, and slow loads.
minutes: 45
---

## Design critique versus personal taste review

A design critique is neither a preference poll nor an open brainstorming session: it is a structured inspection to verify whether a proposal solves a defined user and business goal within real constraints. Without clear rules, the loudest opinion wins and the interface degrades into contradictory patches.

An effective 30-minute critique separates three explicit roles:

- **Presenter:** frames the user problem, target segment, key metric or constraint, fidelity stage, and exact feedback questions within the first two minutes.
- **Reviewers:** ask clarifying questions first, then raise risks grounded in user goals, heuristics, accessibility, or behavioral data—not personal taste or live redesigns.
- **Facilitator:** protects the clock, parks out-of-scope ideas, and redirects prescriptive suggestions back to the underlying problem.

## How to give actionable critique

Diagnosing the problem before prescribing a fix prevents defensive reactions and keeps ownership clear:

- ✗ **Prescriptive opinion:** "I do not like that green button; I would replace it with a top-right dropdown menu."
- ✓ **Goal- and evidence-based critique:** "The goal is helping users confirm a refund without mistakes, yet the destructive action shares visual weight with the primary CTA; how do we prevent accidental taps on 360 px screens?"

Match critique depth to the stage as well: in wireframes, question flow, hierarchy, and comprehension; before handoff, inspect WCAG 2.2 AA contrast, visible keyboard focus order (2.4.11), semantic token roles (W3C DTCG), and edge-case coverage.

## Mandatory edge cases before engineering handoff

Designing only the happy path forces engineers to invent UX decisions mid-sprint, creating rework and inconsistent product behavior. Every dev-ready specification must explicitly cover five dimensions:

| Dimension | What breaks in production | What to specify explicitly |
|---|---|---|
| **Long copy and i18n** | 60+ character names or German/Spanish translations (~30% longer) overflow buttons and tables | Truncation rule (`ellipsis` + accessible tooltip), allowed line wrapping, and character limits |
| **Data states** | Blank first-use screens, zero-match searches, or 10,000-row lists | Actionable empty states (first run vs zero results), single-item state, and pagination or virtualization |
| **Errors and recovery** | Generic alerts ("Error 500") that wipe out typed form input | Inline validation stating cause and fix, network/timeout and concurrency (409) recovery preserving user input |
| **Permissions and roles** | Broken actions for read-only users, expired sessions losing progress, or plan quotas | When to hide versus disable with an explanation, re-auth returning to the exact step, and quota messaging |
| **Slow loading and latency** | Layout jumps (CLS > 0.1) and duplicate charges from repeated clicks | Dimension-matched skeletons, disabled submit button with progress state (visual idempotency), and partial fallback |

:::callout[Pre-handoff gate before marking "Ready for Dev"]{type="warning"}
Keep edge-case annotations, copy tables, and acceptance criteria on the exact canvas engineers inspect (such as Figma Dev Mode), never buried in chat threads. Before starting implementation, run a 10-minute walkthrough with an engineer and PM covering all five dimensions above plus keyboard focus order.
:::
