---
title: Regression and forecasting metrics
slug: regression-and-forecasting-metrics
objective: Calculate MAE, RMSE, bias, MAPE, and WAPE for a regression model and choose the metric by the cost of the error.
minutes: 55
---

## The real-world situation

A supermarket chain forecasts daily sales of every product in every store to decide its orders. The data team presents a new model with a "9% MAPE", but buyers complain about stockouts on weekends and fruit thrown away on Mondays. On top of that, the report silently excludes products that sell nothing on some days. You are asked to review how the model is measured before rolling it out to 300 stores.

## The concept

In regression, each prediction has an **error** `e = prediction − actual`. Metrics summarize those errors in different ways:

| Metric | Formula | What it says | Watch out for |
|---|---|---|---|
| **MAE** | mean of `|e|` | Typical error in the same units | Treats large and small errors equally |
| **RMSE** | square root of the mean of `e²` | Penalizes large errors more | Very sensitive to outliers |
| **Bias** | mean of `e` | Whether the model systematically overestimates (+) or underestimates (−) | Opposite errors cancel out |
| **MAPE** | mean of `|e| ÷ |actual|` × 100 | Relative error as a percentage | Undefined when actual is 0, and harsh on small volumes |
| **WAPE** | `Σ|e| ÷ Σ|actual|` × 100 | Relative error weighted by volume | Hides small products with large errors |

Four ideas for using them well:

- **MAE and RMSE together.** If RMSE is much higher than MAE, a few very large errors deserve investigation.
- **Bias matters even when MAE is low.** A model that always underestimates a little causes constant stockouts.
- **MAPE misleads with zeros and low volumes.** With actual sales of 1 unit, predicting 2 is a 100% error. If there are zeros, exclude them and say so, or use WAPE.
- **Compare with a naive forecast**, such as "the same as the same weekday last week". If the model does not beat it, it adds no value.

When cost is **asymmetric**, for example when a stockout costs more than waste, you can train for a quantile instead of the mean. That gives you, for example, the forecast that covers demand on 80% of days.

## Worked example

**Step 1. Data.** A product's actual sales over five days: `[3, 7, 0, 12, 5]`. The model's forecast: `[2.5, 8, 1, 10, 5]`. Errors: `[−0.5, 1, 1, −2, 0]`.

**Step 2. Absolute metrics.** MAE = (0.5 + 1 + 1 + 2 + 0) / 5 = **0.9** units. RMSE = √((0.25 + 1 + 1 + 4 + 0) / 5) = √1.25 ≈ **1.118**. Bias = −0.5 / 5 = **−0.1**: it slightly underestimates.

**Step 3. Relative metrics.** MAPE cannot use the day with 0 sales. Over the other four days it is (0.5/3 + 1/7 + 2/12 + 0/5) / 4 × 100 ≈ **11.9%**, and the report must state that it excludes **1 day**. WAPE = 4.5 / 27 × 100 ≈ **16.67%** includes every day.

**Step 4. Baseline.** The naive forecast `[5, 5, 2, 8, 4]` has an MAE of **2.2**. The model cuts the typical error by more than half.

**Step 5. Outliers.** For another product selling 100 a day, three days are forecast almost perfectly and one is predicted as 120. MAE = 5.5, but RMSE ≈ 10.0: almost double. That day was a holiday the model did not know about, so the holiday calendar is added as a feature.

**Step 6. Report for buyers.** WAPE per product family, bias by weekday to explain the weekend stockouts, and a comparison with the naive forecast.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| MAPE with zero-sales days | Divisions by zero or silent exclusions | Exclude and count the zeros, or use WAPE |
| Looking only at MAE | Stockouts despite a low average error | Add bias, per segment and day |
| Ignoring RMSE | Huge one-off errors go unnoticed | Compare RMSE with MAE and investigate outliers |
| Not comparing with a naive forecast | A complex model that does not beat the trivial one | Always report the baseline |
| One global metric for the whole catalog | Key products with serious errors hidden | Metrics by family, store, and horizon |
| Optimizing the mean when cost is asymmetric | Always short of stock, or always overstocked | Quantile forecasts based on cost |

## Professional judgment

- **Choose the metric by cost.** If large errors are disproportionately expensive, look at RMSE. If the typical error matters, MAE. If many products are aggregated, WAPE.
- **Always in business units.** "We miss by 0.9 units a day" is easier to understand than any acronym.
- **Validate over time.** In forecasting, you train on the past and evaluate on the future, never mixing dates.
- **Be transparent about exclusions.** Any filter, such as zeros or new products, must appear in the report.

## Checklist

- [ ] I compute MAE, RMSE, and bias in business units.
- [ ] I handle actual values equal to zero explicitly.
- [ ] I use WAPE for volume-aggregated results.
- [ ] I compare with a naive forecast.
- [ ] I break metrics down by segment, day, and horizon.
- [ ] I chose the main metric based on the real cost of the error.

:::callout[Key idea]{type="key"}
No regression metric tells the whole story. MAE gives the typical error, RMSE exposes large errors, bias reveals whether you always fall short or overshoot, and WAPE survives the zeros that break MAPE. Choose by the cost of the error and always compare with the baseline.
:::
