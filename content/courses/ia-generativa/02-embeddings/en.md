---
title: Embeddings and cosine similarity
slug: embeddings-and-cosine-similarity
objective: Implement a semantic search that ranks documents by cosine similarity between their embeddings and the query.
minutes: 50
---

## From text to a vector

An **embedding** is a list of numbers (a vector, usually with hundreds or thousands of dimensions) that a model generates from a piece of text. The key property: **texts with similar meaning produce vectors pointing in similar directions**, even when they share no words. "How do I change my password?" and "I forgot my login key" end up close; "store opening hours" ends up far away.

That is how **semantic search** works, the foundation of RAG assistants, recommenders and duplicate detection.

## Cosine similarity

To compare two vectors **a** and **b** you use the cosine of the angle between them:

```text
similarity(a, b) = (a · b) / (‖a‖ × ‖b‖)

a · b = a₁b₁ + a₂b₂ + … + aₙbₙ        (dot product)
‖a‖   = √(a₁² + a₂² + … + aₙ²)         (norm or length)
```

- **1**: same direction (very similar meaning).
- **0**: perpendicular (unrelated).
- **−1**: opposite directions.

Only the **direction** matters, not the length: `[1, 2]` and `[2, 4]` have similarity 1. If a vector is all zeros, its norm is 0 and the division is undefined: treat it as similarity 0.

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = sum(x * x for x in a) ** 0.5
    norm_b = sum(y * y for y in b) ** 0.5
    return 0.0 if norm_a == 0 or norm_b == 0 else dot / (norm_a * norm_b)
```

## In production

With thousands of documents you do not compare one by one: vectors are stored in a vector database (for example **pgvector** in PostgreSQL) with approximate nearest-neighbor indexes (HNSW) that return the *top-k* in milliseconds. Two practical rules: the query and the documents must use **the same** embedding model, and if you switch models you must **regenerate** every vector.

:::callout[Vectors are sensitive data too]{type="warning"}
Part of the original text can be reconstructed from an embedding. Protect the vector store like the main database and filter results by the user's permissions (OWASP LLM08: vector and embedding weaknesses).
:::
