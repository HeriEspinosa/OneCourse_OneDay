---
title: 'Usability metrics: success, time, and SUS'
slug: usability-metrics-and-sus
objective: Calculate task success, time on task, and SUS scores, and interpret them with small samples to compare design rounds.
minutes: 50
---

## The real-world situation

After two rounds of tests on "Repeat order," Cestia's product manager asks Inés: "How much has it improved, in numbers?" Inés has notes and clips, but each team member calculated the figures differently. One averaged all times, including those of people who gave up; another added up the SUS answers without reversing the negative items; and a third said "a SUS of 51 is a pass." Inés wants metrics calculated the same way every round and interpreted honestly.

## The concept

**Why measure.** Observation explains why; metrics make it possible to compare rounds, versions and products. Together they are far more convincing than either alone.

**Task success.** The basic metric: the percentage of participants who complete the task without help. What counts as success must be defined in advance, for example "the order is in the cart with the chosen slot."

**Time on task.** Times usually have a long tail: a few people take a very long time. That is why, with small samples, the **median** represents better than the mean. It should also be calculated **only from successful attempts**: the time of someone who gives up measures something else.

**Perceived ease.** The Single Ease Question is asked after each task, on a scale of 1 to 7.

**The SUS questionnaire.** The System Usability Scale, created by John Brooke in 1986, has ten statements answered from 1 to 5. It alternates positive statements (the odd ones) and negative ones (the even ones). It is scored like this:

```text
Odd items:  answer − 1
Even items: 5 − answer
SUS = sum × 2.5   (from 0 to 100)
```

Two warnings:

- **It is not a percentage.** A 70 does not mean "70 % usability."
- **The benchmark is 68.** Jeff Sauro, using data from hundreds of studies, puts the average at 68. Below it, the product is below average; a 51 is far from a pass.

**Small samples: be honest about uncertainty.** With five or six participants, figures are indicative. For example, with 5 successes out of 5, the 95 % confidence interval (adjusted Wald method) runs from about 51 % to 100 %. This means:

- **Always report the sample size:** "5 of 5," not just "100 %."
- **Use metrics to see the direction and size of change,** not to claim exact figures.
- **If the decision requires precision,** such as comparing with a competitor, enlarge the sample with unmoderated tests.

**Compare rounds the same way.** Same tasks, same success criterion and same calculation. If something changes, the figures are not comparable.

## Worked example

Inés calculates both rounds with the same method.

1. **Round 1, "repeat order" task.** Six participants, two successful: **33.3 %**. Median time of the two successes: 95 and 120 seconds, that is, **107.5 s**. Averaging everyone, including those who gave up, would give 139 s, a figure that mixes two things.
2. **Round 1 SUS.** Five people answered the questionnaire. For p2, with answers 4, 2, 4, 2…, each odd item contributes 3 and each even item contributes 3: sum 30 × 2.5 = **75**. The round average is **51**, below 68.
3. **Round 2.** Five out of five complete the task: **100 %**, with an approximate interval of 51 % to 100 %. Median time drops to **47 s** and average SUS rises to **87**.
4. **Honest reading.** "The task goes from 2 of 6 to 5 of 5 successful, median time is cut by more than half and SUS goes from 51 to 87. With these samples the improvement is clear in direction and size, although the exact figures are indicative."
5. **Follow-up.** After launch, the real metric is feature usage, which rises from 8 % to 27 % of returning customers.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Averaging times including abandonments | Mixes success and failure | Median of successful attempts |
| Adding SUS without reversing even items | Wrong score | Apply the full formula |
| Reading SUS as a percentage | False interpretation | Compare with the average of 68 |
| "100 %" with five participants | False precision | Report "5 of 5" and the uncertainty |
| Changing tasks between rounds | Not comparable | Same tasks and criteria |
| Only numbers, no observation | Nobody knows why | Combine metrics and clips |

## Professional judgment

Researchers who measure usability with judgment define success before starting, use the median of successful attempts for time and calculate SUS with the full formula. They interpret SUS against the average of 68, always report sample size and present figures as indicative when the sample is small. They compare rounds with the same method and pair numbers with the observations that explain them.

## Checklist

- [ ] The success criterion is defined before the test.
- [ ] Success is reported as "x of n."
- [ ] Time is the median of successful attempts.
- [ ] SUS reverses the even items.
- [ ] SUS is compared with the average of 68.
- [ ] The uncertainty of small samples is communicated.
- [ ] Rounds use the same tasks and calculations.
- [ ] Metrics are accompanied by observations.

:::callout[Key idea]{type="key"}
Measure the same way every round: success as "x of n," median time of successful attempts and SUS with the full formula against the average of 68. With small samples, look at the direction and size of change, not exact figures.
:::
