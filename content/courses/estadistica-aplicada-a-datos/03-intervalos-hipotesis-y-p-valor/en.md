---
title: Confidence intervals, hypothesis tests and p-values
slug: confidence-intervals-hypotheses-and-p-values
objective: Evaluate confidence intervals, p-values and statistical power to separate statistical significance from practical impact.
minutes: 50
---

## Estimating with uncertainty: the confidence interval

Every sample metric fluctuates because of sampling error. For a sample mean, that spread is governed by the **standard error** (`SE = s / √n`). A large-sample 95% confidence interval (CI) is approximated by `mean ± 1.96 × SE`: quadrupling sample size `n` cuts the interval width exactly in half.

The frequentist definition matters: a 95% CI means **the estimation procedure** produces intervals that capture the true population parameter in 95% of repeated samples—not that "there is a 95% probability the parameter lies inside this already-computed interval" (that statement belongs to a Bayesian credible interval).

## Hypothesis tests: what a p-value does (and does not) mean

A hypothesis test contrasts the **null hypothesis** (`H0`, no effect) against an **alternative** (`H1`). The **p-value** is strictly `P(observing data at least this extreme | H0 is true)`. Misstating it drives bad business calls:

| Claim about `p = 0.03` | Valid? | Technical reason |
|---|---|---|
| If `H0` were true, only 3% of samples would show a gap this large or larger | **✓ Yes** | Exact definition of conditional probability under `H0` |
| There is a 3% probability that `H0` is true | **✗ No** | Inverts the conditional; `P(H0 \| data)` requires Bayes and a prior |
| The finding has a 97% chance of replicating | **✗ No** | A p-value measures neither replicability nor effect size |
| The change delivers strong business value | **✗ No** | A tiny lift hits `p < 0.001` once traffic is large enough |

## Type I, Type II errors and statistical power

Every binary decision made from a sample carries two asymmetric risks:

| Reality \ Decision | Reject `H0` (declare an effect) | Fail to reject `H0` |
|---|---|---|
| **`H0` is true** (no real effect) | **Type I error (`α`)** — false positive | Correct (`1 − α`) |
| **`H1` is true** (real effect) | **Power (`1 − β`)** — true detection | **Type II error (`β`)** — false negative |

Standard practice sets `α = 0.05` and targets **statistical power** `1 − β ≥ 0.80` for the Minimum Detectable Effect (MDE). Power increases as sample size `n` grows, the true effect size increases, or metric variance drops.

Watch out for **multiple comparisons**: running 20 independent tests at `α = 0.05` on metrics with no real change yields `1 − 0.95^20 ≈ 64.2%` odds of at least one false positive. Pre-register one primary metric or adjust thresholds (Bonferroni or Benjamini-Hochberg to control the false discovery rate, FDR).

## Statistical vs. practical significance

With `n = 2,000,000` sessions, a `+0.03%` conversion lift can reach `p = 0.001` (statistically significant) while earning less than the engineering cost to maintain it (practically negligible). Conversely, a small test (`n = 80`) showing `+12%` at `p = 0.18` is underpowered: **absence of evidence is not evidence of absence**.

:::callout[Report the interval, not just the p-value]{type="key"}
Following the American Statistical Association (ASA) statement on p-values, never make high-stakes decisions on a binary `p < 0.05` cutoff alone. Always report the effect size alongside its 95% confidence interval: one line shows both whether zero is excluded and whether the plausible range justifies the business cost.
:::
