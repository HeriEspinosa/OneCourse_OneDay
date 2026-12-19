---
title: Distributions, percentiles and outliers
slug: distributions-and-outliers
objective: Diagnose skewness in a dataset and detect outliers using the median, percentiles and the 1.5×IQR rule in Python.
minutes: 45
---

## Why the mean misleads on real data

Most operational metrics—API response times, order values, salaries or session lengths—do not follow a symmetric bell curve: they have **heavy right tails** (positive skew). Picture 9 requests finishing in 40–60 ms and a single 4,500 ms timeout. The **mean** jumps to 495 ms, a latency no user actually experienced. The **median** (p50) stays at 50 ms to describe the typical request, while **p95** surfaces the slow tail.

In a right-skewed distribution the mean sits above the median; in a left-skewed one it sits below. Comparing mean and median side by side is the fastest check for tail skew before modeling or reporting a KPI.

## Robust vs. non-robust measures

Picking the wrong summary hides outages or triggers false alarms. This table contrasts metrics that break under extreme values with robust alternatives:

| Dimension | Classical metric (sensitive) | Robust alternative | When the classical one fits |
|---|---|---|---|
| **Center** | Arithmetic mean | Median (p50) or trimmed mean | When additive totals matter (revenue, total cost) |
| **Spread** | Standard deviation (`σ`) | Interquartile range (`IQR`) or `MAD` | Nearly symmetric data without extreme spikes |
| **Tail** | Maximum or minimum | Percentiles (`p75`, `p90`, `p95`, `p99`) | Hard safety bounds or strict SLA violations |

That is why performance benchmarks such as **Google Core Web Vitals** evaluate field experience at the **p75** percentile in CrUX (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1) rather than averages: means mask severe slowdowns while maxima chase one-off glitches.

## Quartiles and Tukey's 1.5×IQR rule

To flag outliers without assuming normality, split the sorted data into quarters with `Q1` (p25), `Q2` (median, p50) and `Q3` (p75). The **interquartile range** captures the width of the middle 50%:

```python
import statistics

latencies = [42, 45, 48, 50, 52, 55, 58, 60, 4500]
q1, median, q3 = statistics.quantiles(latencies, n=4, method="inclusive")
iqr = q3 - q1
lower_fence = q1 - 1.5 * iqr
upper_fence = q3 + 1.5 * iqr
outliers = [x for x in latencies if x < lower_fence or x > upper_fence]
```

With `method="inclusive"`, `statistics.quantiles` performs exact linear interpolation at position `p × (n − 1)` (the same Type 7 convention used by default in NumPy, pandas and R). Any observation strictly below `Q1 − 1.5 × IQR` or strictly above `Q3 + 1.5 × IQR` is flagged as a **mild outlier** under Tukey's rule (with `3 × IQR` marking extreme outliers).

## Common antipatterns with outliers

- **✗ Deleting every point outside `1.5 × IQR` automatically.** Extreme points can signal fraud, enterprise whale accounts or a real production failure; blind removal erases business signal.
- **✓ Classify before acting.** Separate instrumentation bugs (fix and log), distinct customer segments (model separately) and genuine heavy tails (summarize with medians, percentiles or a log transform).
- **✗ Applying `mean ± 3σ` to heavily skewed data.** The outlier itself inflates both the mean and standard deviation, masking itself from detection.
- **✓ Use `IQR` fences or a `MAD`-based modified z-score** whenever the distribution is skewed.

:::callout[When the mean still matters]{type="key"}
Whenever you need additive totals—monthly revenue (`n × mean`), total compute consumption or total energy spend—the mean is irreplaceable. Report the mean for budgeting and capacity planning, and pair it with median, `IQR` and `p95` to reflect real user experience.
:::
