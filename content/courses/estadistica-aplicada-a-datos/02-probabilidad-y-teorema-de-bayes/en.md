---
title: Conditional probability and Bayes' theorem
slug: probability-and-bayes-theorem
objective: Calculate posterior probabilities using Bayes' theorem and avoid the base-rate fallacy in alerts and diagnostics.
minutes: 50
---

## The real-world situation

A fintech buys a fraud detector that, according to the vendor, "catches 90% of fraud and is wrong on only 2% of legitimate payments." The head of risk switches it on with one rule: every alert blocks the payment. In the first week, the support team gets hundreds of calls from legitimate customers with blocked cards, and social media fills with complaints. On review, they discover that **more than four out of five alerts were false**. The detector worked exactly as the vendor promised; the mistake was ignoring how rare fraud is.

## The concept

**Conditional probability: order matters.** `P(A | B)` answers how likely `A` is **given that `B` happened**. Confusing `P(A | B)` with `P(B | A)` is the **inversion fallacy** (or prosecutor's fallacy), and it causes serious mistakes when evaluating models and diagnostic tests.

In a fraud system, `P(alert | fraud) = 90%` is the **sensitivity** (*recall*): out of every 100 real frauds, the system catches 90. But when an alert fires, the useful question is the reverse: `P(fraud | alert)`, the **precision** or positive predictive value. The two numbers can differ by an order of magnitude.

**The base-rate fallacy.** Ignoring how often the phenomenon occurs in the first place (the **base rate** or *prior*) leads to overestimating true positives when the event is rare. Bayes' theorem formalizes the correct calculation:

```text
P(A | B) = P(B | A) · P(A) / [ P(B | A) · P(A) + P(B | ¬A) · P(¬A) ]
```

| Term | Name | Practical meaning |
|---|---|---|
| `P(A)` | **Prior** (base rate) | How often the event occurs before seeing the signal |
| `P(B \| A)` | **Sensitivity** | Share of real events that trigger the signal |
| `P(B \| ¬A)` | **False positive rate** | `1 − specificity`: alarms on negative cases |
| `P(A \| B)` | **Posterior** (precision) | Probability the event is real given the signal |

**Natural frequencies.** Instead of manipulating formulas, fix a concrete cohort, for example 10,000 cases, split it by the base rate and apply sensitivity and false positives to each group. Counting `TP / (TP + FP)` avoids algebra mistakes and makes the weight of the base rate visible.

**Bayes is sequential.** The posterior after a first signal becomes the new *prior* if a second **independent** signal arrives, such as an unknown device or a failed biometric check.

## Worked example

The fintech processes 10,000 payments, of which **0.5% are fraud**. The detector has **90% sensitivity** and **98% specificity** (2% false positives):

| Real group | Cases | Trigger an alert | No alert |
|---|---|---|---|
| **Fraud (0.5%)** | 50 | **45** (true positives) | 5 (false negatives) |
| **Legitimate (99.5%)** | 9,950 | **199** (false positives) | 9,751 (true negatives) |
| **Total** | 10,000 | **244 alerts** | 9,756 |

Of the 244 alerts, only `45 / 244 = 18.4%` are fraud. The formula gives the same result: `0.9 × 0.005 / (0.9 × 0.005 + 0.02 × 0.995) = 0.0045 / 0.0244 ≈ 0.184`.

The risk team changes the rule: a single alert no longer blocks; it requests an extra check. If a second independent signal arrives with 80% sensitivity and 5% false positives, the *prior* becomes 18.4%, and the posterior rises to `0.8 × 0.184 / (0.8 × 0.184 + 0.05 × 0.816) ≈ 78%`. Only then is the payment blocked.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Confusing `P(signal \| event)` with `P(event \| signal)` | Overconfidence in alerts | Calculate precision with Bayes |
| Ignoring the base rate for rare events | Most alerts are false | Natural frequencies over a concrete cohort |
| Evaluating imbalanced classifiers by accuracy | A model that never alerts scores 99.5% | Sensitivity, false positives and precision |
| Chaining signals without checking independence | An artificially inflated posterior | Check independence or calibrate on historical data |
| Using a base rate from another context | Real precision very different from expected | Measure prevalence in your own population |

## Professional judgment

A professional never accepts a detector's sensitivity as the answer to "how much should I trust an alert?" They always ask for **three numbers**: the base rate in their population, the sensitivity and the false positive rate. With them, they calculate the expected precision and alert volume, and design the process accordingly: human review, an extra check or automatic blocking. They also remember that base rates change: a detector with good precision during a mass fraud campaign may produce almost nothing but false alarms once fraud returns to normal levels. That is why real precision should be reviewed every month against confirmed cases, not only at the initial evaluation.

## Checklist

- [ ] I identified which conditional probability answers the business question.
- [ ] I obtained the base rate for my own population.
- [ ] I calculated expected precision with Bayes or natural frequencies.
- [ ] I estimated how many false alerts the system will generate.
- [ ] I checked independence before chaining signals.
- [ ] I planned to review real precision against confirmed cases.

:::callout[Key idea]{type="key"}
A reliable signal about a rare event still produces many false alarms: before acting on an alert, combine sensitivity, false positives and the base rate with Bayes.
:::
