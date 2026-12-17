---
title: How a model learns
slug: how-a-model-learns
objective: Classify a business problem as regression, classification or clustering and identify its features and label.
minutes: 40
---

## Programming rules versus learning from examples

In classic programming you write the rules: "if the amount exceeds 5,000 and the country differs, flag the transaction". In **machine learning** you provide **examples** with their outcome and an algorithm finds the rules for you. It works when the rules are too many or change too often to write by hand: detecting fraud, estimating a house price, recommending products.

## Minimum vocabulary

- **Features:** each example's input data (amount, time, country, customer tenure).
- **Label:** what we want to predict (was it fraud?, how much did it cost?).
- **Model:** the learned function that turns features into a prediction.
- **Training:** the process of adjusting the model to make as few mistakes as possible on the examples.

## The three big types

| Type | Label | Example | Typical algorithms |
|---|---|---|---|
| **Regression** | A number | House price, tomorrow's demand | Linear regression, gradient boosted trees |
| **Classification** | A category | Fraud yes/no, ticket type | Logistic regression, random forest, gradient boosting |
| **Unsupervised** | None | Grouping customers by behavior | k-means, dimensionality reduction |

Regression and classification are **supervised learning**: they need labeled examples. For tabular data, gradient boosted tree models (XGBoost, LightGBM, scikit-learn) remain a very hard benchmark to beat.

## Generalizing is the goal

A model is not useful because it is right on the data it was trained on, but on **new** data. That is why data is split:

- **Training:** to fit the model.
- **Validation:** to compare models and tune hyperparameters.
- **Test:** used **only once** at the end, to estimate real performance.

If the model gets almost everything right in training and fails in validation, it is **overfitting**: it memorized instead of learning.

:::callout[Start with a baseline]{type="tip"}
Before training anything, measure a trivial solution: always predicting the most frequent class or the mean. If your model does not clearly beat it, it adds no value.
:::
