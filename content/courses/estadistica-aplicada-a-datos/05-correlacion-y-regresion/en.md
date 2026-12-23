---
title: Correlation and regression
slug: correlation-and-regression
objective: Evaluate correlations and linear regressions, their residuals and limits, to estimate relationships without extrapolating or confusing cause and effect.
minutes: 50
---

## The real-world situation

Gonzalo, marketing lead at an electronics retail chain, presents a chart with 24 months of data: advertising spend versus sales. The correlation is `r = 0.85`. Gonzalo fits a line and concludes that each euro of advertising generates €3.20 in sales, then proposes tripling the budget from €25,000 to €75,000 a month "to sell €160,000 more." Nobody in the room asks why the highest-spend months coincide with November and December, or what happens beyond the €25,000 that has never been tested.

## The concept

**Correlation.** **Pearson's** coefficient (`r`, from −1 to 1) measures the strength of a **linear** relationship. **Spearman's** uses ranks and captures monotonic relationships even when they are not straight, and it is more resistant to extreme values. Three warnings:

- **`r` only measures linear relationships:** a U-shaped relationship can give `r ≈ 0`.
- **A single extreme point can create or destroy a correlation.** Anscombe's quartet shows four datasets with the same `r` and completely different charts. **Always look at the scatter plot.**
- **Correlation is not causation:** a confounder, such as the season, can move both variables at once.

**Linear regression.** It fits the line `y = a + b·x` that minimizes squared errors.

| Element | What it means |
|---|---|
| Slope `b` | Average change in `y` for each extra unit of `x`, **within the observed range** |
| Intercept `a` | Value of `y` when `x = 0`; often meaningless in practice |
| `R²` | Share of the variability in `y` the model explains (in simple regression, `r²`) |
| Residuals | Difference between observed and predicted; they should look like patternless noise |
| Slope interval | Uncertainty about `b`; if it includes 0, the relationship is unclear |

**Reading residuals.** If residuals form a curve, the relationship is not linear (a log transformation may help). If they grow with `x`, predictions are more uncertain at high values. If they follow a monthly pattern, a variable is missing, such as seasonality.

**Multiple regression.** Adding variables lets you estimate the effect of `x` **holding the others constant**, for example advertising while controlling for the month of the year. It only controls for confounders that are included and well measured, and adding too many variables with little data causes overfitting.

**Extrapolating is dangerous.** A line fitted between €5,000 and €25,000 says nothing reliable about €75,000: returns are usually diminishing.

## Worked example

The data team reviews Gonzalo's analysis:

1. **Scatter and residuals:** residuals are positive in November and December and negative in summer. **Seasonality** is missing.
2. **Multiple regression** with advertising and one variable per month: the slope drops from 3.20 to **€1.40** per euro spent, with a 95% interval from 0.60 to 2.20. Much of the "advertising" effect was Christmas.
3. **Range:** observed spend runs from €5,000 to €25,000. Tripling it is extrapolation. In addition, the highest bands show a smaller slope: diminishing returns.
4. **Proposal:** raise the budget to €32,000 for three months in a random half of the stores and compare with the rest. That measures the causal effect in a range close to the known one.

At €1.40 per euro, the honest estimate for an extra €7,000 is about €9,800 more in sales, with a range from €4,200 to €15,400, and the experiment will confirm whether it holds.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Calculating `r` without looking at the chart | Invented or missed relationships | Always plot the scatter |
| Reading the slope as a causal effect | Investments based on confounders | Control for confounders or experiment |
| Extrapolating beyond the observed range | Groundless predictions | Limit conclusions to the known range |
| Ignoring residuals | Models that fail systematically | Check residuals for patterns |
| Bragging about a high `R²` | Confusing fit with usefulness or causation | Assess prediction error and model logic |
| Adding variables without criteria | Overfitting with little data | Choose variables based on the causal graph |

## Professional judgment

A professional uses regression to **estimate with uncertainty**, not to manufacture certainty. They always start with the chart, review the residuals and present the slope with its interval. They ask which variables could confound the relationship and, when the decision is expensive, propose an experiment instead of relying on observational data. They limit predictions to the observed range and distrust perfectly linear relationships in the real world, where almost everything has diminishing returns. And they communicate in business language: "each extra euro is associated with between €0.60 and €2.20 in sales within the range we know."

## Checklist

- [ ] I looked at the scatter plot before calculating the correlation.
- [ ] I chose Pearson or Spearman according to the shape of the relationship.
- [ ] I reviewed the residuals for patterns.
- [ ] I controlled for relevant confounders or proposed an experiment.
- [ ] I presented the slope with its confidence interval.
- [ ] I limited predictions to the observed range.

:::callout[Key idea]{type="key"}
A high correlation does not license extrapolation or causal claims: look at the chart, check the residuals, control for confounders and present every estimate with its interval.
:::
