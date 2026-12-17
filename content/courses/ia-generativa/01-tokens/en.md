---
title: Tokens, context and costs
slug: tokens-context-and-costs
objective: Calculate the cost and context budget of an LLM feature from its input and output tokens.
minutes: 40
---

## What an LLM really does

A large language model (**LLM**) receives text and generates the most likely continuation, **token by token**. A token is a piece of text: a short word, part of a long word or a symbol. As a rough rule, in English 1 token ≈ ¾ of a word; Spanish and code usually need **more** tokens per word. Each provider offers a *tokenizer* or an API to count them exactly.

## The context window

Every request has a token limit, the **context window**, which includes **everything**: system instructions, conversation history, documents you attach **and** the answer the model is going to generate.

- APIs **remember nothing** between requests: "chat" works by resending the history every time, so each turn costs more than the previous one.
- If the total exceeds the window, the request fails or something has to be cut. That is why history gets summarized and only the relevant chunks are sent (RAG).

## How you are billed

Providers charge per **million tokens**, with different prices for input and output; output tokens usually cost several times more. Prices change often and vary by model: always check the official page.

```text
cost = (input_tokens × input_price + output_tokens × output_price) / 1,000,000
```

With 2,000 input tokens at 3 USD/M and 500 output tokens at 15 USD/M: (6,000 + 7,500) / 1,000,000 = **0.0135 USD** per request. At 40,000 requests a day that is 540 USD daily: a small unit cost becomes a major line item at scale.

## Levers to control quality and cost

- **`max_tokens`** limits the length (and cost) of the answer.
- Low **temperature** → more deterministic answers, suited to data extraction; high → more variety.
- **Prompt caching:** many providers discount a repeated prefix (long instructions, fixed documents).
- **Structured output** with JSON Schema so your code does not depend on parsing free text.
- **Choosing the right model:** a small, fast one to classify; a large one to reason.

:::callout[The model does not know what it does not know]{type="warning"}
An LLM can make up facts with complete confidence (**hallucination**). Never use its output for critical decisions without grounding it in sources and validating it.
:::
