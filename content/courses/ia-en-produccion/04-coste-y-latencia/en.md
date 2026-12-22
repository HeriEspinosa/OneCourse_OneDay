---
title: LLM cost and latency
slug: llm-cost-and-latency
objective: Reduce the cost and latency of an LLM feature with prompt caching, model routing, and batch processing without losing quality.
minutes: 55
---

## The real-world situation

Your company sells a legal assistant to law firms. It handles one million requests a month with a large model, and the provider's bill is $25,500 a month, more than customers pay for the feature. On top of that, p95 latency is around 10 seconds, and lawyers complain. The CFO wants the cost cut in half, and product wants it faster. Someone suggests "just switch everything to the small model". You are asked for a plan that does not ruin quality.

## The concept

**What cost depends on.** Providers charge per million tokens, with different prices for input and output. Output usually costs several times more than input, and the **reasoning tokens** of models that "think" are billed as output even though you do not see them. The cost per request is:

`cost = input_tokens × input_price + output_tokens × output_price`

**What latency depends on.** A request goes through queueing and network, then **prefill** (the model processes the whole input, which sets the time to first token, TTFT), and then **generation**, token by token. Total latency is roughly TTFT plus output tokens divided by generation speed.

**The main levers:**

| Lever | What it does | Watch out for |
|---|---|---|
| **Prompt caching** | The repeated prefix (instructions, tools, documents) is billed at a fraction of the price and processed faster | It only works if the prefix is identical: variable content goes at the end |
| **Routing or cascade** | Simple requests go to a small model, and only hard ones to the large model | Validate quality per category with the evaluation set |
| **Batch processing** | Non-interactive tasks go to the batch API, usually at a 50% discount with results within hours | Useless for users who are waiting |
| **Limiting output** | Concise formats and a maximum token count | Do not cut information the user needs |
| **Reasoning effort** | Adjust how much the model "thinks" per task | Simple tasks do not need deep reasoning |
| **Semantic cache** | Reuse answers to nearly identical questions | Similarity threshold, per-customer isolation, and invalidation |
| **Streaming** | Show the answer while it is generated | It improves perceived latency, not cost |
| **Self-hosted model** | Serve an open model with vLLM, quantized | Only pays off with high, stable volume and a team to run it |

## Worked example

**Step 1. Baseline.** Each request uses 6,000 input tokens (5,000 are fixed instructions and templates) and 500 output tokens. The large model costs $3 per million input tokens and $15 per million output tokens:

`6,000 × 3 ÷ 1,000,000 + 500 × 15 ÷ 1,000,000 = 0.018 + 0.0075 = $0.0255` per request, that is, **$25,500** a month.

**Step 2. Prompt caching.** You move the date and user name, which were at the start, to the end of the prompt. Now the 5,000 fixed tokens are read from cache at 10% of the price ($0.30 per million):

`1,000 × 3 ÷ 1,000,000 + 5,000 × 0.3 ÷ 1,000,000 + 0.0075 = 0.003 + 0.0015 + 0.0075 = $0.012`. Total: **$12,000**, 53% less. TTFT also drops, because the cached prefix is not processed again.

**Step 3. Routing with a quality gate.** The evaluation set shows that 70% of queries (deadline lookups and short summaries) are solved just as well by a small model at $0.25 and $1.25 per million. With caching, those requests cost $0.001. A lightweight classifier routes them, and if an answer fails validation, the request escalates to the large model:

`0.7 × 0.001 + 0.3 × 0.012 = $0.0043`. Total: **$4,300** a month, 83% less than at the start.

**Step 4. Batch for what is not interactive.** The nightly case-file summary moves to the batch API, with a 50% discount.

**Step 5. Latency.** With streaming, the first paragraph appears in under a second; with caching and the small model, p95 drops from 9.8 to 4.1 seconds. Each change shipped as a canary while the validation rate was monitored.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Switching everything to the cheapest model without evaluating | Complaint or escalation rates go up | Per-category routing with an evaluation gate |
| Putting variable content at the start of the prompt | Cache hit rate near zero | Stable prefix first, variables at the end |
| A semantic cache shared across customers | One customer sees answers based on another's data | Isolate the cache per customer and permissions |
| Ignoring output and reasoning tokens | Cost does not drop even though you shortened the input | Measure and limit output and effort |
| Self-hosting a model too early | Idle GPUs and a team dedicated to maintaining them | Compute the break-even point with real volume |
| Optimizing without a baseline | You do not know whether anything improved | Measure cost and latency per feature first |

## Professional judgment

- **No optimization without a quality gate.** A saving that degrades answers is paid for in lost customers.
- **Think in cost per resolved task.** A cheap model that needs three attempts can cost more than a large one that gets it right the first time.
- **A latency budget per stage.** Split the target across retrieval, prefill, generation, and validation to know where to act.
- **Perceived versus actual latency.** Streaming and partial answers change the experience even when total time stays the same.
- **Rank levers by impact and risk.** Prompt caching is usually the safest saving; switching models is the riskiest.

## Checklist

- [ ] I have a baseline of cost per request and p95 latency per feature.
- [ ] The prompt has stable content first and variable content last.
- [ ] Non-interactive tasks use the batch API.
- [ ] Model routing is validated against the evaluation set and escalates when in doubt.
- [ ] Output length and reasoning effort are limited per task.
- [ ] Any semantic cache is isolated per customer and has invalidation.

:::callout[Key idea]{type="key"}
Cost and latency are optimized with measurable levers: cache the stable prefix, use a small model for simple work, batch what is not interactive, and keep outputs short. Every lever goes through the same quality gate.
:::
