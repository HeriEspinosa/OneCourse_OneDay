---
title: How a model learns
slug: how-a-model-learns
objective: Classify a business problem as regression, classification, or clustering and identify its features and label.
minutes: 50
---

## The real-world situation

You join a video subscription platform as a data scientist. At your first meeting, product brings a list of ideas: "predict who will cancel", "estimate how many users will log in on Saturday", "group customers for campaigns", "detect shared accounts", and "calculate the VAT on each invoice with AI". Everyone talks about "putting in a model". Your first job is to frame each problem properly: whether it needs machine learning, of which type, what is predicted, and with what data.

## The concept

**Rules versus examples.** In classic programming, you write the rules. In **machine learning**, you provide **examples with their outcome**, and an algorithm finds the pattern. It pays off when the rules are too many or change often, there is enough historical data, and some error is tolerable. If the rule is known and exact, such as applying a tax, you do not need a model.

**Minimum vocabulary:**

- **Features:** the input data for each example.
- **Label:** what you want to predict.
- **Model:** the learned function that turns features into a prediction.
- **Training** and **inference:** fitting the model with examples and using it on new cases.

**The main problem types:**

| Type | Label | Example | Typical algorithms |
|---|---|---|---|
| **Regression** | A number | Users logged in on Saturday | Linear regression, gradient boosting |
| Binary or multiclass **classification** | A category | Cancel or not; incident type | Logistic regression, random forest, gradient boosting |
| **Clustering** | None | Customer segments | k-means, hierarchical clustering |
| **Anomaly detection** | None or almost none | Accounts with impossible usage | Isolation forest, statistical rules |

Regression and classification are **supervised learning**: they need labeled examples. For tabular data, boosted tree models remain the reference to beat. For free text, an LLM can classify without training as a first approach.

**Framing the problem properly** requires defining:

1. The **business decision** that will use the prediction.
2. The **unit**: what one row is (a customer at the start of each month, a transaction).
3. The **label with a horizon**: "cancels in the next 30 days", not just "cancels".
4. The **features available at prediction time**, never information from the future.

**Generalizing is the goal.** A model is useful if it gets **new** data right. That is why data is split into **training**, **validation** (to compare models and tune), and **test**, which is used only once at the end. If it scores high on training and low on validation, it is **overfitting**. If it fails on both, it is **underfitting**.

## Worked example

**Step 1. Decision.** Offer a retention discount to the customers most at risk of canceling.

**Step 2. Unit and label.** One row per customer active on the 1st of each month. The label is whether they cancel in the next 30 days, so it is **binary classification**.

**Step 3. Features.** Tenure, hours of use in the last four weeks, change in usage versus the previous month, open incidents, plan, and payment method. The cancellation date and reason are excluded, because they only exist after the outcome.

**Step 4. Data and baseline.** 24 months × 80,000 customers give 1.9 million rows, with 8% cancellations. Always predicting "does not cancel" gives 92% accuracy and catches no cancellations. A simple rule ("usage dropped more than 50%") catches 35% of cancellations.

**Step 5. The rest of the list.** Saturday users are **regression**. Campaign segments are **clustering**. Shared accounts are **anomaly detection**, because there are almost no labeled examples. VAT is a **rule**: it does not need machine learning.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Using machine learning for known rules | A model trying to learn an exact calculation | Program the rule |
| A label with no horizon | Nobody knows when the prediction should happen | Define a time window and a unit |
| Features from the future | Excellent results that collapse in production | Use only what is available at prediction time |
| Looking only at accuracy with imbalanced classes | The baseline's "free" 92% | Compare with the baseline and use suitable metrics |
| Tuning while looking at the test set | The test set stops being independent | Tune on validation; test only once |
| Starting with the most complex model | Weeks of work without knowing if it adds value | Baseline, then simple models, then complex ones |

## Professional judgment

- **The problem before the algorithm.** No model fixes a badly defined label.
- **Always a baseline.** If the model does not clearly beat it, it adds no value.
- **Think about the decision.** A prediction is only worth something if someone acts on it and the benefit exceeds the cost of being wrong.
- **Data rules.** The quality, quantity, and representativeness of the examples matter more than the choice of algorithm.

## Checklist

- [ ] I know whether the problem needs machine learning or a rule is enough.
- [ ] I identified the type: regression, classification, clustering, or anomalies.
- [ ] I defined the unit, the label, and its time horizon.
- [ ] Every feature exists at prediction time.
- [ ] I separated training, validation, and test data.
- [ ] I measured a baseline before training models.

:::callout[Key idea]{type="key"}
A model learns patterns from labeled examples to generalize to new cases. Before choosing an algorithm, define the decision, the unit, the label with its horizon, and the features available at prediction time, and measure a baseline.
:::
