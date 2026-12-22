---
title: Evaluation and monitoring
slug: evaluation-and-monitoring
objective: Design the evaluation before release and the monitoring afterwards, detecting data drift and concept drift.
minutes: 55
---

## The real-world situation

You are a data scientist at a payments company. The fraud detection model has been in production for 18 months. In its initial validation it caught **86%** of fraud; today nobody knows how much it catches, because labels (chargebacks) arrive 30 to 60 days later. The warning came from elsewhere: finance reports that chargebacks rose **40%** last quarter. At the same time, the product team wants to launch an LLM assistant that summarizes alerts for analysts. You are asked for a system that warns **before** the problem hits the income statement, and for a criterion to approve the new assistant.

## The concept

In traditional software, if the code does not change, neither does the behavior. In AI, **the world changes underneath the model**: customers, products, fraud patterns, and language evolve. That is why an AI system needs two complementary disciplines:

**1. Evaluation before every change (offline)**

- **A fixed evaluation set** (golden set): representative real cases with the expected answer, including hard cases, rare cases, and known attacks. It is versioned like code.
- **Task metrics**: precision and recall for a classifier; for an LLM, factual accuracy, faithfulness to sources, valid format, and unwarranted refusals.
- **LLM as a judge**: another model scores with a rubric. It scales well, but it has known biases (it prefers long answers, the first option, or its own style), so it is **calibrated** against a human-reviewed sample before you trust it.
- **Quality gate**: no model, prompt, or data change reaches production if it makes the evaluation set worse.

**2. Monitoring after deployment (online)**

| Drift type | What changes | How it is detected |
|---|---|---|
| **Data drift** | The distribution of inputs | By comparing feature distributions, without waiting for labels |
| **Concept drift** | The relationship between inputs and outcome | By measuring real performance when labels arrive |

A common data drift measure is the **population stability index** (PSI): it splits a feature into bins and compares the reference share (*e*) with the current share (*a*) in each bin:

```text
PSI = Σ (aᵢ − eᵢ) × ln(aᵢ / eᵢ)
```

A widely used rule of thumb: below 0.1, stable; between 0.1 and 0.25, a moderate shift to watch; above 0.25, a major shift that requires reviewing the model.

## Worked example

**Step 1. Monitor the inputs.** Every week you compute the PSI of transaction amounts in two bins (under €100 and €100 or more). Training reference: 70% and 30%. Current week: 55% and 45%.

```text
PSI = (0.55 − 0.70) × ln(0.55 / 0.70) + (0.45 − 0.30) × ln(0.45 / 0.30)
    = (−0.15) × (−0.241) + (0.15) × (0.405)
    = 0.036 + 0.061 = 0.097
```

Right at the 0.1 threshold: the share of large transactions has grown. The alert arrives weeks before the chargebacks.

**Step 2. Measure performance with partial labels.** Transactions with a chargeback confirmed within 30 days let you estimate last month's recall: 0.71. Concept drift is confirmed: fraudsters changed technique.

**Step 3. Retrain behind a quality gate.** The candidate model is trained on recent data and must beat the current one on the evaluation set (with temporal validation) before it is deployed.

**Step 4. Evaluate the LLM assistant.** For alert summaries you prepare 200 cases with reference summaries written by analysts. An LLM judge scores faithfulness and usefulness; beforehand, you check on 50 cases reviewed by two analysts that the judge agrees with them on 88% of ratings. The assistant is approved if no summary contains data that is not in the alert.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Waiting for labels to learn something is wrong | The problem shows up in the financial results | Monitor data drift, which needs no labels |
| An evaluation set with no hard cases | Brilliant metrics and failures in production | Include rare, edge, and known-attack cases |
| Trusting an uncalibrated LLM judge | Scores do not match expert opinion | Measure agreement with human review before using it |
| A single global metric | One segment degrades without the average showing it | Metrics per segment (country, channel, amount) |
| Alerts with no threshold or owner | Dashboards nobody looks at | Agreed thresholds and an on-call person |
| Automatic retraining without evaluation | A worse model replaces the good one | A quality gate before every deployment |

## Professional judgment

- **Drift does not always call for retraining.** Sometimes the cause is an input data bug (a format change, an empty field). Investigate before retraining.
- **A/B tests measure real impact.** An improvement on the evaluation set is a hypothesis; exposing the change to part of the traffic and measuring the business metric confirms it.
- **Late labels, early indicators.** When labels take weeks, combine data drift, shifts in the score distribution, and human-reviewed samples.
- **The evaluation set ages.** Refresh part of it every quarter with recent cases so it keeps representing reality.

## Checklist

- [ ] I have a versioned evaluation set with hard cases and known attacks.
- [ ] No change ships without passing the quality gate.
- [ ] If I use an LLM as a judge, I measured its agreement with human reviewers.
- [ ] I monitor data drift with defined thresholds and owners.
- [ ] I measure real performance when labels arrive, including by segment.
- [ ] I investigate the cause of drift before deciding to retrain.

:::callout[Key idea]{type="key"}
A model is not done when it ships: it is evaluated against a fixed set before every change and watched afterwards, catching data drift before concept drift reaches the results.
:::
