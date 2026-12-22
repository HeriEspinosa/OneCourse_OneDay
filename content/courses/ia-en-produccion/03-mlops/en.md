---
title: MLOps and LLMOps
slug: mlops-and-llmops
objective: Plan a model's lifecycle with versioning, a registry, evaluation gates, gradual rollout, and rollback.
minutes: 50
---

## The real-world situation

You work at a logistics company. Its **estimated delivery time** model was trained a year ago in the notebook of a data scientist who has since left. Nobody knows which data or which code version produced it. On top of that, the LLM assistant that answers "where is my order?" started inventing dates on Tuesday: someone edited the prompt directly in production, and the provider changed the model behind the alias you use. Leadership wants to update the delivery model before the holiday season without repeating the disaster. Designing the lifecycle is your job.

## The concept

In a regular application you version the code. In an AI system, behavior depends on **four** artifacts, and all of them must be versioned together:

| Artifact | Why version it |
|---|---|
| **Code** | Preprocessing, training, and serving |
| **Data** | The same code with different data produces a different model |
| **Model** | Trained weights or the exact snapshot of a provider's model |
| **Prompts and configuration** | In an LLM, changing one sentence changes the answers |

The **MLOps** cycle turns a notebook into a system:

1. **Experiment tracking.** Each training run records parameters, data, metrics, and artifacts, with tools such as MLflow.
2. **Reproducible pipeline.** Extract versioned data, validate its schema and quality, train, evaluate, and register, all automated.
3. **Model registry.** Each version is stored with its metrics and lineage. An **alias** such as `champion` marks the one in production and lets you roll back in seconds.
4. **Evaluation gate in CI.** The candidate must match or beat the champion on the evaluation set, also per segment, and meet latency, safety, and fairness limits.
5. **Gradual rollout.** In **shadow** mode, the new model receives real traffic but its answers are not shown. In a **canary**, a small percentage of users gets it. In **A/B**, both versions are compared on a business metric.
6. **Automatic rollback** with criteria defined before the rollout.
7. **Retraining** on a schedule or triggered by drift, always through the same gate.

**LLMOps** adds what is specific to language models: pinning the provider's exact snapshot, versioning prompts as code in a prompt registry, treating the evaluation set as a regression suite, tracking the provider's model retirement calendar, and routing calls through a **gateway** that centralizes keys, quotas, routes, and fallback models.

A typical failure is **training-serving skew**: features are computed one way during training and another way in production. A feature store or a single shared transformation library prevents it.

## Worked example

**Step 1. Registered candidate.** The pipeline trains version 15 of the delivery model with data from November 30, commit `9f3e2a1`, and feature version 4. Its mean absolute error (MAE) is 6.1 minutes, versus 6.8 for the champion, version 14.

**Step 2. Evaluation gate.** The rules are: global MAE no worse than the champion, no region more than 5% worse, and p95 latency under 40 ms. Version 15 improves globally, but in rural areas it is 9% worse. **The gate blocks it.** It is retrained with more rural data, and version 16 passes every rule.

**Step 3. Shadow for 7 days.** Version 16 computes estimates on real traffic without showing them. When the actual deliveries arrive, its MAE is 6.0 minutes versus 6.7 for the champion.

**Step 4. Canary with automatic rollback.** From 5% to 25% to 100% of traffic. The rule, written before starting, says that if the MAE over the last 24 hours is more than 10% above the champion's (6.7 × 1.1 = 7.37 minutes) or errors exceed 1%, traffic goes back to version 14.

**Step 5. Promotion.** The `champion` alias moves to version 16. Version 15 stays in the registry as rejected, with the reason.

**Meanwhile, the assistant:** you pin the model snapshot, the prompt moves to a repository with review, every change is evaluated against 250 cases, and when the provider announces it will retire that snapshot in 90 days, you plan the migration through the same gate.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Model trained by hand in a notebook | Nobody can reproduce it | Automated pipeline with versioned data |
| Using the provider's "latest" alias | Behavior changes without any deployment | Pin the snapshot and upgrade after evaluating |
| Editing prompts in production | Regressions with no author or history | Prompts in a registry with review and evaluation |
| A gate on the global metric only | A segment gets worse and nobody notices | Evaluate per segment with explicit limits |
| Deciding on rollback on the fly | Debates while users suffer | Automatic criteria defined in advance |
| Different transformations in training and serving | Good offline, bad in production | Shared feature code or a feature store |

## Professional judgment

- **What you cannot reproduce, you cannot debug.** If you cannot say which code, data, model, and prompt are in production, you do not have a system yet.
- **The evaluation gate is non-negotiable.** A retrain or a prompt change is just another deployment and goes through the same rules.
- **Risk is exposed gradually.** Shadow, canary, and A/B widen traffic only when the previous phase went well.
- **The provider changes too.** Model retirements, price changes, and outages are part of the plan: a fallback model evaluated in advance is part of the design.

## Checklist

- [ ] Code, data, model, and prompts are versioned and linked in the registry.
- [ ] Training runs in a reproducible pipeline, not by hand.
- [ ] The evaluation gate compares against the champion per segment.
- [ ] The rollout goes through shadow or canary before reaching 100%.
- [ ] Rollback criteria are written before deploying and apply automatically.
- [ ] The provider snapshot is pinned, and I have an evaluated fallback model.

:::callout[Key idea]{type="key"}
A production model is code, data, weights, and prompts versioned together: every change goes through the same evaluation gate, rolls out gradually, and can be reverted in seconds.
:::
