---
title: Measuring and scoring OKR progress
slug: measuring-and-scoring-okrs
objective: Calculate Key Result progress from baseline to target and detect at-risk OKRs using counter-metrics and confidence levels.
minutes: 50
---

## The real-world situation

Inés is an operations analyst at Pedidora, an ordering platform for restaurants. Each team scores its OKRs its own way: one divides the current value by the target, another marks "70%" by eye and a third gives 1.0 because "the project shipped." A KR to cut response time from 12 to 4 hours shows 33% progress when it has already improved a lot, because someone calculated 4 ÷ 12. And nobody noticed that, while the orders KR grew, cost per order exceeded the agreed limit. Leadership no longer trusts the numbers.

## The concept

**Progress is measured from the baseline.** The standard formula is:

> progress = (current value − baseline) ÷ (target − baseline)

It works for metrics that should go up and for those that should go down. For a KR from 12 to 4 hours with a current value of 6: (6 − 12) ÷ (4 − 12) = 0.75. Dividing the current value by the target gives absurd results, especially for metrics that go down.

**Score limits.** Progress is usually clamped between 0 and 1: if the metric gets worse, progress is 0; if the target is exceeded, 1. Some teams record the unclamped value separately to see by how much the target was beaten.

**The Objective score** is usually the average of its KRs. It is interpreted by type:

- **Committed:** 1.0 is expected. Anything lower is a miss that needs explaining.
- **Aspirational:** 0.6 to 0.7 is a good result; a constant 1.0 suggests unambitious targets.

**Binary KRs.** A yes-or-no KR (for example, obtaining a certification) can only score 0 or 1. Use them sparingly: they say nothing about progress.

**Counter-metrics.** Each counter-metric has a limit and a direction: "must not exceed" (cost per order ≤ €3.20) or "must not fall below" (satisfaction ≥ 4.5). If one is breached, the Objective is flagged even if its score is high: progress may have come at the expense of something else.

**Leading and lagging indicators.** Retention or revenue (**lagging**) change late. Pairing them with **leading** indicators, such as first-week activation, lets the team react within the quarter.

**Confidence.** Besides progress, each week the owner states the likelihood of reaching the target (for example, from 1 to 10). Low confidence in week 4 is more useful than low progress in week 12.

**Data quality.** Every KR needs a single source, a written definition and an owner. If the definition changes mid-quarter, it is documented and the baseline recalculated.

## Worked example

Inés defines a single scoring method and applies it to an aspirational Objective of the Growth team, "new restaurants sell from their first week":

| KR | Baseline | Target | Current | Progress |
|---|---|---|---|---|
| Restaurants active in week 1 | 40% | 60% | 52% | (52 − 40) ÷ (60 − 40) = 0.60 |
| Onboarding response time | 12 h | 4 h | 6 h | (6 − 12) ÷ (4 − 12) = 0.75 |
| Onboarding satisfaction (NPS) | 30 | 45 | 27 | Worse: 0 |

Objective score: (0.60 + 0.75 + 0) ÷ 3 = **0.45**. The counter-metric "cost per order ≤ €3.20" stands at €3.50: breached.

Inés presents it like this: "The Objective is at 0.45, below the 0.6 expected for an aspirational one. The activation gain came from discounts that push cost per order above the limit, and satisfaction has dropped. We propose replacing the discounts with onboarding support." Once the calculation is automated, every team uses the same formula and counter-metrics are reviewed weekly.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Dividing the current value by the target | Ignores the baseline and fails for metrics that go down | (current − baseline) ÷ (target − baseline) |
| Scoring by eye | Figures are not comparable | A shared, automated formula |
| Scoring 1.0 for shipping the project | Confuses task with impact | Score the outcome metric |
| Ignoring counter-metrics | Progress hides damage | Flag the Objective when one is breached |
| Only lagging indicators | Reaction comes too late | Add leading indicators |
| Changing the definition silently | Progress is no longer comparable | Document it and recalculate the baseline |

## Professional judgment

People who measure OKRs with judgment use a single baseline-based formula across the organization and automate it to avoid errors. They interpret the score by Objective type and do not celebrate a constant 1.0 on ambitious bets. They review counter-metrics as closely as progress. They combine leading and lagging indicators and ask for a confidence level every week. They protect data quality with written definitions and owners. And they present figures in context: what happened, why and what they propose to change.

## Checklist

- [ ] Progress is calculated from the baseline.
- [ ] The formula works for metrics that go up and down.
- [ ] Progress is clamped between 0 and 1.
- [ ] The Objective score is interpreted by type.
- [ ] Counter-metrics have a limit and a direction.
- [ ] A breached counter-metric flags the Objective.
- [ ] Leading indicators sit alongside lagging ones.
- [ ] Each KR has a source, a definition and an owner.

:::callout[Key idea]{type="key"}
Key Result progress is measured from baseline to target, with one formula for everyone. A high score with a breached counter-metric is not a success.
:::
