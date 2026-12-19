---
title: Experiment design, OEC and MDE sizing
slug: experiment-design-oec-and-mde
objective: Design A/B tests with falsifiable hypotheses, a single OEC, guardrail metrics and test duration sized from MDE and daily traffic.
minutes: 50
---

## Falsifiable hypothesis and metric hierarchy

A reliable A/B test begins before writing code with a **falsifiable hypothesis**: *"If we apply [change] to [segment], then [primary metric] will shift by at least [MDE] over [window], because [causal mechanism]."*

- **✗ Anti-pattern**: "Launch the new checkout and see which metrics go up."
- **✓ Standard**: "Cutting checkout from 4 steps to 2 will raise completed purchases by ≥ +5% relative over 14 days by removing signup friction, without increasing payment failures."

To prevent cherry-picking, divide metrics into three clear roles:

| Role | Role in the rollout decision | Typical examples |
|---|---|---|
| **Primary metric (OEC)** | Single success criterion tied to long-term business value (*Overall Evaluation Criterion*) | Net revenue per eligible user, day-14 retention, completed checkout rate |
| **Guardrail metrics** | Non-negotiable bounds; a significant degradation vetoes launch even when the OEC wins | p95 latency, error rate, refund or cancellation rate, support tickets |
| **Diagnostic metrics** | Explain *why* the OEC moved; never used to override a flat OEC | CTA clicks, per-step drop-off, time on page |

## Randomization unit vs. analysis unit

The **randomization unit** determines who is assigned to control or treatment—typically `user_id` or `account_id` so returning visitors see a consistent experience. The **analysis unit** is the granularity at which you compute the metric and its variance.

A common mistake is randomizing by `user_id` while computing standard errors across `page_views` or `orders` as if every event were independent. Events from the same user are correlated, so naive formulas underestimate variance and inflate false positives. Whenever the two units differ, aggregate to the randomization unit and compute ratio variance via the **Delta method** or cluster bootstrap. To tighten confidence intervals without altering the OEC, variance-reduction techniques using pre-experiment covariates such as **CUPED** cut required sample size cleanly.

## Relative lift, MDE and duration in days

Mixing percentage points (pp) with relative change derails sizing. If control converts at `4.0%` and treatment reaches `4.4%`, the absolute gap is `+0.4 pp`, while the **relative lift** is `(4.4 − 4.0) / 4.0 = +10%`.

The **Minimum Detectable Effect (MDE)** is the smallest lift worth shipping given engineering and maintenance costs. For a binomial conversion rate at two-sided `α = 0.05` and `80%` power, the standard sizing rule is:

```text
n_per_variant ≈ 16 × p₀ × (1 − p₀) / Δ²       where Δ = p₀ × relative_MDE
minimum_days  = ceil((n_per_variant × variant_count) / daily_eligible_traffic)
```

Because `Δ` is squared in the denominator, **halving the MDE quadruples the required sample size** and test runtime. Even when raw math outputs 4 days, always run for **complete weekly cycles** (at least 7 or 14 days) so weekday and weekend behavior cancel out evenly.

:::callout[Pre-register the design before exposing traffic]{type="key"}
Lock down the hypothesis, OEC, guardrails, randomization unit, MDE and sample size per variant in writing before the first user enters the test. Never rewrite the MDE or swap the primary metric mid-flight to salvage a weak result.
:::
