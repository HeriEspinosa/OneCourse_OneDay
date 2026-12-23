---
title: Causality, Simpson's paradox and bias
slug: causality-simpsons-paradox-and-bias
objective: Diagnose Simpson's paradox, confounding variables and selection bias when auditing business reports before making decisions.
minutes: 50
---

## The real-world situation

The sales leadership of a software company presents the quarterly report with two urgent proposals. The first: retire the new consultative script B, because it closes 20% of opportunities versus 32% for the classic script A. The second: cut the customer onboarding budget, because the survey shows 94% satisfaction and workshop attendees retain 34 points better, "so it already works on its own." Both proposals look obvious with the numbers in hand. Both are mistakes: the first because of Simpson's paradox, the second because of survivorship and self-selection bias.

## The concept

**Correlation is not causation.** In observational data, two variables can move together without one causing the other. The usual explanation is a **confounding variable** (`Z`): a prior factor that influences both the exposure (`X`) and the outcome (`Y`). A software example: accounts that open support tickets cancel less than those that never contact support. Should you introduce bugs to improve retention? No: the customer's **real activity** causes both heavy use, where questions arise, and renewal. To isolate a causal effect, you need to **randomize** (a controlled experiment) or control for pre-treatment variables.

**Simpson's paradox.** A trend present in **every subgroup** reverses when the data is added up. It happens when a confounder unevenly distributes groups with different base rates.

**Selection bias.** Many reports fail before calculating anything because the data **arrives already filtered**:

| Bias | What disappears or gets distorted | Example |
|---|---|---|
| **Survivorship** | Those who left are missing from the sample | Surveying only customers still active after six months |
| **Self-selection** | The most motivated choose the treatment | Comparing voluntary workshop attendees with non-attendees |
| **Censoring or window** | Recent cohorts have not had time to complete the event | Calculating 90-day value mixing customers acquired 15 days ago |

As Abraham Wald showed when studying the hits on bombers that **did** return to base, the decisive data is often in the rows that never reached your table.

**Confounder, mediator and collider.** Stratifying by a pre-treatment **confounder** removes bias. Adjusting for a **mediator** (a variable the effect passes through) or a **collider** (a variable caused by both the exposure and the outcome) creates new bias. That is why you should draw the causal arrows before segmenting.

## Worked example

Each script was tested on 1,200 opportunities:

| Segment | New script (B) | Classic script (A) | Winner |
|---|---|---|---|
| **SMB** (easier close) | 80 / 200 = **40%** | 360 / 1,000 = **36%** | B (+4 points) |
| **Enterprise** (complex close) | 160 / 1,000 = **16%** | 24 / 200 = **12%** | B (+4 points) |
| **Total** | 240 / 1,200 = **20%** | 384 / 1,200 = **32%** | **A (+12 points)** |

Script B wins in **both** segments but loses in the total because 83% of its opportunities were enterprise deals, with long cycles and lower close rates, while A received 83% SMBs. The right decision is to keep B and, from now on, **assign scripts at random** within each segment.

On onboarding: the 94% satisfaction comes only from customers still active after six months, and workshop attendees are volunteers, probably more committed from the start. Neither figure proves that onboarding works or that it can be cut. The proposal is an experiment: invite a random half of new customers to the workshop and compare 90-day retention.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Deciding on a single aggregate metric | The best option is killed by a mix effect | Break down by pre-treatment confounders |
| Believing a huge sample fixes bias | It only makes a biased result more precise | First check who is missing from the data |
| Segmenting by every available column | Adjusting for mediators or colliders | Draw the causal graph before segmenting |
| Comparing volunteers with non-volunteers | Prior motivation is credited to the treatment | Random assignment |
| Measuring recent cohorts with the same window | Artificially low results | Compare cohorts of the same age |

## Professional judgment

Faced with a report with an "obvious" conclusion, a professional asks three questions before looking at the numbers: **who is missing** from the data, **how each group was assigned** and **what other variable** could explain both the cause and the effect. They prefer a small, well-designed experiment to a huge correlation. When they cannot experiment, they compare groups that are similar on pre-treatment variables and state the conclusion with appropriate caution: "associated with," not "causes." And they explain Simpson's paradox with a table by segment, which convinces a committee better than any formula.

## Checklist

- [ ] I checked who is missing from the data: churned customers, recent cohorts, filters.
- [ ] I reviewed how each group was assigned and whether there was self-selection.
- [ ] I broke results down by pre-treatment confounders.
- [ ] I avoided adjusting for mediators or colliders.
- [ ] I proposed a randomized experiment when possible.
- [ ] I reported associations as associations, not as causes.

:::callout[Key idea]{type="key"}
Before trusting an aggregate metric, ask who is missing, how the groups were formed and which confounder is at work: good causal diagnosis keeps you from killing the best strategy because of a mix effect.
:::
