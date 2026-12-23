---
title: Distributions, percentiles and outliers
slug: distributions-and-outliers
objective: Diagnose skewness in a dataset and detect outliers using the median, percentiles and the 1.5×IQR rule in Python.
minutes: 50
---

## The real-world situation

The platform team at a payments app celebrates at the weekly meeting: "Average API response time dropped from 480 to 310 ms." That same week, customer support gets twice as many complaints about slow payments. Looking at the data, the explanation appears: the average fell because a few 30-second timeouts disappeared, but the **p95** rose from 900 ms to 2.1 s. One in twenty users was waiting more than twice as long as before. A single number, the mean, told a story opposite to what customers were living.

## The concept

**Why the mean lies in real data.** Most operational metrics, such as response times, purchase amounts, salaries or session lengths, do not follow a symmetric bell curve: they have **long right tails** (positive skew). With 8 requests between 40 and 60 ms and a single 4,500 ms timeout, the **mean** rises to 546 ms, a number no user experienced. The **median** (p50) stays at 52 ms and reflects the typical case, while the **p95** flags the slow tail.

If the distribution is right-skewed, the mean exceeds the median; if it is left-skewed, the opposite happens. Comparing mean and median is the quickest test for a tail before modeling or reporting a metric.

**Robust versus sensitive measures:**

| Dimension | Classic metric (sensitive) | Robust alternative | When to use the classic one |
|---|---|---|---|
| **Center** | Arithmetic mean | Median (p50) or trimmed mean | When the accumulated total matters (revenue, cost) |
| **Spread** | Standard deviation (`σ`) | Interquartile range (`IQR`) or `MAD` | Nearly symmetric data without anomalous extremes |
| **Tail** | Maximum or minimum | Percentiles (`p75`, `p90`, `p95`, `p99`) | Only to detect hard-limit violations |

That is why standards such as **Core Web Vitals** assess real experience at the **p75** (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1) instead of averages: the average hides serious degradations, and the maximum chases one-off cases.

**Quartiles and Tukey's rule.** To isolate outliers without assuming normality, the sorted data is split with the quartiles `Q1` (p25), `Q2` (median) and `Q3` (p75). The **interquartile range** (`IQR = Q3 − Q1`) measures the width of the middle 50%. Under Tukey's rule, a value is a **mild outlier** if it is strictly below `Q1 − 1.5 × IQR` or above `Q3 + 1.5 × IQR`; `3 × IQR` marks extreme outliers.

```python
import statistics

latencies = [42, 45, 48, 50, 52, 55, 58, 60, 4500]
q1, median, q3 = statistics.quantiles(latencies, n=4, method="inclusive")
iqr = q3 - q1
lower_fence = q1 - 1.5 * iqr
upper_fence = q3 + 1.5 * iqr
outliers = [x for x in latencies if x < lower_fence or x > upper_fence]
```

With `method="inclusive"`, `statistics.quantiles` interpolates linearly at position `p × (n − 1)`, the same convention NumPy, pandas and R use by default.

## Worked example

With the nine latencies above: `Q1 = 48`, median `= 52`, `Q3 = 58`, so `IQR = 10`. The fences sit at `48 − 15 = 33` and `58 + 15 = 73`. Only 4500 falls outside: it is an outlier. The mean with it is 546 ms; without it, 51 ms. The median barely changes: 52 versus 51 ms.

The platform team applies this analysis to its real data and does not delete the timeouts: it **classifies** them. It discovers they are requests to a single banking provider that is slow to respond. It decides three things: the dashboard will show p50, p95 and p99 instead of the mean; timeouts will be treated as incidents with their own indicator; and the mean is kept only for server capacity planning, where the total matters.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Deleting everything outside `1.5 × IQR` | The signal is destroyed: fraud, VIP customers or outages | Classify before acting |
| Applying `mean ± 3σ` to highly skewed data | The extreme inflates the mean and deviation and masks itself | `IQR` fences or a `MAD`-based Z-score |
| Reporting only the mean of a tailed metric | Decisions contrary to real experience | Median and percentiles alongside the mean |
| Setting alerts on the maximum | Alarms for one-off cases | Alerts on p95 or p99 |
| Comparing percentiles computed with different methods | Differences that do not exist | Use the same method in every report |

## Professional judgment

Faced with an outlier, a professional asks **where it comes from** before deciding what to do with it. If it is a measurement error, they fix it and document it. If it is a different segment, such as wholesale customers mixed with retail ones, they analyze it separately. If it is a natural, legitimate tail, they use the median, percentiles or a log transformation. The mean is still essential when **totals** are needed: monthly billing, compute consumption or electricity spend are calculated as `n × mean`. That is why good practice is to present the mean for planning and pair it with the median, `IQR` and p95 to describe real experience. And it always pays to **look at the distribution** with a histogram or box plot before summarizing it in one number.

## Checklist

- [ ] I compared mean and median to detect skew.
- [ ] I calculated quartiles, `IQR` and Tukey fences with a documented method.
- [ ] I classified each outlier: error, different segment or legitimate tail.
- [ ] I did not delete extreme values without justifying and documenting it.
- [ ] I reported percentiles (p50, p95) alongside the mean.
- [ ] I reviewed a histogram or box plot before summarizing.

:::callout[Key idea]{type="key"}
In tailed data, the mean tells one story and the median another: summarize with percentiles, detect outliers with Tukey's rule and classify them before deleting anything.
:::
