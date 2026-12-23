---
title: Confidence intervals, hypothesis tests and p-values
slug: confidence-intervals-hypotheses-and-p-values
objective: Evaluate confidence intervals, p-values and statistical power to separate statistical significance from practical impact.
minutes: 50
---

## The real-world situation

The product team at an online store tests a new checkout and compares 20 metrics between the old and new versions. One of them, "orders with more than three items," comes out with `p = 0.03`. The committee presentation says: "There is a 97% probability that the new checkout increases large orders." The committee approves the change and reorganizes the holiday campaign around that idea. Two months later, the effect has vanished. Nobody lied: with 20 metrics and no real effect, finding at least one `p < 0.05` by chance was more likely than not finding one.

## The concept

**The confidence interval.** Every metric calculated on a sample fluctuates by chance. For a mean, that margin depends on the **standard error** (`SE = s / √n`). A 95% confidence interval (CI) for large samples is approximately `mean ± 1.96 × SE`. If you quadruple `n`, the interval's width halves.

The correct interpretation is subtle: a 95% CI means that **the procedure** produces intervals that contain the true value in 95% of repetitions. It does not mean there is a 95% probability that the true value lies inside this particular interval (that describes a Bayesian credible interval).

**What the p-value is and is not.** A hypothesis test contrasts the **null hypothesis** (`H0`, no effect) with the **alternative** (`H1`). The **p-value** is the probability of observing data as extreme or more **if `H0` were true**.

| Statement about `p = 0.03` | Valid? | Reason |
|---|---|---|
| If `H0` were true, only 3% of samples would show an equal or larger difference | **Yes** | It is the definition |
| There is a 3% probability that `H0` is true | **No** | It inverts the conditional |
| There is a 97% probability the result will replicate | **No** | The p-value does not measure replicability |
| The change has a big impact | **No** | A tiny effect reaches `p < 0.001` with enough traffic |

**Errors and power:**

| Reality \ Decision | Declare an effect | Declare no effect |
|---|---|---|
| **No real effect** | **Type I error (`α`)**, false positive | Correct |
| **A real effect** | **Power (`1 − β`)**, correct | **Type II error (`β`)**, false negative |

The usual practice is to set `α = 0.05` and aim for power of at least 0.80 for the **minimum detectable effect**. Power grows with `n`, with effect size and when the metric's variance drops.

**Multiple comparisons.** With 20 independent tests at `α = 0.05` and no real effect, the probability of at least one false positive is `1 − 0.95^20 ≈ 64%`. It is avoided by setting a **primary metric** in advance or correcting the threshold (Bonferroni, or Benjamini-Hochberg to control the false discovery rate).

## Worked example

**Interval.** A sample of 400 orders has a mean amount of €52 and a standard deviation of €20. `SE = 20 / √400 = 1`, so the 95% CI is `52 ± 1.96`, that is, from €50.04 to €53.96.

**Statistical versus practical significance.** The team reruns the checkout test with a single primary metric set in advance: conversion. With 2 million sessions, the improvement is `+0.03` points with `p = 0.001`: statistically significant, but it brings in less revenue than the change costs to maintain. In another test with only 80 users, a `+12%` improvement gives `p = 0.18`: not significant, but the interval runs from −5% to +29%. The right conclusion is not "it doesn't work" but "**there is not enough data**": absence of evidence is not evidence of absence.

The team changes how it presents results: the effect size with its confidence interval, the primary metric decided before starting and the minimum impact threshold that justifies the change.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Reading `p = 0.03` as "97% chance it works" | Unjustified confidence | Explain the p-value as conditional on `H0` |
| Testing many metrics and keeping the significant one | Near-certain false positives | A primary metric set in advance or a multiple-comparison correction |
| Deciding only with `p < 0.05` | Irrelevant effects get approved | Effect size and interval |
| Concluding "no effect" from a small sample | Real improvements are discarded | Calculate power before starting |
| Checking results daily and stopping at `p < 0.05` | An inflated false positive rate | A fixed sample size or sequential methods |

## Professional judgment

Following the American Statistical Association (ASA) statement on p-values, a professional **never decides on `p < 0.05` alone**. They present the effect size with its interval, because in a single reading it shows whether the effect is distinguishable from zero and whether its plausible range justifies the cost. Before starting, they set the primary metric, the minimum effect that matters to the business and the required sample size. And they translate results into the decision maker's language: "the improvement is probably between 0.2 and 1.1 points; even in the low scenario, it pays for itself." They also document tests that were not significant, so nobody repeats them unknowingly.

## Checklist

- [ ] I set the primary metric and the minimum relevant effect before starting.
- [ ] I calculated the sample size needed for 80% power.
- [ ] I interpreted the p-value as the probability of the data if `H0` were true.
- [ ] I presented the effect size with its confidence interval.
- [ ] I corrected the threshold if I compared several metrics.
- [ ] I distinguished statistical significance from practical relevance.

:::callout[Key idea]{type="key"}
The p-value does not say how much an effect matters or how likely it is: decide with the effect size, its confidence interval and a primary metric set in advance.
:::
