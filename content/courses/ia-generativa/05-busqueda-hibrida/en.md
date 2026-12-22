---
title: Hybrid search and reranking
slug: hybrid-search-and-reranking
objective: Combine keyword and semantic search results with Reciprocal Rank Fusion into a single ranking of candidates.
minutes: 50
---

## The real-world situation

You work on the search team of a B2B industrial spare-parts distributor with 85,000 products. Customers search in two very different ways: with exact codes ("bearing 6204-2RS") and with descriptions ("sealed bearing for a small electric motor"). The semantic search you launched last quarter handles descriptions well but fails on codes: for "6204-2RS" it returns the 6205 first, because it "looks similar". Sales estimates that 12% of web orders placed with a code end in a return or a phone call. The AI assistant that answers technical questions suffers too, because it retrieves the wrong datasheet.

## The concept

No retrieval method is best at everything:

| Method | How it works | Shines at | Fails at |
|---|---|---|---|
| **Lexical (BM25)** | Scores term matches, weighting rare terms higher and adjusting for document length | Codes, proper names, exact terms | Synonyms and paraphrases |
| **Semantic (embeddings)** | Compares meaning vectors | Descriptions, natural-language questions | Codes, numbers, and rare terms |

**Hybrid search** runs both methods and **fuses** their results. The problem is that their scores are not comparable: BM25 might return 14.2 and cosine 0.83. The most widely used technique for fusing without calibrating scales is **Reciprocal Rank Fusion (RRF)**, which only uses each document's **position** in each list:

```text
RRF(d) = Σ 1 / (k + position_i(d))      for each list i where d appears
```

- Positions start at 1.
- `k` dampens the gap between the top positions; the usual value, proposed in the original RRF paper, is **60**.
- A document ranked well in **both** lists collects two contributions and moves up.

After fusing, a **reranker** (a model that reads the query and each candidate together, called a cross-encoder) scores the top 30–50 candidates more precisely. It is slower and more expensive than search, so it is only applied to a few.

The full pipeline: BM25 top 50 + vectors top 50 → RRF → top 50 → reranker → top 5 → to the user or the LLM.

## Worked example

**Step 1. Two rankings for "bearing 6204-2RS":**

- BM25: `P-6204`, `P-6205`, `P-6304`.
- Vectors: `P-6205`, `P-SEAL-12`, `P-6204`.

**Step 2. Compute RRF with k = 60:**

| Product | BM25 position | Vector position | Calculation | RRF |
|---|---|---|---|---|
| P-6205 | 2 | 1 | 1/62 + 1/61 | **0.032522** |
| P-6204 | 1 | 3 | 1/61 + 1/63 | **0.032266** |
| P-SEAL-12 | — | 2 | 1/62 | 0.016129 |
| P-6304 | 3 | — | 1/63 | 0.015873 |

RRF puts first the products that **both** methods consider relevant. Here `P-6205` stays ahead by a hair: exactly the kind of case the reranker solves, reading "6204-2RS" and the full datasheet and moving `P-6204` to the top.

**Step 3. Implement it in PostgreSQL** without another system: lexical search with `tsvector` and a GIN index, semantic search with pgvector, and the fusion in the application or in a query with two CTEs. In the practice you will implement the fusion function.

**Step 4. Measure.** With 300 real labeled searches (half codes, half descriptions), recall@5 goes from 64% (vectors only) to 83% (hybrid) and 88% with a reranker. Returns caused by the wrong product are tracked as a business metric.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Adding raw BM25 and cosine scores | One method always dominates because its scale is larger | Fuse by position with RRF or normalize carefully |
| Counting a document twice when it repeats in the same list | Documents with several chunks rise for no reason | Count only the first appearance in each list |
| Running the reranker on thousands of candidates | Multi-second latency and high cost | Rerank only the top 30–50 |
| Non-deterministic tie-breaks | The order changes between identical requests | A fixed tie-break rule (for example, the id) |
| Tuning `k` by eye | Quality changes nobody can explain | Choose `k` with the evaluation set |
| Filtering permissions after fusing | Forbidden documents take up slots or leak | Filter each search before fusing |

## Professional judgment

- **When is hybrid worth it?** When your users mix exact terms and natural language: catalogs, technical documentation, legal, and support. If every query is a natural-language question about narrative text, vectors alone may be enough.
- **The reranker is the precision lever**, not the coverage lever: if the right document is not among the 50 candidates, no reranker will find it.
- **Latency.** Two parallel searches plus a reranker add milliseconds; measure the 95th percentile and decide whether the reranker pays off for each use case.
- **Chunks with context.** Prepending each chunk with the document title and section before indexing improves both methods at low cost.

## Checklist

- [ ] I run lexical and semantic search in parallel, each with a permission filter.
- [ ] I fuse by position with RRF, counting each document once per list.
- [ ] The final order is deterministic on ties.
- [ ] The reranker, if I use one, only processes the top candidates.
- [ ] I chose `k` and the number of candidates with an evaluation set.
- [ ] I measure recall@k per query type (codes and descriptions).

:::callout[Key idea]{type="key"}
Keywords find the exact and vectors find the similar: hybrid search runs both, fuses them by position with RRF, and lets a reranker refine only the top candidates.
:::
