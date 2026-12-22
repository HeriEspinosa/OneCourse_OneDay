---
title: Embeddings and cosine similarity
slug: embeddings-and-cosine-similarity
objective: Implement a semantic search that ranks documents by cosine similarity between their embeddings and the query.
minutes: 50
---

## The real-world situation

You are a backend developer at a telecom operator. The help center has 3,400 articles and a keyword search. When a customer types "my internet has been down since yesterday", the search does not find the article "Fiber service outage: what to do", because they share no words. According to analytics, **38% of searches end without a single click**, and many of those people end up calling the support center, at about $4 per call. You are asked for a search that understands the **meaning** of the question, not just its words.

## The concept

An **embedding** is a vector of numbers (usually hundreds to thousands of dimensions) that a model generates from a text. The property that makes it useful: **texts with similar meaning produce vectors that point in similar directions**, even when they share no words. "My internet is down" and "Fiber service outage" end up close; "Change my plan" ends up far away.

To compare two vectors you use **cosine similarity**, the cosine of the angle between them:

```text
similarity(a, b) = (a · b) / (‖a‖ × ‖b‖)
a · b = a₁b₁ + a₂b₂ + … + aₙbₙ      ‖a‖ = √(a₁² + a₂² + … + aₙ²)
```

- **1**: same direction (very similar meaning).
- **0**: perpendicular (unrelated).
- **−1**: opposite directions.

Only **direction** matters: `[1, 2]` and `[2, 4]` have similarity 1. If vectors are normalized (length 1), cosine similarity equals the dot product, which is cheaper to compute. A zero vector has no direction: its similarity is defined as 0 to avoid dividing by zero.

Three golden rules:

1. **Query and documents use the same embedding model.** Vectors from different models are not comparable.
2. **If you change models, you regenerate every vector.**
3. **Vectors are sensitive data too**: part of the original text can be reconstructed from an embedding. Always filter by permissions and isolate each customer's data (OWASP LLM09:2026, vector and embedding weaknesses).

## Worked example

**Step 1. Understand the math by hand** with already-normalized three-dimensional vectors:

| Document | Vector | Dot product with the query `[0.6, 0.8, 0]` | Similarity |
|---|---|---|---|
| Fiber outage | `[0.6, 0.8, 0]` | 0.36 + 0.64 + 0 = 1.00 | **1.00** |
| Router lights off | `[0, 0.6, 0.8]` | 0 + 0.48 + 0 = 0.48 | 0.48 |
| Change plan | `[0.8, −0.6, 0]` | 0.48 − 0.48 + 0 = 0 | 0.00 |

**Step 2. Implement it** to rank candidates, which is what you will do in the practice:

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = sum(x * x for x in a) ** 0.5
    norm_b = sum(y * y for y in b) ** 0.5
    return 0.0 if norm_a == 0 or norm_b == 0 else dot / (norm_a * norm_b)
```

**Step 3. Take it to production.** With thousands of documents you do not compare one by one in Python: you store the vectors in PostgreSQL with **pgvector** and an approximate-nearest-neighbor HNSW index:

```sql
CREATE TABLE help_chunks (
  id         bigserial PRIMARY KEY,
  article_id bigint NOT NULL,
  tenant_id  bigint NOT NULL,
  content    text   NOT NULL,
  embedding  vector(1024) NOT NULL
);
CREATE INDEX ON help_chunks USING hnsw (embedding vector_cosine_ops);

SELECT id, content, 1 - (embedding <=> $1) AS similarity
FROM help_chunks
WHERE tenant_id = $2              -- permission filter BEFORE returning anything
ORDER BY embedding <=> $1         -- cosine distance
LIMIT 5;
```

**Step 4. Measure.** With 200 real searches labeled with their correct article, you compute **recall@5**: the share of searches whose correct article appears in the top five. Keyword search reached 41%; semantic search reaches 78%. That number, not intuition, justifies the change.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Mixing embedding models | Random results after updating the query model | One model per index and a full re-embed when it changes |
| One vector per 20-page article | Meaning gets diluted and nothing matches well | Split into chunks that stand on their own |
| Always returning the top k | Irrelevant results when nothing is similar | A minimum similarity threshold and a "no results" answer |
| Searching without filtering by customer or permissions | A user sees another organization's content | Filter by `tenant_id` and permissions in the query |
| Comparing scores across different models | Thresholds stop working after a change | Recalibrate thresholds with each model's evaluation |
| Not guarding against division by zero | Errors or `NaN` with empty texts | Treat zero vectors as similarity 0 |

## Professional judgment

- **Semantic search does not solve everything.** For product codes, invoice numbers, or exact names, keyword search is better. In production you combine both (hybrid search, the next concept).
- **Exact or approximate search.** With fewer than roughly 100,000 vectors, exact search is usually fast enough; beyond that, indexes like HNSW trade a little accuracy for speed.
- **Storage cost.** One million chunks with 1,024 `float32` dimensions take about 4 GB in vectors alone. Fewer dimensions or quantized vectors cut the cost, in exchange for some quality you must measure.
- **Evaluate with recall@k** before and after every change of model, chunking, or threshold.

## Checklist

- [ ] Query and documents use the same model, and I know how to regenerate the index.
- [ ] My similarity function handles zero vectors without dividing by zero.
- [ ] Chunks are sized so each one stands on its own.
- [ ] Every query filters by customer and permissions before returning results.
- [ ] There is a minimum similarity threshold and a clear answer when there are no results.
- [ ] I measure recall@k with real, labeled searches.

:::callout[Key idea]{type="key"}
Embeddings turn meaning into direction: cosine similarity ranks documents by how close they are to the query, always with the same model, with a permission filter, and measured with recall@k.
:::
