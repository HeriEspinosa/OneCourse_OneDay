---
title: Experiment design, OEC and MDE sizing
slug: experiment-design-oec-and-mde
objective: Design A/B tests with falsifiable hypotheses, a single OEC, guardrail metrics and test duration sized from MDE and daily traffic.
minutes: 50
---

## The real-world situation

Marina leads experimentation at Compraplus, an online electronics store. The product team launched a test of the new checkout "to see what happens." After five days, someone noticed that clicks on "Buy" were up 6% and asked to ship it. Nobody had defined which metric would decide, how much it had to improve or how long the test should run. On top of that, the error was calculated per page view, although assignment was per user. Two weeks after launch, completed purchases were flat and payment failures had gone up.

An A/B test is reliable when it is designed before traffic is opened.

## The concept

**A falsifiable hypothesis.** A good test starts with a sentence that can turn out false: "If [change] for [segment], then [primary metric] will change by at least [MDE] within [window], because [mechanism]." For example: "Cutting checkout from 4 steps to 2 will raise completed purchases by at least 5% relative within 14 days, because it removes mandatory signup, without increasing payment failures."

**Three roles for metrics:**

| Role | Function | Examples |
|---|---|---|
| **Primary metric (OEC)** | The single success criterion, aligned with long-term value (Overall Evaluation Criterion) | Completed purchases, net revenue per user, 14-day retention |
| **Guardrail metrics** | Limits that block the launch if they worsen, even if the OEC wins | Latency, errors, refunds, support contacts |
| **Diagnostic metrics** | Explain why the OEC moved; they never replace it | Clicks, drop-off per step, time on screen |

**Randomization unit and analysis unit.** The **randomization unit** decides who gets each variant (usually the user or account, so they always see the same thing). The **analysis unit** is what the metric is calculated on. If you assign per user but calculate the error per page view, you treat observations that are not independent as if they were: the error is underestimated and false positives appear. The fix is to aggregate per user or use the **delta method** (covered in concept 5).

**Absolute versus relative.** If control converts at 4.0% and the variant at 4.4%, the absolute difference is **0.4 percentage points** and the **relative lift** is (4.4 − 4.0) ÷ 4.0 = **+10%**.

**Minimum detectable effect (MDE).** It is the smallest effect that pays for building and maintaining the change, and the one the test must be able to detect. For a proportion, with two-sided α = 0.05 and 80% power, a common approximation is:

```text
n per variant ≈ 16 × p₀ × (1 − p₀) ÷ Δ²      with Δ = p₀ × relative MDE
days = round up(n × number of variants ÷ eligible daily traffic)
```

Because Δ is squared, **halving the MDE quadruples the sample**. And even if the result is a few days, the test runs for **full weeks** (at least 7 or 14 days) to cover behavior on every day of the week.

**Pre-registration.** Hypothesis, OEC, guardrails, unit, MDE, sample size and duration are written down before starting and not changed during the test.

## Worked example

Marina redesigns the checkout test:

1. **Hypothesis:** "Cutting checkout from 4 steps to 2 will raise completed purchases by at least 10% relative, without increasing payment failures or latency."
2. **Metrics.** OEC: completed purchases per exposed user. Guardrails: payment failures and checkout latency. Diagnostics: drop-off at each step.
3. **Unit:** the user, for both assignment and analysis.
4. **Size.** The baseline rate is 4% and the MDE 10%, so Δ = 0.04 × 0.10 = 0.004.
   - n ≈ 16 × 0.04 × 0.96 ÷ 0.004² = **38,400 users per variant**.
   - With two variants and 6,000 eligible users a day: 76,800 ÷ 6,000 = 12.8 → 13 days → extended to **14 days**.
5. **And with a 5% MDE?** The sample quadruples: 153,600 per variant, 52 days, rounded up to 8 weeks. The team decides the wait is not worth it and keeps 10%.

Everything is written into a pre-registration sheet before the first user is exposed.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| "Test and see what improves" | The metric that looks good gets chosen | Hypothesis and OEC before starting |
| Deciding on clicks | Measures interest, not value | An OEC aligned with the business outcome |
| Calculating error per page view | False positives | Aggregate per user or use the delta method |
| Confusing points with percent | Badly sized samples | Separate absolute from relative |
| A 5-day test | Does not cover every weekday | Full weeks |
| Changing the MDE midway | A result gets "rescued" | Pre-registration with no changes |

## Professional judgment

People who design experiments with judgment write the hypothesis and the deciding metric first, and choose it for its link to long-term value, not for how easily it moves. They protect the launch with guardrail metrics. They check that the analysis unit matches the assignment unit. They calculate sample size and duration before starting and accept that a small MDE requires a lot of traffic. And they put everything in writing so that nobody, not even the team itself, can change the rules mid-test.

## Checklist

- [ ] The hypothesis is falsifiable and includes the mechanism.
- [ ] There is a single primary metric (OEC).
- [ ] Guardrail metrics are defined.
- [ ] The analysis unit matches the randomization unit.
- [ ] The MDE is justified by the cost of the change.
- [ ] Sample size and duration are calculated.
- [ ] The duration covers full weeks.
- [ ] The design is pre-registered.

:::callout[Key idea]{type="key"}
An A/B test is decided before it starts: hypothesis, one primary metric, guardrails, unit, MDE and duration in writing. Halving the MDE quadruples the required sample.
:::
