---
title: Decision trees and gradient boosting
slug: trees-and-gradient-boosting
objective: Configure a gradient boosting model for tabular data and control its overfitting with validation and early stopping.
minutes: 55
---

## The real-world situation

A fashion marketplace wants to predict which orders will be returned so it can adjust stock and reverse logistics. A colleague has spent two weeks training a deep neural network on the orders table (price, size, category, seller, customer history) and has reached an AUC of 0.71. Your manager asks you for a second opinion before investing more time: is this the right model for this data?

## The concept

**Decision tree.** It splits the data with questions about the features ("price > 80?", "category = shoes?") and at each step picks the split that best separates the outcomes. Each leaf gives a prediction. It is easy to interpret, but a deep tree memorizes the data and **overfits**.

**Combining many trees:**

- **Random forest** (bagging): trains many trees **in parallel**, each on a sample drawn with replacement and a subset of features, and averages their predictions. It reduces the variance of a single tree.
- **Gradient boosting:** adds trees **in sequence**. Each new tree learns the **errors** (the gradient of the loss) of the current ensemble, and its contribution is multiplied by a **learning rate**. Many small trees gradually correct what the previous ones missed.

The reference implementations are XGBoost, LightGBM, CatBoost, and scikit-learn's `HistGradientBoosting`. They work so well on **tabular data** because they mix numeric and categorical features without scaling, handle nulls, and capture non-linear interactions.

**The hyperparameters that matter:**

| Hyperparameter | Effect |
|---|---|
| Learning rate | Lower: more trees needed and usually better generalization |
| Number of trees | Set with **early stopping**: training stops when the validation metric has not improved for N rounds |
| Depth or leaves per tree | Shallow trees (3 to 8 levels) avoid overfitting |
| Minimum examples per leaf | Prevents leaves based on very few cases |
| Row and column subsampling | Adds randomness and reduces overfitting |

Two important limits: trees **do not extrapolate** beyond the range of values seen in training, and gain-based feature importance **does not indicate causality**.

## Worked example

**Step 1. Boosting by hand.** Three orders with actual amounts of 200, 300, and 400. The initial prediction is the mean, 300, and the residuals are `[−100, 0, 100]`. The first tree learns those residuals. With a learning rate of 0.1, predictions become `[290, 300, 310]` and residuals `[−90, 0, 90]`. Each round corrects 10% of the remaining error: after two rounds, `[281, 300, 319]`.

**Step 2. Marketplace baseline.** A logistic regression gives an AUC of **0.74**. LightGBM with default values and early stopping, in one afternoon, gives **0.79**.

**Step 3. Tuning.** At learning rate 0.05, early stopping picks **640 trees**. At 0.3 it stops at 90, but with a worse result. Depths from 4 to 8 and a minimum of 50 orders per leaf are tried. The seller, with 5,000 distinct values, is handled as a native categorical instead of creating 5,000 columns. Result on temporal validation: **0.81**.

**Step 4. Check the limits.** Prices in the new collection exceed any price in the history. Because trees do not extrapolate, the price relative to its category is used instead of the absolute price.

**Step 5. Conclusion.** For this table, gradient boosting beats the neural network (0.81 versus 0.71) with a fraction of the effort. The network would make sense if the model also used the garment photos.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Thousands of trees without early stopping | Validation gets worse while training improves | Early stopping on a validation set |
| Very deep trees | A large gap between training and validation | Limit depth or leaves and require a minimum per leaf |
| One-hot encoding categories with thousands of values | Huge, slow tables | Native categoricals or encoding inside validation |
| Reading gain importance as cause | "The seller causes returns" | Use permutation or SHAP, and do not talk about causes |
| Expecting extrapolation | Flat predictions outside the historical range | Relative features, trends, or retraining |
| Starting with a neural network on tabular data | Weeks of tuning without beating the baseline | Gradient boosting as the first reference |

## Professional judgment

- **Gradient boosting is the reference for tabular data.** Start with default values and early stopping before trying anything more complex.
- **Tune few parameters, methodically.** Learning rate, depth, minimum per leaf, and subsampling explain almost all of the gain.
- **Validation decides.** Every tuning decision is made on validation that respects time, never on the test set.
- **Know the limits.** Trees do not extrapolate, and their importances are not causes.

## Checklist

- [ ] I measured a simple baseline before gradient boosting.
- [ ] I use early stopping with a validation set.
- [ ] I limited depth and the minimum examples per leaf.
- [ ] I handled high-cardinality categoricals without exploding the column count.
- [ ] I checked whether the model will have to predict outside the historical range.
- [ ] I do not read feature importance as causality.

:::callout[Key idea]{type="key"}
Gradient boosting adds small trees that gradually correct the errors of the previous ones. With early stopping and a few well-tuned hyperparameters, it is the reference to beat on tabular data, as long as you remember it does not extrapolate.
:::
