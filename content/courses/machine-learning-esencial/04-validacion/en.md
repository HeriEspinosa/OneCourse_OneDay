---
title: Validation and data leakage
slug: validation-and-data-leakage
objective: Design a model's validation with proper splits, cross-validation, and checks against data leakage.
minutes: 55
---

## The real-world situation

A telecom operator wants to predict which customers will cancel next month so it can offer them a promotion. The team's first model reaches an AUC of 0.99, and leadership is already talking about presenting it to the board. You have data from January 2024 to October 2026, and 6% of customers cancel each month. Before anyone promises anything, you are asked to confirm that this result will hold in production.

## The concept

**Data leakage:** during training, the model sees information it **will not have** at prediction time. Metrics look spectacular, and the model fails in production.

| Leakage | Example |
|---|---|
| **Target** | Using "calls to the cancellations department", which only exist once the customer has decided to leave |
| **Temporal** | Randomly mixing months from 2024 and 2026: the model "sees the future" when predicting the past |
| **Preprocessing** | Filling nulls, scaling, or encoding with statistics from **all** the data before splitting |
| **Entity** | The same customer or patient in both training and validation |

The question for each feature is: **"will I know this value at the exact moment I have to predict?"**

**Splits depending on the data:**

- **Stratified random:** for independent examples, keeping the proportion of each class.
- **Temporal:** for anything that evolves over time. Train on the past and validate on the following period.
- **Grouped:** all records of the same customer, patient, or store go to the same side.

**Cross-validation.** With *k* folds, you train *k* times, leaving out a different part each time, and average the results. It gives a more stable estimate and shows the **variation** between folds. It must respect the data's structure: stratified, grouped, or temporal, always validating on later periods. Cross-validation **does not detect leakage**: if the leaking feature is in every fold, every fold will show spectacular results.

**Preprocessing goes inside validation.** A pipeline chains preprocessing and model so that each step is fitted **only on the training data** of each fold. Hyperparameters are tuned on validation, and the test set is used only once at the end.

## Worked example

**Step 1. Be suspicious.** An AUC of 0.99 on a hard problem is an alarm. The most important feature is `calls_to_cancellations_department`: target leakage. It is removed, and every other feature is checked against the key question. AUC drops to **0.81**.

**Step 2. Temporal split.** Train on January 2024 to June 2026 and validate on July to October 2026. Temporal cross-validation, with four successive cutoffs, gives an AUC of **0.80 ± 0.02**. With a random split it was 0.83: that difference was the future leaking in.

**Step 3. Leak-free preprocessing.** The encoding of the plan by its average cancellation rate was computed on all the data. It moves into the pipeline so it only uses the training period of each cutoff.

**Step 4. A metric for the decision.** Marketing can call 2,000 customers a month. The promotion costs $15, and losing a customer costs $400. Customers are ranked by probability, and precision is measured on the top 2,000. With **25%** precision, there are 500 potential cancellations on the list. If the promotion retains one in five, 100 customers are saved, that is, $40,000, against $30,000 in cost.

**Step 5. Communicate with ranges.** The benefit depends on the promotion's real effectiveness, which nobody knows yet. A pilot with a control group is proposed to measure it.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Celebrating an almost perfect result | AUC of 0.99 on the first attempt | Review feature importance and feature availability |
| A random split on temporal data | Validation far exceeds the pilot | Temporal split and temporal cross-validation |
| Preprocessing before splitting | Small gains that do not repeat | Preprocessing inside a pipeline |
| The same customer on both sides | Results inflated by memorization | A split grouped by entity |
| Tuning while looking at the test set | The test set stops being independent | Tune on validation; test once |
| Communicating a single number | Promises that are not kept | A range of variation and explicit assumptions |

## Professional judgment

- **Validate the way you will use the model.** The split must mimic the real prediction situation: with which data and at what moment.
- **Distrust the spectacular.** Results that are too good are investigated before they are presented.
- **Measure variation, not just the mean.** A model that swings a lot between periods is a risk even if its mean is good.
- **Close the loop with an experiment.** Validation estimates; a pilot with a control group measures the real impact.

## Checklist

- [ ] I checked every feature with the question "will I know it at prediction time?".
- [ ] The split respects time and entities.
- [ ] Cross-validation respects the data's structure.
- [ ] All preprocessing is fitted inside each fold.
- [ ] The test set was used only once.
- [ ] I communicated the result with its variation and assumptions.

:::callout[Key idea]{type="key"}
A validation is only worth something if it mimics how the model will be used: no information from the future, splits that respect time and entities, and preprocessing inside each fold. A result that is too good is almost always leakage.
:::
