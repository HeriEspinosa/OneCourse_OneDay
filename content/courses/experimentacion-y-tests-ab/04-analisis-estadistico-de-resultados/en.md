---
title: Statistical analysis of results, intervals and power
slug: statistical-analysis-of-results
objective: Calculate the confidence interval for a difference in proportions, check for SRM, and decide with the MDE whether a result is worth shipping.
minutes: 50
---

## The real-world situation

Lucas is a product analyst at Mercaplaza, an online store. Every Monday, someone copies test data into a spreadsheet, checks whether the p-value is below 0.05 and announces a winner. Last month a variant shipped with a broken user split, and another whose effect, although "significant," was so small it did not pay for the cost of maintaining it. Lucas wants to replace the spreadsheet with an automatic analysis with clear rules.

## The concept

**Rates and difference.** In a conversion test, each group has a rate p = conversions ÷ users. The absolute difference is pt − pc (in percentage points) and the relative lift is (pt − pc) ÷ pc.

**Standard error of the difference.** For two independent proportions and large samples:

```text
se = √( pc(1 − pc)/nc + pt(1 − pt)/nt )
```

**95% confidence interval.** difference ± 1.96 × se. It is read as the range of effects compatible with the data. It is more useful than the p-value alone, because it shows the effect size and the uncertainty together:

- If the whole interval is above 0, the effect is positive with 95% confidence.
- If it includes 0, the result is inconclusive.
- If it is entirely below 0, the variant makes things worse.

**P-value.** It is the probability of seeing a difference this large or larger if there were actually no effect. It is **not** the probability that the variant is better, and it does not measure how important the effect is. With z = difference ÷ se, the two-sided p-value is erfc(|z| ÷ √2).

**Power.** It is the probability of detecting the effect if it exists. With low power, a "non-significant" result proves nothing and significant results tend to exaggerate the effect. That is why the sample is sized from the MDE before starting (concept 1).

**Significance versus relevance.** With a lot of traffic, a minimal effect can be significant. The practical rule: ship if the interval is above 0 **and** the effect reaches the MDE, the minimum that pays for the change.

**SRM first.** Before any calculation, check that the user split matches the plan (concept 2). With two groups at 50/50, χ² = Σ (observed − expected)² ÷ expected, and its p-value with one degree of freedom is erfc(√(χ²/2)). If it is below 0.001, the result is not valid.

**Bayesian approach.** Some platforms report the "probability that B is better." It is a valid way to communicate, but it depends on prior assumptions and does not remove the problems of look-and-stop or SRM.

## Worked example

Lucas analyzes two tests with a 10% MDE.

**Test 1: new product page.** 20,000 users per group; control 800 purchases (4.0%), variant 920 (4.6%).

1. **SRM:** equal groups, χ² = 0, no problem.
2. **Difference:** 0.6 points; lift: 0.6 ÷ 4.0 = **15%**.
3. **Standard error:** √(0.04 × 0.96 ÷ 20,000 + 0.046 × 0.954 ÷ 20,000) ≈ 0.00203.
4. **Interval:** 0.6 ± 1.96 × 0.203 → **[0.20, 1.00] points**. Above 0.
5. **P-value:** z ≈ 2.96, p ≈ 0.003.
6. **Decision:** positive and above the MDE → **ship**.

**Test 2: new button copy.** 200,000 users per group; 4.00% versus 4.15%.

- Interval: **[0.03, 0.27] points**, above 0: the effect is real.
- Lift: 3.8%, **below the 10% MDE**.
- Decision: it **does not pay** for the cost of maintaining a new version of the flow. It is documented and dropped.

Lucas automates these rules in a script the team runs before every decision.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Deciding on the p-value alone | It says nothing about effect size | Look at the interval and the MDE |
| Reading the p-value as the probability B wins | Wrong interpretation | Explain it as compatibility with "no effect" |
| Reading "not significant" as "no effect" | Power may be lacking | Check the interval width |
| Calculating before checking SRM | An invalid test gets analyzed | SRM first |
| Shipping tiny significant effects | They do not pay for themselves | Require the MDE |
| Using per-user error for per-order metrics | Underestimates variance | Delta method (concept 5) |

## Professional judgment

People who analyze results with judgment first check the test's validity and then calculate the effect with its confidence interval. They explain the p-value without overstating it and prefer to talk about ranges of effects. They distinguish a real effect from one worth having, using the agreed MDE. They distrust low-powered tests, whether the result is significant or not. And they automate the calculations with written rules so that the decision does not depend on who looks at the spreadsheet.

## Checklist

- [ ] SRM was checked before calculating.
- [ ] Rates, difference and lift were calculated.
- [ ] The 95% confidence interval was calculated.
- [ ] The p-value is interpreted correctly.
- [ ] The effect is compared with the MDE.
- [ ] The test's power is taken into account.
- [ ] The decision follows written rules.
- [ ] The analysis is automated and reproducible.

:::callout[Key idea]{type="key"}
A result ships when the test is valid, the confidence interval is above 0 and the effect reaches the MDE. A low p-value is not enough to decide.
:::
