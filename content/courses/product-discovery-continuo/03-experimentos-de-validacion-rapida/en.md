---
title: Rapid validation experiments before writing code
slug: rapid-validation-experiments
objective: Choose and design rapid validation experiments with pre-set success thresholds to test critical assumptions before writing code.
minutes: 50
---

## The real-world situation

Facturia's trio already knows which assumption to test first: "At least 6 in 10 users who receive a warning open it and fix the data before sending." The engineer proposes building a minimal version of the automatic check in three weeks "to get real data." The designer prefers a survey: "Would it help if we warned you about errors before sending?" Marta, the product manager, senses that neither option is right. Marta wants a test that gives solid evidence in days, not weeks.

## The concept

**Maximum signal with minimum code.** A discovery experiment does not build scalable software: it reduces uncertainty about a leap of faith in days. The criterion is to choose the cheapest test that measures **real behavior** (clicks, real data entered, commitments, usage) rather than opinions about the future ("Would you use this?"). What people say they will do is a poor predictor of what they do.

**Catalog of tests.**

| Experiment | How it works | What it validates best | When to avoid it |
|---|---|---|---|
| Past-behavior interview | Explore recent episodes and current alternatives | That the problem exists and its context | To estimate whether they will pay in the future |
| Fake door | A button or page announces something that does not yet exist and honestly explains it is being evaluated | Real intent to use, with existing traffic | In critical flows such as payments or legal notices |
| Concierge | The team delivers the outcome by hand, transparently, to a few customers | Value of the outcome and hidden rules | If real-time interaction is the core of the value |
| Wizard of Oz | An interface that looks automatic but has people behind it | Desirability and usability before automating | If credible response times or privacy cannot be met |
| Interactive prototype | Clickable flows tested with realistic tasks | Usability and comprehension | As a substitute for demand tests |
| Technical spike | Throwaway code for one or two days | Feasibility and costs | If there is no desirability evidence yet |

**A protocol against self-deception.** Without prior rules, any result can be rationalized. Before starting, the trio writes down five elements:

1. **A falsifiable assumption,** taken from the assumption map.
2. **An observable behavioral metric.**
3. **A decision threshold:** which value confirms the assumption and which forces a discard or change. Between them lies an inconclusive zone.
4. **Window and sample:** a fixed duration and a minimum number of observations.
5. **An ethical safeguard:** consent when real data is used, and transparent communication.

**Escalate evidence.** Tests are chained from cheaper to more expensive: first a 48-hour test (fake door, concierge or Wizard of Oz) and, only if it passes the threshold, a more costly prototype or spike. Each step buys the right to invest in the next.

**Ethics.** A badly run fake door erodes trust. Limit it to a small share of traffic, do not interrupt mandatory tasks, never charge for something that does not exist, explain honestly that the feature is being evaluated and switch it off once the sample is reached.

## Worked example

Marta rejects both proposals: the survey measures opinions and the minimal version takes weeks. The trio designs a **Wizard of Oz**.

1. **Assumption.** At least 6 in 10 users who receive a warning open it and fix the data before sending.
2. **Test.** For two weeks, in new accounts that opt in, a support person reviews every first-invoice draft. If an error is found, an in-app warning is sent with the same design the automatic version would have.
3. **Pre-set thresholds.** The assumption is confirmed at 60 % or more and discarded below 30 %. Between those values, the result is inconclusive and the test is redesigned. At least 25 users with a warning are needed.
4. **Result.** Of 40 accounts, 31 receive at least one warning and 21 fix the data before sending: 68 %. It passes the threshold.
5. **Unexpected learning.** 70 % of the errors are the same type: VAT on services to customers in other countries. This changes the scope: the first version only needs to cover that case.
6. **Next step.** A prototype to check that users understand how to fix that VAT, and a two-day spike on the tax rules.

In two weeks, the trio has evidence of real behavior and a scope five times smaller than planned.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Intent surveys | They measure opinions, not behavior | Observe what people do |
| Building "to get data" | Weeks before learning | The cheapest test that measures behavior |
| Moving the goalposts | A poor result gets rationalized | Thresholds written before starting |
| Endless tests | No decision is ever reached | A fixed window and sample |
| A spike before knowing whether they want it | The wrong risk is resolved | Leap of faith first |
| Fake doors without limits | Trust is lost | Little traffic, transparency and a clear end |

## Professional judgment

A good trio chooses the test based on the assumption it wants to refute and on cost, not on habit. It measures behavior, not opinions. It writes thresholds before seeing the data and respects them, even when the result is disappointing. It escalates investment only when evidence justifies it, protects users' trust and pays attention to what it learns without looking for it.

## Checklist

- [ ] The experiment tests a specific assumption from the map.
- [ ] It measures real behavior.
- [ ] It is the cheapest test able to answer.
- [ ] Success and discard thresholds are written beforehand.
- [ ] There is a window and a minimum sample.
- [ ] There is consent and transparency.
- [ ] Investment is escalated only if the threshold is passed.
- [ ] Unexpected learnings are recorded.

:::callout[Key idea]{type="key"}
Choose the cheapest test that measures real behavior, write thresholds before starting and escalate investment only when the evidence justifies it.
:::
