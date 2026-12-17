---
title: MLOps and LLMOps
slug: mlops-and-llmops
objective: Plan a model's lifecycle with versioning, a registry, evaluation gates, gradual rollout and rollback.
minutes: 45
---

## DevOps plus data and models

In a regular application you version code. In an AI system behavior depends on **four** things, and all of them must be versioned together:

| Artifact | Why version it |
|---|---|
| **Code** | Preprocessing, training, serving |
| **Data** | The same code with other data produces another model |
| **Model** | Trained weights or a provider model's exact version |
| **Prompts and configuration** | In an LLM, changing a sentence changes the answers |

If you cannot say "the version in production is model 14, trained on the 2026-11-30 data with commit a1b2c3 and prompt v7", you cannot reproduce or debug a problem.

## The cycle

1. **Experiment tracking:** each training run records parameters, data, metrics and artifacts (tools such as MLflow).
2. **Model registry:** the candidate model is stored with its version, its metrics and its status (testing, production, retired).
3. **Reproducible pipeline:** automated training and evaluation, not a notebook run by hand.
4. **Evaluation gate in CI:** the candidate must beat the current model on the evaluation set and not get worse on safety or fairness.
5. **Gradual rollout:**
   - **Shadow:** the new model receives real traffic, but its answers are not shown; they are only compared.
   - **Canary:** a small percentage of users gets it while metrics are watched.
   - **A/B:** both versions are compared on a business metric.
6. **Immediate rollback** if something gets worse, as with any deployment.
7. **Retraining**, scheduled or triggered by drift detected in monitoring.

## LLMOps specifics

- Pin the provider model's **exact version**; "latest" aliases can change behavior without notice.
- Version **prompts** like code, with review and evaluation.
- Watch the **cost** per task, not just quality.
- Prepare a **fallback model** in case the provider fails or retires a version.

:::callout[A notebook is not a system]{type="warning"}
A model trained by hand in a notebook, without versioned data or a pipeline, cannot be safely reproduced, audited or retrained. It is technical debt from day one.
:::
