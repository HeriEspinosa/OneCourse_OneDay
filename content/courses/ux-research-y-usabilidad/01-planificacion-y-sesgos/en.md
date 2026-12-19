---
title: UX Research planning and bias control
slug: research-planning-and-biases
objective: Plan a UX research study by selecting the right method, falsifiable questions, and bias controls.
minutes: 45
---

## Generative versus evaluative research

Running research without knowing which product decision depends on the answer produces reports nobody uses. Before recruiting participants, clarify which phase your team is actually in:

- **Generative (foundational) research:** used when you still need to understand what problem is worth solving and how people work today. It relies on in-depth interviews, contextual observation, and diary studies to uncover real friction and unmet needs before drawing interfaces.
- **Evaluative research:** used once you have a concept, a navigation tree, an interactive Figma prototype, or a live flow. Its goal is to verify whether users complete critical tasks without errors or confusion through usability testing, tree testing, or quantitative experiments.

Mixing both goals in one session rarely works: showing your prototype early in an exploratory interview anchors the participant and erases how they actually operate today.

## The attitudinal versus behavioral landscape

Christian Rohrer's framework (Nielsen Norman Group) organizes UX research along two dimensions: **attitudinal versus behavioral** (what people say versus what they do) and **qualitative versus quantitative** (why it happens versus how often).

| Primary axis | Qualitative (why / how to fix) | Quantitative (how many / how much) |
|---|---|---|
| **Attitudinal** (what people say) | In-depth interviews, focus groups, diary studies | Structured surveys, NPS, large-scale card sorting |
| **Behavioral** (what people do) | Moderated usability tests, field observation | Funnel analytics, A/B tests, tree testing, usability benchmarks |

The operational rule is clear: people are poor at predicting their future behavior and routinely rationalize past choices. Use attitudinal methods to capture context, motivation, and vocabulary, but always validate usability with **behavioral evidence**.

## Falsifiable questions and behavioral recruiting

A **research question** defines what the team needs to learn to make a decision; it is not the literal prompt you read aloud to participants. Make every question specific and **falsifiable** (capable of disproving the team's assumption):

- ✗ **Vague or leading question:** "Would customers like an intelligent expense dashboard?"
- ✓ **Falsifiable question:** "How do finance teams currently catch duplicate charges before monthly close, and which step causes the most errors?"

To recruit the right sample, write a **screener** (a short pre-selection survey) anchored in recent behavior and real context ("How many invoices did you approve in the last 30 days?"), never yes/no questions that reveal the desired answer or demographics alone.

## Biases that invalidate a study

Three recurring biases quietly break studies regardless of team seniority:

| Bias | How it shows up | Practical control |
|---|---|---|
| **Confirmation** | Cherry-picking quotes that support the team's favorite idea | Write hypotheses and disconfirming criteria before recruiting; log counter-evidence |
| **Courtesy** | Participants praise a prototype to avoid offending its designer | Separate author from moderator, compare two options, and observe tasks instead of opinions |
| **Sampling** | Recruiting coworkers, social-media volunteers, or only power users | Enforce behavioral quotas in the screener and exclude employees or personal contacts |

:::callout[A solid research plan fits on one page]{type="key"}
Before booking a single session, align product and engineering on four items: the decision this study will inform, two to four falsifiable research questions, the behavioral screener criteria, and the chosen method. If no decision would change regardless of the evidence, skip the study.
:::
