---
title: Top-N and pagination with LIMIT and OFFSET
slug: top-n-and-pagination
objective: Query Top-N rankings and deterministic table pages using ORDER BY, LIMIT, and OFFSET without duplicating or skipping rows.
minutes: 50
---

## Real-world situation

You are a backend engineer maintaining an e-commerce catalog with 120,000 products. Support forwards customer complaints: moving from page 1 to page 2 of highest-priced items shows the same television twice while a coffee maker at the identical price never appears at all. Checking the endpoint reveals `SELECT id, name, price FROM products WHERE active = true ORDER BY price DESC LIMIT 20 OFFSET 20`. Because multiple products share the exact price (`199.99`) and there is no deterministic tie-breaker, PostgreSQL is free to shuffle tied rows between requests, breaking pagination in front of live shoppers.

## The concept

In SQL, **`LIMIT`** and **`OFFSET`** slice the final output **after** `WHERE` filters rows and `ORDER BY` sorts them:

- **`LIMIT n`** caps the returned set to at most `n` rows (ideal for Top-5 / Top-10 rankings or an API page size).
- **`OFFSET k`** skips the first `k` rows of the sorted result before emitting up to `n` rows.

For 1-indexed pagination with a given `page_size`, the exact formula is:

- **Page 1:** `LIMIT page_size OFFSET 0`
- **Page *p*:** `LIMIT page_size OFFSET (p - 1) * page_size`

For instance, **page 2** at **3 items per page** requires `LIMIT 3 OFFSET 3` (skip the first 3 rows from page 1 and return positions 4, 5, and 6).

One non-negotiable rule in PostgreSQL: **`LIMIT` and `OFFSET` without a fully deterministic `ORDER BY` are a latent bug**. Whenever your primary sort column allows ties (such as `price` or `created_date`), always finish `ORDER BY` with a unique column (typically the `PRIMARY KEY` `id`) so every row holds an exact, repeatable rank across page boundaries.

## Worked example

Consider this retail `products` table:

```sql
CREATE TABLE products (
  id       int PRIMARY KEY,
  name     text NOT NULL,
  category text NOT NULL, -- 'electronics' | 'home' | 'apparel'
  price    numeric(10,2) NOT NULL,
  stock    int NOT NULL,
  active   boolean NOT NULL
);
```

Suppose you need **page 2** (3 products per page) of **active** (`active = true`), **in-stock** (`stock > 0`) products in `'electronics'` or `'home'`, sorted from highest to lowest price with ties broken by `id ASC`:

| id | name | category | price | stock | active | Eligible? |
|---|---|---|---|---|---|---|
| 1 | 4K Monitor | electronics | 500.00 | 8 | true | Yes (rank 1) |
| 2 | Espresso Pro | home | 300.00 | 4 | true | Yes (rank 2) |
| 3 | Headphones | electronics | 200.00 | 10 | true | Yes (rank 3) |
| 4 | Blender | home | 200.00 | 5 | true | Yes (rank 4) |
| 5 | Keyboard | electronics | 120.00 | 0 | true | No (out of stock) |
| 6 | Desk Lamp | home | 90.00 | 12 | true | Yes (rank 5) |
| 7 | Jacket | apparel | 450.00 | 6 | true | No (apparel) |
| 8 | Game Console | electronics | 600.00 | 3 | false | No (inactive) |

First `WHERE` eliminates ineligible rows (`5`, `7`, and `8`). Five eligible items remain sorted by `price DESC, id ASC`: `1` (500), `2` (300), `3` (200), `4` (200), and `6` (90). Notice how the `200.00` tie deterministically places `3` at the end of page 1 and `4` at the start of page 2.

```sql
SELECT id, name, price
FROM products
WHERE active = true
  AND stock > 0
  AND category IN ('electronics', 'home')
ORDER BY price DESC, id ASC
LIMIT 3 OFFSET 3;
```

Applying `LIMIT 3 OFFSET 3` skips ranks 1–3 and returns ranks 4 and 5 (a partial final page of 2 rows):

| id | name | price |
|---|---|---|
| 4 | Blender | 200.00 |
| 6 | Desk Lamp | 90.00 |

If three or fewer products match, the query cleanly returns an empty result (`0` rows) without error.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Off-by-one offset math (`OFFSET 2` instead of `OFFSET 3` for page 2 of 3) | The last row on page 1 reappears as the first row on page 2 | Always compute `OFFSET (page - 1) * page_size` |
| Using `LIMIT` / `OFFSET` without a unique tie-breaker in `ORDER BY` | Tied items duplicate across pages or vanish completely | Append `id ASC` (or another unique key) at the end of `ORDER BY` |
| Filtering `stock` or `active` in application code after `LIMIT` | Pages show fewer rows than requested because rows were dropped post-slice | Place every eligibility predicate inside `WHERE` before `ORDER BY` and `LIMIT` |
| Deep offsets (`OFFSET 100000`) on multi-million-row tables | High page numbers take seconds because PostgreSQL still scans and discards 100,000 rows | Switch high-volume feeds and APIs to keyset (cursor) pagination |
| Forgetting that `ORDER BY col DESC` puts `NULL`s first in PostgreSQL | Products with a missing (`NULL`) price float to the top of page 1 | On nullable sort columns, write `ORDER BY price DESC NULLS LAST, id ASC` |

## Professional judgment

`LIMIT` with `OFFSET` is clean, idiomatic, and entirely appropriate for admin tables, Top-N reports, and moderate catalogs where users jump directly to arbitrary pages (such as "Page 4").

However, senior engineers watch for **two production trade-offs**:

1. **Deep-offset cost:** PostgreSQL cannot jump straight to row 50,000; it computes and discards the first 50,000 rows on every request. For sequential browsing at scale, use **keyset (cursor) pagination**: `WHERE (price, id) < (last_price, last_id) ORDER BY price DESC, id ASC LIMIT 20`, which hits a composite index in near-constant time.
2. **Pagination drift:** if a new high-priced item is inserted while a user reads page 1, `OFFSET` shifts the last item of page 1 onto the top of page 2. Keyset pagination eliminates drift in live-updating feeds as well.

Standard SQL also defines `FETCH FIRST 3 ROWS ONLY` (supported in PostgreSQL), though `LIMIT` and `OFFSET` remain the standard convention across PostgreSQL codebases.

## Checklist

- [ ] Applied all business filters in `WHERE` before sorting and slicing with `LIMIT` / `OFFSET`.
- [ ] Computed the offset using `(page - 1) * page_size`.
- [ ] Ended `ORDER BY` with a unique tie-breaker column (`id ASC`) so page boundaries stay stable.
- [ ] Checked how the query behaves when the requested page is partial or empty.
- [ ] Considered whether table size and traffic call for `OFFSET` or keyset pagination.

:::callout[Key takeaway]{type="key"}
SQL pagination is only reliable when eligibility filters live in `WHERE`, `OFFSET` follows `(page − 1) × size`, and `ORDER BY` ends with a unique tie-breaker.
:::
