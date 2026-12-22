---
title: Tokens, context and costs
slug: tokens-context-and-costs
objective: Calculate the cost and context budget of an LLM feature from its input, cached, output, and reasoning tokens.
minutes: 50
---

## The real-world situation

You are an AI engineer at a fintech company that offers a support assistant inside its app. The assistant handles **40,000 conversations a day**, with an average of four turns each. Last month the team switched to a reasoning model because it handled card disputes better, and the provider's bill tripled even though the visible answers were the same length. The CFO wants a defensible monthly estimate by Friday, plus three concrete measures to cut cost without losing quality.

## The concept

A language model reads and writes **tokens**: chunks of text that can be a short word, part of a long word, or a symbol. In English, a token is roughly three quarters of a word; other languages and code usually need **more** tokens per word. That is why serious estimates do not count words: they use the provider's tokenizer or the `usage` field returned with every response.

Each request has a **context window**, the maximum number of tokens the model can handle at once. The window includes **everything**: system instructions, tool definitions, history, retrieved documents, the question, **and** the answer. Each model also sets a **maximum number of output tokens**, smaller than the window.

Providers charge per million tokens and distinguish several types:

| Token type | What it is | Relative price |
|---|---|---|
| **Input** | Everything you send in the request | Baseline |
| **Cached input** | A prefix identical to one sent recently | A fraction of the input price |
| **Output** | The visible answer | Several times the input price |
| **Reasoning** | What a reasoning model "thinks" before answering | **Billed as output**, even though you do not see it |

```text
cost = (input × p_input + cached × p_cached + (output + reasoning) × p_output) / 1,000,000
```

Two 2025–2026 nuances change the math:

- **Reasoning tokens** explain most bill surprises. Many providers let you set a **reasoning effort** (low, medium, high) or a maximum thinking-token budget.
- **Some APIs store the conversation on the server** (for example, by chaining requests with the previous response's identifier). They save you from resending the history, but **that history still counts as input tokens** on every turn, although it often benefits from caching.

## Worked example

Hypothetical prices for the reasoning model: $3 per million input tokens, $0.30 per million cached input tokens, and $15 per million output tokens.

**Step 1. Measure a typical turn** using the `usage` field from 200 real conversations:

- System instructions and tools: 3,000 tokens, served from cache.
- Average history, retrieved documents, and question: 6,700 regular input tokens.
- Output: 400 visible tokens and 1,200 reasoning tokens.

**Step 2. Compute the cost per turn:**

```text
(6,700 × 3 + 3,000 × 0.30 + 1,600 × 15) / 1,000,000
= (20,100 + 900 + 24,000) / 1,000,000 = $0.045
```

**Step 3. Scale up:** 40,000 conversations × 4 turns = 160,000 requests a day → **$7,200 a day**, about **$216,000** in a 30-day month. Reasoning (1,200 tokens × $15/M = $0.018) is 40% of the cost of every turn.

**Step 4. Pull one lever.** 60% of conversations are FAQs (balance, opening hours, transfer status). For that intent you set a low reasoning effort and reasoning drops to 200 tokens: a turn costs $0.030. Blended cost: 0.6 × 0.030 + 0.4 × 0.045 = **$0.036**, 20% less, without touching card disputes, where reasoning does add value.

**Step 5. Check the context budget.** With a 200,000-token window and 32,000 reserved for output (reasoning included), you have 168,000 left for input. If long conversations exceed that, you summarize old history instead of truncating it blindly.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Estimating with words instead of tokens | The real bill exceeds the estimate by 30–50% in some languages | Measure with the tokenizer or `usage` on real samples |
| Forgetting reasoning tokens | The bill spikes after a model switch with equally long answers | Read reasoning tokens in `usage` and cap effort per task |
| Breaking the cache with a variable prefix | Cache hit rate close to zero | Put stable content first (system, tools, examples) and variable content last |
| Not reserving room for output | Answers cut off midway, with a length stop reason | Reserve the maximum output when computing the input budget |
| Resending the full history every turn | Cost per turn grows with every message | Summarize or trim old history |
| Using the biggest model for everything | High cost on simple tasks | Route by intent: a small model for simple work, a large one for complex work |

## Professional judgment

- **Measure, do not assume.** Log every token type per feature and per intent. A cost table built on real `usage` data is what convinces finance.
- **No rush, use batches.** Classifying two million tickets overnight does not need an instant answer: the batch APIs of the major providers cost roughly half.
- **Quality first, then cost.** Lowering reasoning effort or switching models is validated against an evaluation set; a 20% saving is not worth 5% more errors on card disputes.
- **Prices change often.** Keep prices in configuration, not in code, and review them every quarter on the provider's official page.

## Checklist

- [ ] I measure input, cached, output, and reasoning tokens with real `usage` data.
- [ ] My monthly estimate multiplies cost per turn, turns per conversation, and conversations per day.
- [ ] My request prefix is stable so the cache can work.
- [ ] I reserve the maximum output, reasoning included, when computing the context budget.
- [ ] I route simple tasks to cheaper models or reasoning efforts and validate it with evaluations.
- [ ] I have budget alerts per feature.

:::callout[Key idea]{type="key"}
LLM cost is calculated, not guessed: measure input, cached, output, and reasoning tokens with real data, multiply them by their price and your volume, and act on the lever that weighs the most.
:::
