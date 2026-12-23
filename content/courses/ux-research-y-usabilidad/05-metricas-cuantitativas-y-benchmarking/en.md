---
title: Quantitative UX metrics and benchmarking
slug: quantitative-metrics-and-benchmarking
objective: Calculate success rates with confidence intervals, compare results against a benchmark, and communicate uncertainty to leadership.
minutes: 50
---

## The real-world situation

After the qualitative tests, Aprobia's leadership asks for "a number" to know whether the product is easy to use and whether it improves from one quarter to the next. Hugo prepares a slide: "Remind approval: 100% success." The figure comes from 5 participants. On the same slide, another task has 85% with 40 participants, and Hugo marks it red because it is "below" the 100% task. Noelia knows that comparison does not hold: a rate calculated from 5 people has an enormous margin of error. Noelia needs to measure properly and explain the uncertainty without losing leadership.

## The concept

**Why measure.** Qualitative research finds problems and explains why they happen. Quantitative research answers how much: what share of users complete a task, how long it takes and whether one version is better than another. A UX benchmark measures the same tasks the same way at regular intervals to track progress.

**Benchmark metrics.**

- **Success rate:** the most important metric. Success is defined before measuring.
- **Time on task:** successful attempts only. Times have a skewed distribution, so they are summarized with the geometric mean or the median.
- **Perceived ease per task:** the **SEQ** (Single Ease Question) asks after each task "How easy or difficult was it?" on a 1-to-7 scale. According to MeasuringU, the reference average is around 5.5.
- **Perceived product usability:** the **SUS** questionnaire, from 0 to 100, with a reference average of 68.

**Every rate has an interval.** A success rate from a sample is an estimate of the real rate. The **confidence interval** gives the range where it probably lies. With small samples, the classic Wald interval fails. Sauro and Lewis (2005) recommend the **adjusted Wald**: at 95%, it is roughly equivalent to adding two successes and two failures before applying the Wald formula.

```text
pAdj = (x + z²/2) / (n + z²)
margin = z · √(pAdj · (1 − pAdj) / (n + z²))
z = 1.96 at 95%; 1.645 at 90%
```

Some examples at 95%:

| Result | Observed rate | Interval |
|---|---|---|
| 1 of 5 | 20% | 2%–64% |
| 5 of 5 | 100% | 51%–100% |
| 34 of 40 | 85% | 70.5%–93.3% |
| 22 of 40 | 55% | 39.8%–69.3% |

The "100%" from 5 people is compatible with a real rate of 51%.

**Comparing with a benchmark.** MeasuringU puts the average task success rate at around **78%** and proposes it as a benchmark when no other exists; for tasks where failure is costly, the target should be higher. An honest comparison uses the interval:

- If the **lower bound** exceeds the benchmark, the task is above it.
- If the **upper bound** falls below it, the task is below it.
- If the interval contains the benchmark, the result is **inconclusive**: you need a larger sample or must accept the uncertainty.

**Sample size.** A benchmark usually needs 20 to 40 participants per task or more; the narrower you want the interval, the more sample you need. Unmoderated remote tests make this affordable.

**Communicating uncertainty.** Leadership does not need formulas, but does need to understand the range. A bar with its interval and a sentence like "between 70% and 93%; we cannot say it beats the average" prevent decisions made on noise.

## Worked example

Noelia runs a quarterly unmoderated benchmark with 40 participants per task and a 78% benchmark.

1. **Tasks and success.** Four critical tasks with a verifiable success criterion: remind an approval, change the approver for large invoices, delegate approvals during an absence and export the monthly report.
2. **Results.** Change approver: 34 of 40 (85%, interval 70.5%–93.3%), inconclusive. Delegate: 22 of 40 (55%, interval 39.8%–69.3%), below. Export: 39 of 40 (97.5%, interval 86%–100%), above.
3. **The 5-of-5 task.** Noelia keeps it out of the comparison and flags it as a small sample: its interval runs from 51% to 100%.
4. **SEQ and time.** Delegation gets a mean SEQ of 4.1 and a geometric mean of 210 seconds, confirming it is the hardest task.
5. **Decision.** The team prioritizes redesigning delegation and repeats the benchmark next quarter with the same tasks: success rises to 34 of 40 (interval 70.5%–93.3%): it is no longer below the benchmark, though it cannot yet be said to exceed it.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Presenting 100% from 5 people | The interval runs from 51% to 100% | Always report the interval |
| Using classic Wald with small samples | Poorly calibrated intervals | Adjusted Wald |
| Comparing rates without intervals | Decisions made on noise | Compare bounds with the benchmark |
| Arithmetic mean of time | Skew distorts it | Geometric mean or median |
| Changing tasks between measurements | Results cannot be compared | Same tasks and same criterion |
| Calling an inconclusive result "below" | It overstates the evidence | Say "inconclusive" |

## Professional judgment

People who measure user experience with judgment never report a rate without its confidence interval. They use the adjusted Wald with small samples, compare against an explicit benchmark and distinguish between "above," "below" and "inconclusive." They keep the same tasks between measurements and translate uncertainty into language leadership can use to decide.

## Checklist

- [ ] Success for each task is defined before measuring.
- [ ] Tasks are the same in every measurement.
- [ ] Every rate carries its confidence interval.
- [ ] Adjusted Wald is used with small samples.
- [ ] There is an explicit benchmark (for example, 78%).
- [ ] Inconclusive results are reported as such.
- [ ] Time is summarized with geometric mean or median.
- [ ] Success, time, SEQ and SUS are combined.

:::callout[Key idea]{type="key"}
A success rate without an interval is an opinion with decimals. Calculate the adjusted Wald interval, compare it with an explicit benchmark and say "inconclusive" when the interval contains the benchmark.
:::
