---
title: Classification metrics
slug: classification-metrics
objective: Calculate accuracy, precision, recall and F1 from the confusion matrix and choose the metric by the cost of each error.
minutes: 50
---

## The confusion matrix

A binary classifier (is it fraud?) can be right or wrong in two ways each time. Counting them gives the **confusion matrix**:

| | Predicts positive | Predicts negative |
|---|---|---|
| **Is positive** | True positive (**TP**) | False negative (**FN**) |
| **Is negative** | False positive (**FP**) | True negative (**TN**) |

## The four metrics

```text
accuracy  = (TP + TN) / total
precision = TP / (TP + FP)     → of what I flagged as positive, how much was?
recall    = TP / (TP + FN)     → of all real positives, how many did I find?
F1        = 2 · precision · recall / (precision + recall)
```

If a denominator is 0 (for example, the model never predicts positive), the metric is defined as 0.

## Why accuracy misleads

If 1% of transactions are fraud, a model that **always** says "not fraud" is 99% accurate and does not catch a single fraud: its recall is 0. With **imbalanced** classes, look at precision, recall and F1, or the area under the precision-recall curve.

## Choosing by the cost of the error

- **Medical screening:** a false negative (missing the disease) is very serious → prioritize **recall**.
- **Spam filter:** a false positive (sending a customer's email to spam) is very annoying → prioritize **precision**.
- **F1** balances both when the two errors matter similarly.

## The threshold is a decision too

Most models return a **probability** (0.73 of being fraud) and you choose the **threshold** above which you say "positive". Lowering the threshold raises recall and lowers precision; raising it does the opposite. The threshold is a business decision, not a technical detail: choose it with the real cost of each type of error.

:::callout[Always on the validation set]{type="warning"}
Metrics calculated on the training data are optimistic by definition. Calculate them on data the model has not seen.
:::
