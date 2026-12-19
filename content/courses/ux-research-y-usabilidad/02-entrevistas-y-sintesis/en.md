---
title: In-depth interviews and actionable synthesis
slug: interviews-and-synthesis
objective: Run exploratory interviews anchored in past events and synthesize verifiable insights instead of opinions.
minutes: 45
---

## Anchor the conversation in past events

In an exploratory interview, a concrete recent memory is worth far more than speculation about the future. Whenever you ask "what would you like?" or "would you use this feature?", participants improvise polite answers that rarely match what they actually do under real constraints.

The most reliable technique is the **critical incident walkthrough**: ask the person to reconstruct, step by step, the **last time** they performed the task or ran into the problem, ideally looking at real artifacts (a spreadsheet, an email thread, sticky notes, or their shared screen).

- ✗ **Leading and hypothetical prompt:** "Would automatic alerts when a vendor delays signing make your job easier?"
- ✓ **Fact-anchored prompt:** "Walk me through the last time a vendor approval stalled. How did you notice, and what did you do that day?"

## Neutral moderation: listening, pauses, and probes

An interview guide is not a rigid survey; it is a topic map structured across four blocks in a 45-minute session: framing and consent (5 min), context and recent walkthrough (25 min), probing friction and real artifacts (10 min), and open wrap-up (5 min).

Four habits separate disciplined interviewing from biased conversation:

- **Avoid leading or double-barreled questions:** ask one open question at a time and mirror the participant's own vocabulary.
- **Hold a 3-to-5-second pause:** waiting quietly after a short answer almost always prompts the participant to share the crucial nuance beyond their first polite reply.
- **Unpack vague adjectives:** when someone says "it feels slow" or "confusing", follow up neutrally: "What happened in that specific step that made you pause?"
- **Never pitch or defend your product:** the moment you explain that your software already fixes their issue, discovery stops.

## From raw quotes to actionable insights

Recording six interviews creates little value if the deliverable is a pile of opinions or a feature wishlist. When running **affinity mapping**, cluster notes by **behavior and friction**—never by question number—and keep three levels strictly separate:

| Note level | Concrete example | How to use it |
|---|---|---|
| **Observation / quote** | "Every Friday I copy statuses into Excel because finance cannot see whether legal reviewed the contract" | Primary evidence; preserve participant traceability |
| **Feature request** | "Just add a button to export everything to CSV every morning" | Treat as a symptom; uncover the underlying goal |
| **Actionable insight** | 5 of 6 ops leads maintain shadow spreadsheets because cross-team approvals lack shared status visibility, adding 4-day delays | Verifiable basis to prioritize and design solutions |

A real insight combines a **pattern across multiple participants**, a **root cause**, and a **concrete impact** on the workflow.

:::callout[Separate the underlying problem from the requested feature]{type="tip"}
When a participant asks for a specific feature ("give us a CSV export"), never log it as a specification. Ask: "If you had that file right now, what would you do with it step by step and who would receive it?" That follow-up exposes the true job the product must solve.
:::
