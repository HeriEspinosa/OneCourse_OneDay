---
title: Observability for LLM applications
slug: observability-for-llm-applications
objective: Build observability metrics for each LLM feature (p95 latency, error rate, and cost) from its traces.
minutes: 55
---

## The real-world situation

You are a platform engineer at an HR software company. The product has three LLM features: an employee **chat**, **summaries** of performance reviews, and **extraction** of contract data. One Monday, support gets complaints that the chat "keeps thinking", and finance asks why the provider's bill rose 60% in two weeks. Your current dashboard only shows total requests and average latency, which looks normal. Nobody knows which feature spends the most, which one fails, or why. You are asked for real observability before month-end close.

## The concept

An LLM application fails in ways a classic server monitor cannot see: slow responses that still return 200, outputs that break the schema, provider quota limits, and costs that grow with prompt length. **Observability** rests on three signals:

1. **Traces.** Each user request produces a trace with a span per step: document retrieval, model call, tool calls, and validation. The **OpenTelemetry semantic conventions for generative AI** define standard attributes such as `gen_ai.request.model`, `gen_ai.usage.input_tokens`, and `gen_ai.usage.output_tokens`, so any compatible tool understands them.
2. **Metrics** aggregated by feature, model, and customer.
3. **Content logs** (prompts and responses) with sampling, personal data redaction, and limited retention.

The metrics that matter:

| Metric | Why |
|---|---|
| **p95 latency** (and time to first token when streaming) | The average hides the slow tail users suffer |
| **Error rate by type** (timeout, quota limit, invalid output) | Each type has a different fix |
| **Tokens and cost per feature and customer** | Without a breakdown you do not know what to optimize or whom to bill |
| **Quality signals** (first-pass validation, ratings, escalations) | A fast, cheap answer can still be useless |

The **95th percentile** using the nearest-rank method is computed by sorting latencies and taking the one at position `ceiling(0.95 × n)`. With 20 requests, that is position 19, not 20.

## Worked example

**Step 1. Instrument.** Each model call creates a span with feature, model, latency, input and output tokens, status, and error type. Prompts are stored on only 5% of traces, with personal data masked.

**Step 2. Aggregate by feature.** With a week of traces and the per-model price table, you compute requests, error rate, p95 latency, cost, and most frequent error for each feature. This is what you will implement in the practice.

**Step 3. Read the result:**

| Feature | Requests | Errors | p95 | Weekly cost | Main error |
|---|---|---|---|---|---|
| chat | 410,000 | 1.2% | 9,400 ms | $3,900 | `rate_limit` |
| summary | 22,000 | 0.4% | 6,100 ms | $5,200 | `timeout` |
| extraction | 95,000 | 7.8% | 2,300 ms | $610 | `invalid_json` |

Three findings the average would never have shown: **summaries** spend the most, because someone switched to a larger model without evaluating cost; **extraction** fails almost 8% of the time on invalid JSON, which structured output fixes; and **chat** has a 9.4-second p95 because of quota limits at peak hours.

**Step 4. Alert on objectives.** You define service-level objectives per feature, for example chat p95 under 5 seconds and extraction errors under 2%, and alert when the error budget burns too fast.

**Step 5. Catch unpriced models.** One feature started using a model that is not in the price table: the report flags it instead of silently counting it as zero cost.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Watching only average latency | Slowness complaints with a "green" dashboard | p95 and p99 percentiles per feature |
| A single error counter | You cannot tell whether quotas, network, or format are failing | Classify by error type |
| Total cost with no breakdown | Bill increases with no owner | Cost per feature, model, and customer |
| Storing every prompt unfiltered | Personal data in the logs | Sampling, masking, and limited retention |
| Counting an unpriced model as zero cost | Hidden costs that show up on the bill | Flag unpriced models in the report |
| Measuring only the technical side | Fast answers that are useless | Add quality signals to the dashboards |

## Professional judgment

- **Standards before custom formats.** Instrumenting with OpenTelemetry lets you switch observability platforms without rewriting code.
- **Smart sampling.** Keep full content for every failed trace and for a sample of successful ones.
- **Cost as a product metric.** Cost per completed task belongs on the same dashboard as latency and quality, because optimization decisions trade them off.
- **Traces for agents.** In agents and multi-agent systems, a trace with a span per step is the only way to know why a decision was made.

## Checklist

- [ ] Every model call produces a span with model, tokens, latency, status, and error type.
- [ ] I measure p95 latency and error rate per feature, not just globally.
- [ ] I compute cost per feature with a versioned price table.
- [ ] Unpriced models are flagged, not counted as zero cost.
- [ ] Content is logged with sampling, masking, and limited retention.
- [ ] I have service-level objectives and alerts per feature.

:::callout[Key idea]{type="key"}
Without per-feature traces there is no diagnosis: measure p95 instead of the average, classify errors by type, and attribute every dollar of cost to the feature that generates it.
:::
