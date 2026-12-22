---
title: Model interpretability and fairness
slug: interpretability-and-fairness
objective: Explain a model's predictions with permutation importance and SHAP values and measure its fairness by group.
minutes: 55
---

## The real-world situation

A bank uses a gradient boosting model to decide personal loans. A customer whose loan was denied files a complaint and asks why. At the same time, the risk team notices that applications from some neighborhoods are rejected far more often than others. Credit scoring is a high-risk use case under the AI Act, and the GDPR gives people the right to contest automated decisions. You are asked to explain the model, case by case and overall, and to check whether it treats every group fairly.

## The concept

**Global and local explanations.** A **global** explanation says which features weigh most in the model overall. A **local** one explains why the model gave a specific prediction.

**Permutation importance (global).** You randomly shuffle one feature in the validation data and measure how much the metric gets worse. If it barely changes, the model does not depend on it. It works with any model. Its limit: when two features are highly correlated, they split the importance and both look less relevant.

**SHAP values (local and global).** Based on Shapley values from game theory, they split the prediction among the features. Each value says how much a feature pushes the prediction relative to the **base value**, the average prediction. Their key property is that they are **additive**: `base value + Σ SHAP = prediction`. For tree models there is a fast, exact computation, and adding up the absolute values over many cases gives a global view.

**What they do not do.** They explain the **model**, not the world: they do not indicate causes. And a convincing explanation does not prove the model is fair.

**Fairness by group.** There are several common metrics, and they cannot all be met at once when groups have different real rates:

| Metric | Compares across groups | Question |
|---|---|---|
| **Selection parity** | Approval rate | Are they approved in the same proportion? |
| **Equal opportunity** | True positive rate | Are those who would repay approved equally? |
| **Equalized odds** | True and false positives | Is it right and wrong equally often? |
| **Calibration** | Probability versus reality | Does a 20% risk mean the same in each group? |

A common reference is the **four-fifths rule**: a selection-rate ratio below 0.8 deserves investigation. Removing the protected attribute **is not enough**, because other features, such as the postal code, can act as proxies. To measure fairness you need to know the group, with a legal basis and only for auditing.

## Worked example

**Step 1. Local explanation.** The average default probability is **10%** (the base value), and the customer's is **34%**. The SHAP values in probability points are: debt-to-income ratio of 55%, **+15**; two missed payments in the last 12 months, **+8**; four months in her current job, **+4**; customer for eight years, **−3**. Check: 10 + 15 + 8 + 4 − 3 = **34**.

**Step 2. Explanation for the customer.** "The main factors were your level of debt relative to your income and recent missed payments. You can provide additional information or request a review by a person."

**Step 3. Global view.** Permutation importance ranks the debt-to-income ratio first and, surprisingly, the **postal code** fourth.

**Step 4. Fairness audit.** 62% of group A's applications are approved versus 45% of group B's: a ratio of 45 / 62 ≈ **0.73**, below 0.8. Among those who would have repaid, 85% of group A are approved versus 70% of group B: a 15-point equal opportunity gap.

**Step 5. Mitigate and measure again.** The postal code was acting as a proxy for the group. It is replaced with direct solvency features, the model is retrained, and fairness is measured again: the gap drops to 4 points with no relevant loss of AUC. Everything is documented, and per-group measurement joins the monthly monitoring.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Reading SHAP as causality | "Changing the postal code lowers risk" | Explain the model, not the world |
| Importance computed on training data | Overfitted features look key | Compute it on validation |
| Ignoring correlated features | Split importances that mislead | Group correlated features when interpreting |
| Removing the protected attribute and calling bias solved | Group gaps that persist | Measure by group and look for proxies |
| A single fairness metric with no justification | Unexplained conflicts with other metrics | Choose by context and document it |
| Technical explanations for the customer | SHAP values nobody understands | Main reasons in plain language and a path to human review |

## Professional judgment

- **Explain to each audience what it needs.** The regulator wants method and evidence; the customer, clear reasons and how to appeal; the team, where the model fails.
- **Fairness is measured, not assumed.** Without per-group metrics you cannot claim a model is fair.
- **Choose the fairness metric by context.** In lending, equal opportunity and calibration usually weigh more; document why.
- **Monitor fairness too.** Data drift can reopen gaps that had been closed.

## Checklist

- [ ] I computed permutation importance on validation data.
- [ ] I can explain any prediction with SHAP values and check that they add up to the prediction.
- [ ] I do not present explanations as causes.
- [ ] I measured approval and true positive rates by group.
- [ ] I looked for proxies of protected attributes.
- [ ] I documented the chosen fairness metric and monitor it in production.

:::callout[Key idea]{type="key"}
Permutation importance shows what the model relies on, and SHAP values explain each prediction by adding contributions to the base value. Neither indicates causes or guarantees fairness: fairness is measured by group, investigated through its proxies, and watched in production.
:::
