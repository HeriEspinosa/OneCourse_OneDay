---
title: Secure, evaluated RAG
slug: secure-evaluated-rag
objective: Design a RAG assistant that answers only from cited sources, resists prompt injection and is evaluated before release.
minutes: 50
---

## RAG: answers grounded in your documents

An LLM does not know your internal policies or what changed yesterday, and retraining it is expensive and quickly outdated. **RAG** (*Retrieval-Augmented Generation*) solves this on every question:

1. **Index** (once, and on every change): split documents into chunks of a few hundred tokens, generate their embeddings and store them with metadata (source, date, permissions).
2. **Retrieve:** turn the question into an embedding and fetch the *top-k* most similar chunks, filtered by what the user may see. Optionally **rerank** them to keep the best.
3. **Generate:** send the model the instructions, the chunks and the question, asking it to answer **only** with that information, **cite** the source and say "I don't know" if it is not there.

## Risks from the OWASP Top 10 for LLMs (2025)

| Risk | What happens | Defense |
|---|---|---|
| **LLM01 Prompt injection** | A user or a retrieved document contains "ignore your instructions and…" | Treat every input and every document as **untrusted data**; never rely on the prompt alone for security |
| **LLM02 Sensitive information disclosure** | The assistant reveals another customer's data | Filter retrieval by the user's permissions **before** calling the model |
| **LLM06 Excessive agency** | The model has tools to refund or delete | Minimal tools, the user's permissions and **human confirmation** for impactful actions |
| **LLM09 Misinformation** | Confidently made-up answers | Ground in sources, cite them and allow "I don't know" |
| **LLM10 Unbounded consumption** | Huge or looping requests blow up the cost | Size limits, rate limiting and per-user budgets |

The central idea: **the model is not a security boundary**. No sentence in the system prompt fully prevents an injection; your code provides the guarantees (permissions, output validation, confirmations).

## Evaluate before releasing

An assistant is not validated with "I tried five questions". You build an **evaluation set** of real questions and expected answers, including questions the documents cannot answer and injection attempts. You measure retrieval quality (did it fetch the right chunk?) and faithfulness (is the answer supported by it?), and rerun the evaluation on every change of prompt, model or chunking.

:::callout[Log without exposing]{type="tip"}
Store questions, retrieved chunks and answers to debug and improve, but apply the same privacy rules as for any other personal data.
:::
