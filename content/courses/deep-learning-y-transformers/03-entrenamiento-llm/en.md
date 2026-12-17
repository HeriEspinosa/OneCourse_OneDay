---
title: How an LLM is trained
slug: how-an-llm-is-trained
objective: Organize the training stages of an LLM and choose between prompting, RAG and fine-tuning for each problem.
minutes: 40
---

## Stage 1: pretraining

The model learns to **predict the next token** over an enormous amount of text and code. It is not taught facts one by one: by trying to predict well, its weights end up encoding grammar, world knowledge and reasoning patterns. It is the most expensive phase (weeks on thousands of accelerators) and produces a **base model**: it completes text, but does not follow instructions reliably.

## Stage 2: instruction tuning

With high-quality question and answer examples written or reviewed by people (*supervised fine-tuning*), the model learns an assistant's format: following instructions, answering with the requested structure, using tools.

## Stage 3: preference alignment

Answers are compared and the better one is marked (more helpful, more honest, safer). With techniques such as **RLHF** (reinforcement learning from human feedback), direct preference optimization or feedback guided by written principles, the model learns to prefer good answers and to refuse harmful requests. Each lab combines these techniques in its own way.

## Stage 4: evaluation and adversarial testing

Before release, the model is measured on evaluation sets (reasoning, code, languages) and undergoes **red teaming**: people and systems that try to trigger dangerous behaviors so they can be fixed.

## Inference: the model in use

- **Quantization:** representing weights with fewer bits (8 or 4) so the model uses less memory and answers faster, with a small quality loss.
- **Distillation:** training a small model to imitate a large one.
- **Open-weight versus closed models:** the former can run on your infrastructure; the latter are used through an API.

## Prompting, RAG or fine-tuning?

| You need… | Use |
|---|---|
| To change tone or format, or give examples | **Prompting** (instructions and examples in the prompt) |
| To answer from your up-to-date documents and cite them | **RAG** |
| A very specific, repeated behavior the prompt cannot achieve, with hundreds or thousands of examples | **Fine-tuning** |

Always start with the cheapest option. Fine-tuning is **not** a good way to teach data that changes: it goes stale as soon as the data changes and does not cite sources.

:::callout[Knowledge has a date]{type="warning"}
Everything the model "knows" comes from data up to a cutoff date. For anything later or private you must give it the context: RAG or tools.
:::
