---
title: Classification metrics
slug: classification-metrics
objective: Calculate accuracy, precision, recall, and F1 from the confusion matrix and choose the metric by the cost of each error.
minutes: 50
---

## The real-world situation

A digital bank's fraud team presents its new model: "99% accuracy". Yet fraud losses have not gone down, and customer service gets more and more complaints about cards blocked for no reason. The head of risk asks you for an independent evaluation: what the model really detects, how much it bothers good customers, and where to set the blocking threshold.

## The concept

**The confusion matrix.** A binary classifier can be right or wrong in two ways each. Counting them gives the confusion matrix:

| | Predicts positive | Predicts negative |
|---|---|---|
| **Is positive** | True positive (**TP**) | False negative (**FN**) |
| **Is negative** | False positive (**FP**) | True negative (**TN**) |

**The four basic metrics:**

```text
accuracy  = (TP + TN) / total
precision = TP / (TP + FP)   → of what I flagged as positive, how much was?
recall    = TP / (TP + FN)   → of all real positives, how many did I find?
F1        = 2 · precision · recall / (precision + recall)
```

If a denominator is 0, for example because the model never predicts positive, the metric is defined as 0.

**Why accuracy misleads.** With **imbalanced** classes, accuracy rewards always predicting the majority class. With 1% fraud, always saying "not fraud" gives 99% accuracy and a recall of 0.

**The threshold is a business decision.** Models return a **probability**, and you choose the value above which you say "positive". Lowering the threshold raises recall and lowers precision. The right threshold is the one that minimizes the **real cost** of errors. To compare models without fixing a threshold, use the area under the precision-recall curve, which is more informative than the ROC curve when positives are rare.

**Several classes.** In multiclass problems, metrics are computed per class and averaged: the **macro** average treats every class equally; the **weighted** average weighs each class by its frequency.

## Worked example

**Step 1. The data.** 10,000 validation transactions, 100 of them fraudulent. An undetected fraud costs €500 on average, and an unjustified block €5 in manual review and customer annoyance.

**Step 2. Threshold 0.5.** TP = 60, FN = 40, FP = 140, TN = 9,760.

- Accuracy = (60 + 9,760) / 10,000 = **98.2%**, lower than the never-block baseline (99%).
- Precision = 60 / 200 = **30%**. Recall = 60 / 100 = **60%**. F1 = 2 · 0.3 · 0.6 / 0.9 = **0.40**.
- Cost = 40 × 500 + 140 × 5 = **€20,700**.

**Step 3. Threshold 0.3.** TP = 80, FN = 20, FP = 420, TN = 9,480. Precision **16%**, recall **80%**. Cost = 20 × 500 + 420 × 5 = **€12,100**.

**Step 4. Compare with the baseline.** Never blocking costs 100 × 500 = **€50,000**. The model adds a lot of value even though its accuracy is worse than the baseline's.

**Step 5. Decide.** Threshold 0.3 saves €8,600 more than 0.5 per 10,000 transactions, in exchange for more blocks. It is paired with a quick in-app verification to reduce the annoyance of false positives.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Reporting only accuracy with imbalanced classes | The trivial baseline scores almost the same | Precision, recall, F1, and area under the precision-recall curve |
| Using the default 0.5 threshold | Nobody knows why it was chosen | Choose it with the cost of each error |
| Computing metrics on training data | Optimistic figures that do not repeat | Always on validation or test data |
| Confusing precision and recall | Decisions made backwards | Precision looks at alarms; recall, at real cases |
| Averaging classes without saying how | Incomparable multiclass metrics | State whether it is a macro or weighted average |
| Not splitting by segment | One customer group suffers all the blocks | Compute metrics per segment |
| Treating probabilities as exact without checking | Expected costs that do not materialize | Check calibration and recalibrate on validation data |

## Professional judgment

- **Translate errors into money or people.** A false negative and a false positive almost never cost the same.
- **Always compare with the baseline.** A metric only means something against the simplest alternative.
- **Separate choosing a model from choosing a threshold.** First compare models with threshold-independent metrics, then set the threshold with the cost.
- **Check calibration.** If the model says 30% risk, about 30 out of 100 such cases should turn out positive. A well-calibrated probability lets you compute the expected cost and set thresholds with confidence; if it is not calibrated, recalibrate it on validation data.
- **Speak the business's language.** "We catch 8 out of 10 frauds and wrongly block 4 out of 100 customers" is easier to understand than "F1 = 0.27".

## Checklist

- [ ] I computed the confusion matrix on data the model did not see.
- [ ] I compared with the trivial baseline.
- [ ] I report precision, recall, and F1, not just accuracy.
- [ ] I chose the threshold with the real cost of each error type.
- [ ] I reviewed the metrics per segment.
- [ ] I explained the results in business terms.

:::callout[Key idea]{type="key"}
Accuracy misleads when one class dominates. The confusion matrix, precision, and recall show what the model detects and whom it bothers, and the threshold is chosen with the real cost of each error.
:::
