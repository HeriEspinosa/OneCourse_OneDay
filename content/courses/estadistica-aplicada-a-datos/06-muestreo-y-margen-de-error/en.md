---
title: Sampling, surveys and margin of error
slug: sampling-and-margin-of-error
objective: Design representative samples and calculate the margin of error of a proportion with the Wilson interval, detecting non-response bias.
minutes: 50
---

## The real-world situation

Andrea, product lead for a banking app, sends a survey to 400 customers of the beta version. Forty respond, and 34 say they are satisfied. The committee slide reads: "85% of our customers are satisfied with the new app." The committee approves the launch to two million users. Three weeks later, app store ratings plummet. Nobody asked how much uncertainty 40 responses carry, or why only 10% of those invited responded, probably the most enthusiastic ones.

## The concept

**Population, frame and sample.** The **population** is the group you want to draw conclusions about (all customers). The **frame** is the list you actually sample from (beta users). The **sample** is those who respond. Each step can introduce bias:

| Bias | What happens | Example |
|---|---|---|
| **Coverage** | The frame does not represent the population | The beta includes only young, digital customers |
| **Non-response** | Respondents differ from non-respondents | Enthusiasts and the very angry respond |
| **Convenience** | You ask whoever is easy to reach | A website survey of people already browsing |
| **Wording** | The question pushes the answer | "Do you like our new and improved app?" |

**Sampling types.** **Simple random** sampling gives every member of the frame the same probability. **Stratified** sampling splits the population into groups (age, region, customer type) and samples within each, ensuring all are represented. If a group is underrepresented, you can **weight** it, but weighting does not fix those who never responded.

**Margin of error for a proportion.** The classic **Wald** formula, `p ± z·√(p(1−p)/n)` with `z = 1.96` for 95%, performs poorly with small samples or proportions close to 0 or 1: with 0 successes out of 25, it gives an interval from 0 to 0, as if there were absolute certainty. The **Wilson interval** fixes that problem and is the one recommended in practice:

```text
center     = (p + z²/(2n)) / (1 + z²/n)
half-width = z · √( p(1−p)/n + z²/(4n²) ) / (1 + z²/n)
interval   = center ± half-width
```

**Sample size.** To estimate a proportion within a margin `E`, in the worst case (`p = 0.5`): `n ≈ z² · 0.25 / E²`. For ±5 points you need about **385** responses; for ±3, about **1,068**. What matters is the number of responses, not the size of the population, as long as the sample is representative.

## Worked example

With 34 satisfied out of 40 responses, `p = 0.85`:

- **Wald:** from 73.9% to 96.1%.
- **Wilson:** from **70.9% to 92.9%**, an interval shifted slightly toward the center that better reflects the uncertainty of few responses.

Even without bias, the honest statement would be "between 71% and 93% of those who responded." But the bigger problem is bias: 90% of those invited did not respond.

Andrea redesigns the measurement: a random selection of 1,200 customers **stratified** by age and tenure, two reminders and a neutral question, which yields 1,000 responses (83%). Result: 600 satisfied, that is, 60%, with a Wilson interval from **56.9% to 63.0%**. The figure is less flattering, but it supports a decision: the launch is delayed by a month to fix the three most frequent complaints.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Reporting a proportion without a margin of error | False precision | A Wilson interval next to the figure |
| Using Wald with small samples or extremes | Impossible or zero-width intervals | The Wilson interval |
| Ignoring the response rate | Conclusions about people unlike the population | Measure and raise response, compare profiles |
| Believing more responses fix bias | A more precise error | Improve the sample design |
| Weighting as if it fixed non-response | Hidden bias | Weight only on known variables and disclose it |
| Leading questions | Inflated results | Neutral, tested wording |

## Professional judgment

A professional asks **who responded and who did not** before looking at the result. They compare the respondents' profile with the population's and, if they differ, say so. They pair every proportion with its interval and use Wilson, especially with few responses or extreme percentages. They calculate the sample size **before** launching the survey, based on the margin the decision needs. And they prefer 400 responses from a well-followed-up random sample to 40,000 from an open form: representativeness matters more than volume. When presenting results, they explain the margin in plain language so nobody mistakes an estimate for an exact count.

## Checklist

- [ ] I defined the population, the frame and how the sample was selected.
- [ ] I calculated the sample size from the required margin of error.
- [ ] I measured the response rate and compared profiles.
- [ ] I wrote neutral questions.
- [ ] I calculated the Wilson interval for each proportion.
- [ ] I reported results with their margin and possible biases.

In the practice, you will program the Wilson interval in Python, including the edge cases that break the classic formula.

:::callout[Key idea]{type="key"}
A proportion without a margin of error is false certainty: calculate the Wilson interval, design the sample before asking and distrust any survey with a low response rate.
:::
