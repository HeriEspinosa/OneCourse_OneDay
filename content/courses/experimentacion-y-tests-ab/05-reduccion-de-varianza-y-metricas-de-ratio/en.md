---
title: Variance reduction, outliers and ratio metrics
slug: variance-reduction-and-ratio-metrics
objective: Apply CUPED, outlier capping, and the delta method to reduce variance and correctly analyze revenue and ratio metrics.
minutes: 50
---

## The real-world situation

Teresa is a data scientist at Pedalia, an online bike store. The team wants to measure the effect of a new recommender on **revenue per user**. The sample size calculation asks for 160,000 users per variant: seven weeks of traffic. In the last test, three customers who bought bike fleets for their companies moved the treatment group's mean more than the entire change did. And the product team wants to measure **average order value**, but assignment is per user. Teresa needs faster tests and correctly calculated metrics.

## The concept

**Why variance matters.** The required sample size is proportional to the metric's variance. Revenue metrics have a lot of variance: most users spend 0 and a few spend a lot. Reducing variance makes it possible to detect the same effect with fewer users or in less time.

**CUPED.** Proposed by a Microsoft team in 2013 (Controlled-experiment Using Pre-Experiment Data). It uses a variable measured **before** the test (for example, each user's spend in the previous month) to remove the part of the metric that was already predictable:

```text
Y_adjusted = Y − θ × (X − mean of X)      with θ = cov(X, Y) ÷ var(X)
```

Variance falls by a factor of (1 − ρ²), where ρ is the correlation between the pre-period variable and the metric. With ρ = 0.6, variance drops 36%, and so does the required sample. The pre-period variable **must not be affected by the treatment**: that is why it is measured before starting. If a user is new and has no history, a default value is used. Some platforms use more advanced variants with several covariates, such as CUPAC.

**Outliers.** A few huge purchases can dominate the mean. The usual practice is **capping** (winsorizing): replacing values above a high percentile (for example, the 99.9th) with that percentile's value, equally in both groups and with the threshold defined before the test. Users are not removed: their weight is limited.

**Stratification.** Assigning or analyzing by strata (country, device type, new or returning customer) also reduces variance when those strata explain differences in the metric.

**Ratio metrics.** Some metrics divide two sums: value per order (revenue ÷ orders), clicks per page view. If the randomization unit is the user, orders from the same user are not independent. Calculating variance per order underestimates it. There are two common solutions:

- **Delta method:** calculates the ratio's variance from the per-user means and variances of the numerator and denominator, and their covariance.
- **Bootstrap by user:** resample whole users, not orders.

**Be careful with ratios.** A ratio can rise because the denominator falls. If average order value rises because people place fewer small orders, it may be bad news. That is why ratios are read alongside the per-user metric.

## Worked example

Teresa prepares the recommender test:

1. **CUPED.** Each user's spend in the previous 30 days has a 0.6 correlation with spend during the test. Variance drops 36%: the sample goes from 160,000 to **102,400 users per variant**, from seven weeks to five. Users with no history get a pre-period spend of 0.
2. **Capping.** Before starting, the 99.9th percentile of historical spend, €2,400, is set as the cap in both groups. Fleet purchases still count but no longer dominate the mean.
3. **Ratio metric.** Average order value is analyzed with the delta method, with the user as the unit. It is reviewed alongside revenue per user, which is the OEC.
4. **Result.** Revenue per user: +4.1%, interval [+1.2%, +7.0%]. Order value: +1.0%, inconclusive. The recommender increases the number of orders, not their value.

Without CUPED or capping, the same test would have needed more weeks and its interval would have included 0.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Using something measured during the test as a covariate | The treatment affects it and biases the result | Pre-test data only |
| Removing users with extreme values | Changes the population analyzed | Cap with a threshold set in advance |
| Setting the cap after seeing the data | The convenient threshold can be chosen | Pre-register the percentile |
| Calculating a ratio's variance per order | Underestimates the error | Delta method or bootstrap by user |
| Reading a ratio without the per-user metric | It can rise because the denominator falls | Analyze both |
| Ignoring users with no history | Part of the population is lost | A default covariate value |

## Professional judgment

People who analyze metrics with judgment first ask how much variance they have and how to reduce it before asking for more traffic. They use CUPED with pre-test covariates and check that the treatment cannot affect them. They define in advance how outliers will be handled and apply it equally to both groups. They analyze ratio metrics with the correct unit and always alongside a per-user metric. And they explain these techniques in plain language: they do not change the effect, they only reduce the noise.

## Checklist

- [ ] The metric's variance was estimated before the test.
- [ ] The CUPED covariate is measured before the test.
- [ ] There is a default value for users with no history.
- [ ] The capping threshold is pre-registered.
- [ ] Capping is applied equally to both groups.
- [ ] Ratio metrics use the delta method or bootstrap by user.
- [ ] Each ratio is analyzed alongside a per-user metric.
- [ ] How much variance was reduced is documented.

:::callout[Key idea]{type="key"}
Reducing variance speeds up tests without changing the effect: CUPED with pre-test data, pre-registered outlier capping and the delta method for ratios. With ρ = 0.6, CUPED saves 36% of the sample.
:::
