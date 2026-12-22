---
title: Querying and aggregating JSONB in PostgreSQL
slug: jsonb-semistructured-data
objective: Query and aggregate PostgreSQL JSONB documents using path operators, containment @>, and safe casts.
minutes: 50
---

## Real-world situation

You run the payment-events pipeline for a global SaaS product. Each payment provider sends slightly different metadata per charge—plan tier, region, risk flags, and a `verified` boolean—stored inside a `payload jsonb` column on `payment_events`. Finance asks for a daily rollup by `plan` reporting verified charge counts and total `amount`. Two earlier attempts ran into classic traps: one team picked plain `json` instead of `jsonb` and could not index it; another selected `payload->'plan'` (single arrow) instead of `payload->>'plan'`, returning double-quoted JSON strings (`"pro"`) and breaking numeric casts.

Mastering **`JSONB`**, its path and containment operators (`->`, `->>`, `@>`, `?`), and **GIN** indexing lets you combine document flexibility with PostgreSQL's relational rigor.

## The concept

PostgreSQL provides two JSON data types, yet production guidance is crystal clear: **almost always choose `jsonb`** unless you legally must preserve exact whitespace and key order from an external signature. Unlike `json` (which stores raw text and re-parses it on every read), **`jsonb` stores a decomposed binary tree**, deduplicates keys (last key wins), and supports high-speed **GIN** indexes.

Four core operators handle almost every production `jsonb` query:

1. **`->` (returns `jsonb`):** traverses a key or array index while staying in JSONB format (e.g., `payload->'meta'->'country'`). On a string value it returns `"pro"` with JSON quotes, **not** SQL `text`.
2. **`->>` (returns `text`):** extracts the leaf scalar as plain SQL text (`'pro'`, `'120.50'`), ready for `=`, `GROUP BY`, or casting via `::numeric`, `::int`, or `::boolean`.
3. **`@>` (JSONB containment):** `payload @> '{"verified": true}'::jsonb` checks whether the left document contains the right structure—respecting true JSON types (boolean `true`, not string `"true"`) and, critically, **directly leveraging GIN indexes** (`CREATE INDEX ON payment_events USING GIN (payload jsonb_path_ops)`).
4. **`?`, `?|`, `?&` (top-level key existence):** check whether a key (or any/all keys in an array) exists, distinguishing an absent key from a key explicitly set to JSON `null`.

Modern PostgreSQL (12–18) also supports SQL/JSON path functions (`jsonb_path_exists`, `jsonb_path_query_first`, and `JSON_TABLE` from PostgreSQL 17 onward) for deep nested paths and array extraction.

## Worked example

Let's aggregate verified charge events (`event_type = 'charge'` and `{"verified": true}`) by `plan`, normalizing incomplete payloads with `COALESCE` and casting `amount` safely to `numeric`:

```sql
SELECT
  COALESCE(payload->>'plan', 'unknown') AS plan,
  COUNT(*) AS events,
  SUM(COALESCE((payload->>'amount')::numeric, 0)) AS total
FROM payment_events
WHERE event_type = 'charge'
  AND payload @> '{"verified": true}'::jsonb
GROUP BY COALESCE(payload->>'plan', 'unknown')
ORDER BY total DESC, plan ASC;
```

Look closely at why each operator matters:

1. `payload @> '{"verified": true}'::jsonb` avoids `WHERE (payload->>'verified')::boolean = true` (which crashes if a rogue record sends `"verified": "yes"` and cannot use a `jsonb_path_ops` GIN index).
2. `payload->>'plan'` extracts clean SQL text (`pro`, `enterprise`) with no JSON quotes; missing keys or JSON `null` become SQL `NULL`, which `COALESCE(..., 'unknown')` turns into a clean bucket.
3. Extracting via `(payload->>'amount')::numeric` converts leaf text reliably into exact `numeric` arithmetic while `COALESCE(..., 0)` prevents a single missing amount from poisoning the group sum.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Storing semi-structured payloads in `json` instead of `jsonb` | Cannot create GIN indexes or use `@>`, and every query re-parses full text | Always choose `jsonb` unless raw byte-for-byte retention is legally required |
| Mixing up `->` and `->>` in filters or groupings (`payload->'plan' = 'pro'`) | Type error (`operator does not exist: jsonb = unknown`) or quoted `"pro"` labels in reports | Use `->` only for intermediate traversal and `->>` at the leaf to get SQL `text` |
| Filtering with `(payload->>'verified') = 'true'` across 40M rows backed by a GIN index | `EXPLAIN ANALYZE` ignores the GIN index and performs a `Seq Scan` | Rewrite with containment `payload @> '{"verified": true}'::jsonb` (or add an expression B-tree on `(payload->>'plan')`) |
| Checking `payload->'plan' IS NULL` to catch JSON `{"plan": null}` | `payload->'plan'` returns JSONB `'null'::jsonb`, which is **not** SQL `NULL`! | Check `payload->>'plan' IS NULL`, which maps both missing keys and JSON `null` to SQL `NULL` |
| Dumping the entire relational model into one giant `payload jsonb` blob | You lose foreign keys, `NOT NULL` guarantees, per-column planner stats, and simple queries crawl | Keep stable, required keys as native relational columns (`id`, `event_type`, `created_at`) and reserve `jsonb` for variable attributes |

## Professional judgment

Embrace **hybrid relational + JSONB design**: promote any field involved in `JOIN`s, `FOREIGN KEY`/`UNIQUE` constraints, or hot filters into first-class relational columns, and store sparse or provider-specific metadata (webhook bodies, per-tenant feature flags, category-specific specs) in `jsonb`.

When indexing `jsonb`, choose between PostgreSQL's two GIN operator classes deliberately:
- **Default `GIN (payload)` (`jsonb_ops`):** supports `@>`, `?`, `?|`, `?&`, and `jsonpath`, at a larger disk footprint.
- **`GIN (payload jsonb_path_ops)`:** supports `@>` and compatible `jsonpath` queries only, yet is typically **2x–3x smaller and faster** for containment lookups.
And if your workload only ever queries one hot scalar field (`payload->>'plan'`), a targeted expression B-tree `ON payment_events ((payload->>'plan'))` is even smaller and accelerates `ORDER BY` as well.

## Checklist

- [ ] Semi-structured columns use `jsonb` (never `json`) while core relational attributes stay native columns.
- [ ] Intermediate paths use `->` and leaf scalars extract SQL text via `->>` before casting.
- [ ] Containment predicates use `@>` so PostgreSQL can leverage GIN (`jsonb_path_ops`) indexes.
- [ ] Missing keys and JSON `null` values are handled cleanly via `->>` + `COALESCE`.
- [ ] Payloads crossing external boundaries are validated with schemas or `CHECK` constraints before storage.

:::callout[Key takeaway]{type="key"}
In PostgreSQL, **`jsonb`** shines alongside relational columns: traverse with `->`, extract clean scalars with `->>`, filter with **GIN**-indexable **`@>`** containment, and guard optional keys with `COALESCE`.
:::
