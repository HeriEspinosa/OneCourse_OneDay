---
title: Statistical traps and uncertainty in charts
slug: statistical-traps-and-uncertainty
objective: Detect statistical traps such as Simpson, survivorship or biased windows and show uncertainty and normalization in charts.
minutes: 50
---

## The real-world situation

The monthly sales report reaches the committee with three striking conclusions. First: "Store A converts worse than store B," even though A wins on mobile and on desktop separately. Second: "The training works," because the ten stores with the worst January sales improved in February after a course. Third, a chart of the last three months showing a spectacular rise in a five-year series. Every figure is correct, and yet all three conclusions may be false. You are asked to review the report before budgets are allocated with it.

## The concept

A chart can be flawless in design and misleading in content. These are the most common traps when going from data to image.

**Simpson's paradox.** A trend that appears in every group reverses when they are aggregated, because the groups have different sizes. If store A gets mostly mobile traffic, which converts worse in every store, its overall average drops even though it wins in each segment. When the group mix changes, show the segments.

**Survivorship bias.** Analyzing only the cases that reached the end of the process (active companies, customers who renewed, finished projects) and crediting their success to traits that the failures also had. The classic example is World War II aircraft: the hits on the planes that came back showed where reinforcement was *not* vital.

**Correlation is not causation.** Two series that rise together may depend on a third variable (heat drives both ice cream and emergency visits) or simply share a trend. To talk about cause you need randomized experiments or designs that control for confounders. From weakest to strongest: anecdote, observational correlation, correlation with controls, and an A/B experiment.

**Regression to the mean.** Cases chosen for being extreme tend to move toward the average in the next measurement, without anything having changed. The ten worst stores in January would probably improve in February with or without training; only a control group settles it.

**Summaries that hide shape.** Anscombe's quartet (1973) and the Datasaurus (2017) show datasets with the same mean, variance and correlation and completely different shapes. With skewed distributions, such as revenue per customer, the **median** represents the typical case better than the mean.

**Sizes and normalization.** "100% satisfaction" from 4 responses means nothing; always show the sample size (n). Totals by territory reflect population: compare **rates** (per 1,000 inhabitants, per customer).

**Convenient windows.** Choosing the period that tells the desired story (*cherry-picking*). Cumulative charts have a similar problem: they never go down, so they hide a falling pace.

**Uncertainty can be drawn too.** A forecast with a single line conveys false precision. The honest forms are bands with the prediction interval, labeled low-central-high scenarios, and stating the sample size and confidence level.

## Worked example

Reviewing the report's three conclusions:

1. **Store A versus B.** Segmenting by device: A converts 3.1% on mobile versus B's 2.8%, and 6.0% on desktop versus 5.5%. But 80% of A's traffic is mobile and only 30% of B's. Overall: A = 0.8 × 3.1 + 0.2 × 6.0 = 3.68%; B = 0.3 × 2.8 + 0.7 × 5.5 = 4.69%. The right chart shows two pairs of bars, one per device, with the headline "A converts better on both channels; its average drops because of its heavier mobile mix."
2. **The training.** It is compared with the next ten stores in the ranking, which received no training. If both improve by the same amount, the effect was regression to the mean.
3. **The rise.** The full five-year series is shown with the last three months highlighted. It turns out the rise is seasonal and repeats every year.

In addition, the incident rate by province is computed per 100,000 inhabitants: 120 incidents in a province of 400,000 people is 120 × 100,000 ÷ 400,000 = 30 per 100,000.

## Common mistakes and anti-patterns

| Trap | Warning sign | Fix |
|---|---|---|
| Simpson's paradox | Groups with very different sizes or mixes | Show the segments |
| Survivorship bias | Data only from those who "made it" | Include dropouts and failures |
| Correlation as causation | Two trending series | Control group or experiment |
| Regression to the mean | Extreme cases were selected | Compare with a similar group |
| Mean on skewed data | A few huge values | Median and distribution |
| Percentages with small n | Striking 100% or 0% | Show n or group |
| Totals by territory | The map repeats population | Normalized rates |
| Tailored window | Series cut right where it rises | Full period with the segment highlighted |

## Professional judgment

When a result is surprising, suspect the data and the method first, and the world second. Always ask: compared with what? How many cases? What is missing from the sample? Which period, and why?

When the evidence is correlational, say so in careful words ("is associated with", "coincides with") and propose how to test the cause, for example with an A/B experiment. Leadership prefers an honest conclusion with a verification plan over a certainty that collapses a month later.

Show uncertainty even when it is uncomfortable: a well-explained range lets people decide knowing the risk, and it protects your credibility when the actual value does not exactly match the forecast.

## Checklist

- Segments are shown when the group mix differs.
- The sample includes those who dropped out or failed.
- Causal claims have a control group or an experiment.
- Extreme cases are compared with a similar group.
- Skewed data uses the median and shows the distribution.
- Every percentage comes with its sample size.
- Territories are compared with normalized rates.
- The period is complete, or the cut is justified.
- Forecasts show a range, not just a line.

:::callout[Key idea]{type="key"}
A well-designed chart can tell a false story. Before publishing, ask compared with what, with how many cases, what is missing and over which period, and draw uncertainty instead of hiding it.
:::
