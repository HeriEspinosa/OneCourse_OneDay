---
title: Embeddings, attention and transformers
slug: embeddings-attention-and-transformers
objective: Explain how a transformer turns tokens into embeddings and uses attention with softmax to predict the next token.
minutes: 45
---

## From text to vectors

A language model does not read letters: it splits text into **tokens** and turns each one into an **embedding**, a learned vector of hundreds or thousands of numbers. Words used in similar contexts end up with similar vectors. Because the transformer processes all tokens at once, **position** information is added so it can tell "the dog bites the man" from "the man bites the dog".

## Attention: each token looks at the others

In "the bank closed because the **river** flooded", the meaning of "bank" depends on "river". **Self-attention** lets each token weigh every other token:

1. Each token produces three vectors: **query**, **key** and **value**.
2. A token's query is compared (dot product) with every other token's key: one score per pair.
3. **Softmax** turns those scores into positive weights that add up to 1.
4. The token's new representation is the average of the values weighted by those weights.

```text
softmax(zᵢ) = e^zᵢ / Σⱼ e^zⱼ
```

With two scores, 2 and 0: e² / (e² + e⁰) ≈ 7.389 / 8.389 ≈ **0.8808**. The first token gets 88% of the attention.

Several **attention heads** in parallel capture different relationships (syntax, coreference, topics), and dozens of stacked layers refine the representation.

## From the architecture to an LLM

The transformer was introduced in 2017 ("Attention Is All You Need"). Today's LLMs are mostly **decoder-only** transformers: at each step they compute a probability distribution over the vocabulary and pick the **next token**, which is appended to the input to generate the following one.

Two practical consequences:

- The cost of attention grows roughly with the **square** of the context length: huge windows are expensive, which is why attention variants and optimizations exist.
- The model generates **likely** text, not necessarily true text: hence hallucinations.

:::callout[Temperature and softmax]{type="tip"}
Temperature divides the scores before the softmax: below 1 it concentrates probability on the most likely tokens and above 1 it spreads it out. It is the same parameter you set when calling an API.
:::
