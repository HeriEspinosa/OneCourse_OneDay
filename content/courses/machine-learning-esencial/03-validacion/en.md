---
title: Validation and data leakage
slug: validation-and-data-leakage
objective: Design a model's validation with proper splits, cross-validation and checks against data leakage.
minutes: 45
---

## The bug that makes a useless model shine

**Data leakage** happens when the model sees during training information it **will not have** at prediction time. Metrics look spectacular and the model fails in production.

| Leakage | Example |
|---|---|
| **Target** | To predict whether a customer will cancel, using "cancellation reason" or "cancellation date" |
| **Temporal** | Randomly mixing 2024 and 2026 data: the model "sees the future" when predicting the past |
| **Preprocessing** | Computing the mean to fill nulls or to scale using **all** the data before splitting |
| **Entity** | Images of the same patient in both training and validation |

The key question for each feature: **"will I know this value at the exact moment I have to predict?"**. If not, it goes.

## Proper splits

- **Stratified random:** for independent data, keeping each class's proportion in each part.
- **Temporal:** for anything that evolves over time (demand, fraud, churn). Train on the past and validate on the following period.
- **Grouped:** all records of the same customer or patient go to the same side.

## Cross-validation

With little data, a single split is noisy. **k-fold cross-validation** splits the data into *k* parts, trains *k* times leaving out a different part each time and averages the results. It gives a more stable estimate and an idea of the variation between splits. For time series there is a variant that always validates on later periods.

## Pipelines: preprocessing inside validation

In scikit-learn, a `Pipeline` chains preprocessing and model so each step is **fitted only on the training data** of each split. It is the simplest way to avoid preprocessing leakage.

:::callout[If it is too good to be true…]{type="warning"}
A 99% AUC on the first try in a hard problem is almost always leakage. Check which features matter most: they usually give away the value that should not be there.
:::
