---
title: Embeddings, attention and transformers
slug: embeddings-attention-and-transformers
objective: Explain how a transformer turns tokens into embeddings and uses attention with softmax to predict the next token.
minutes: 50
---

## The real-world situation

Your team is building an assistant that answers questions about 200-page contracts. Product asks three questions nobody can answer: why doubling the context makes requests so much more expensive, why the model misses clauses in the middle of the document, and why the same question at temperature 0 does not always produce the same answer. To decide with judgment, you need to know what happens inside a transformer.

## The concept

**From text to vectors.** The model splits text into **tokens** and turns each one into an **embedding**, a learned vector of thousands of numbers. Tokens used in similar contexts end up with similar vectors. Because the transformer processes all tokens at once, it needs **position** information. Today's models mostly use **RoPE**, which rotates vectors according to position to encode relative distances.

**Attention: every token looks at the others.** In "the river flooded near the bank", the meaning of "bank" depends on "river". In **self-attention**:

1. Each token produces a **query**, a **key**, and a **value**.
2. A token's query is multiplied by the keys of the others and divided by `√d` (the square root of the dimension) so that scores do not grow with the vector size.
3. **Softmax** turns the scores into positive weights that add up to 1: `softmax(zᵢ) = e^zᵢ / Σⱼ e^zⱼ`.
4. The token's new representation is the average of the values weighted by those weights.

Several **attention heads** work in parallel and capture different relationships, such as syntax, references, or topics. Each layer combines attention with a small dense network, and dozens of stacked layers refine the representation.

**From architecture to an LLM.** Today's LLMs are mostly **decoder-only** transformers. A **causal mask** prevents each token from looking at later ones, and at each step the model produces a probability distribution over the vocabulary. The next token is chosen with **temperature** and **top-p**: temperature divides the scores before the softmax, and top-p restricts the choice to the most likely tokens until their probability adds up to `p`.

Three practical consequences:

- Standard attention compares each token with every other one, so its cost grows with the **square** of the length. Optimizations such as FlashAttention reduce memory and time, but long contexts remain expensive.
- With very long contexts, information in the middle of the text is used less well than at the start or end.
- The model generates **probable** text, not necessarily true text.

## Worked example

**Step 1. Scores.** The token "bank" attends to three tokens: "the", "river", and itself. With 4-dimensional vectors, the dot products of its query with the keys are `[0, 4, 2]`.

**Step 2. Scaling.** Divide by `√4 = 2`: `[0, 2, 1]`.

**Step 3. Softmax.** `e⁰ = 1`, `e² ≈ 7.389`, and `e¹ ≈ 2.718` add up to 11.107. The weights are **0.090** for "the", **0.665** for "river", and **0.245** for "bank". Two thirds of the attention go to "river": the model has worked out that this is a riverbank, not a financial institution.

**Step 4. Mixing values.** The new representation of "bank" is `0.090 · v_the + 0.665 · v_river + 0.245 · v_bank`.

**Step 5. Apply it to product's three questions.** Doubling the context from 100,000 to 200,000 tokens multiplies attention comparisons by about 4. Clauses in the middle of the contract get less useful attention, so it pays to retrieve only the relevant passages. And at temperature 0 the model picks the most likely token, but batching and GPU arithmetic can introduce small differences.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Sending the whole document "just in case" | High cost and latency, answers that miss details | Retrieve the relevant passages and order them |
| Assuming the model reads the whole context equally | It fails on data in the middle of the text | Put key content at the start or end and evaluate with long context |
| Believing temperature 0 guarantees identical answers | Differences between runs | Validate the output and do not depend on exact repetition |
| High temperature for extraction tasks | Invented or inconsistent data | Low temperature and structured output |
| Confusing the context window with memory | The model "forgets" old conversations | Manage history and memory outside the model |
| Treating an embedding as a word | Searches that fail with synonyms or context | Understand that the vector depends on the training context |

## Professional judgment

- **Context is an expensive resource.** Every input token goes through every layer: select what the model needs instead of sending everything.
- **Measure with your data.** The advertised context window does not guarantee the model uses every part well; test it with documents from your domain.
- **Match sampling to the task.** Low temperature to extract and classify; higher only when you want variety.
- **Know the architecture to estimate costs.** Length, number of layers, and attention type explain latency and price.

## Checklist

- [ ] I can explain query, key, value, and softmax with a numeric example.
- [ ] I understand why attention scales with the square of the length.
- [ ] I send the model only relevant, well-ordered context.
- [ ] I choose temperature and top-p according to the task.
- [ ] I evaluate with real long documents before trusting the context window.
- [ ] I do not assume a probable output is a true one.

:::callout[Key idea]{type="key"}
A transformer turns tokens into vectors and, layer by layer, lets each token weigh the others with attention and softmax. That is why long context is expensive, position matters, and what it generates is probable, not necessarily true.
:::
