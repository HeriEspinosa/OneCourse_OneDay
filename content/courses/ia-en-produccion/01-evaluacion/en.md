---
title: Evaluation and monitoring
slug: evaluation-and-monitoring
objective: Design the evaluation before release and the monitoring afterwards, detecting data drift and concept drift.
minutes: 45
---

## A model is not finished when deployed

In traditional software, if the code does not change, neither does the behavior. In AI, the world changes underneath the model: customers, products, fraud and language evolve. That is why an AI system needs **evaluation before** every change and **monitoring after** every deployment.

## Offline evaluation

- **Fixed evaluation set** (*golden set*): representative real cases with the expected answer, including hard cases, rare ones and known attacks. It is versioned like code.
- **Task metrics:** precision and recall for a classifier; for an LLM, factual accuracy, faithfulness to sources, correct format, wrongful refusals.
- **LLM as a judge:** another model scores answers with a rubric. It scales well but has biases (it prefers long answers, the first option or its own style): calibrate its scores against a human-reviewed sample.
- **Quality gate:** no model, prompt or data change reaches production if it worsens the evaluation set.

## Online monitoring

| What to watch | Examples |
|---|---|
| Operations | Latency, errors, tokens and cost per request |
| Quality | Task success rate, user ratings, escalations to a person |
| Inputs | Distribution of features or of question topics |
| Security | Injection attempts, personal data leaks, refusals |

## Drift: when the world changes

- **Data drift:** the inputs change. Example: a campaign brings customers from a new country and the age and amount distributions no longer resemble the training data.
- **Concept drift:** the relationship between inputs and outcome changes. Example: fraudsters adopt a new technique; the same features no longer mean the same thing.

Data drift is detected by comparing distributions; concept drift, by measuring real performance when labels arrive, which often takes weeks. Both can trigger **retraining** or a review of the system.

:::callout[A/B tests measure real impact]{type="tip"}
An improvement on the evaluation set is a hypothesis. Exposing the change to a fraction of traffic and measuring the business metric confirms whether it truly improves things.
:::
