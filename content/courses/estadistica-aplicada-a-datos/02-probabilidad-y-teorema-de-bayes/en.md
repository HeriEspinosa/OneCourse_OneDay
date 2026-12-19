---
title: Conditional probability and Bayes' theorem
slug: probability-and-bayes-theorem
objective: Calculate posterior probabilities using Bayes' theorem and avoid the base-rate fallacy in alerts and diagnostics.
minutes: 45
---

## Conditional probability: direction matters

Conditional probability `P(A | B)` answers how likely `A` is **given that `B` occurred**. Swapping `P(A | B)` for `P(B | A)` is the **inversion fallacy** (or prosecutor's fallacy), a recurring source of costly mistakes in diagnostics and ML evaluation.

In a fraud engine, `P(alert | fraud) = 90%` measures **sensitivity** (recall): out of 100 real frauds, the detector catches 90. Yet once an alert lands in an analyst's queue, the operational question is the reverse: `P(fraud | alert)`—**precision** (positive predictive value). Those two numbers can differ by an order of magnitude.

## The base-rate fallacy

Ignoring how common or rare an event is beforehand (the **base rate** or *prior*) causes teams to overestimate true positives. Take a payment gateway processing 10,000 transactions where **0.5% are fraudulent** (50 frauds, 9,950 legitimate). Suppose the detector has **90% sensitivity** and **98% specificity** (a 2% false positive rate on legitimate payments):

| True class | Cases | Alert fired | No alert |
|---|---|---|---|
| **Fraud (0.5%)** | 50 | **45** (true positives) | 5 (false negatives) |
| **Legitimate (99.5%)** | 9,950 | **199** (false positives) | 9,751 (true negatives) |
| **Total** | 10,000 | **244 alerts** | 9,756 |

Out of 244 alerts, only `45 / 244 = 18.4%` are genuine fraud. More than **four out of five alerts are false alarms**, despite 90% sensitivity and 98% specificity.

## Bayes' theorem step by step

Bayes' theorem expresses that exact ratio in probability notation:

```text
P(A | B) = [ P(B | A) · P(A) ] / [ P(B | A) · P(A) + P(B | ¬A) · P(¬A) ]
```

| Term | Name | Practical meaning |
|---|---|---|
| `P(A)` | **Prior** (base rate) | Prevalence of the event before observing evidence |
| `P(B \| A)` | **Sensitivity** (recall) | True positive rate when the event is present |
| `P(B \| ¬A)` | **False positive rate** | `1 − specificity`; alarm rate on negative cases |
| `P(A \| B)` | **Posterior** (precision) | Updated probability that the event is real given the signal |

Bayesian updating is also **sequential**: today's posterior (`18.4%`) becomes the new prior when a second independent signal arrives (such as an unrecognized device or a failed secondary check).

## Antipatterns in alerting and diagnostics

- **✗ Judging imbalanced classifiers by overall accuracy.** At 0.5% fraud, a trivial model that always predicts "legitimate" reaches 99.5% accuracy while catching zero fraud.
- **✓ Pair sensitivity with false positive rate and base rate**, or translate directly into expected precision (`TP / (TP + FP)`).
- **✗ Chaining Bayesian updates assuming independence blindly.** If two alerts rely on the same underlying IP or score, the posterior becomes artificially inflated.
- **✓ Check conditional independence** or calibrate joint likelihoods empirically on historical data.

:::callout[Mental shortcut: natural frequencies]{type="tip"}
Whenever Bayes feels slippery, instantiate a concrete cohort of 10,000 cases, split it by the base rate and apply sensitivity and false positive rate to each group. Computing `TP / (TP + FP)` eliminates algebra slips and makes the base-rate effect immediately visible.
:::
