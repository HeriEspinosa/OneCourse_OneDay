---
title: Joining tables with XLOOKUP
slug: joining-tables-with-xlookup
objective: Combine data from two tables with XLOOKUP, handle values that are not found and choose the right match type.
minutes: 40
---

## The everyday problem

You have orders in one table (with the customer code) and customer data in another (code, name, segment). To analyze sales by segment you need to **bring** the segment into each order. That is a lookup.

## XLOOKUP

Available in Microsoft 365 and in Excel 2021 and later, it improves on `VLOOKUP` in every way:

```text
=XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])
```

```text
=XLOOKUP([@Customer], Customers[Code], Customers[Segment], "No customer")
```

| Argument | What it is |
|---|---|
| `lookup_value` | What you look for (the order's code) |
| `lookup_array` | Where you look for it (the Customers code column) |
| `return_array` | Which column you return (Segment) |
| `if_not_found` | Text or value when it is missing, instead of `#N/A` |
| `match_mode` | `0` exact (**default**), `-1` exact or next smaller, `1` exact or next larger, `2` wildcards |
| `search_mode` | `1` from the first item (default), `-1` from the last |

## Why it beats VLOOKUP

1. **Exact match by default.** `VLOOKUP` uses an **approximate** match if you omit the fourth argument and can return the wrong value without warning.
2. **Looks to the left.** The return column can come before the lookup column.
3. **Does not break when you insert columns**, because it does not use a fixed column number.
4. **Handles "not found"** without wrapping everything in `IFERROR`.

## Approximate match: tiers

To assign a commission by sales tier (0, 1,000, 5,000, 10,000…), you look up the **tier immediately below**:

```text
=XLOOKUP(C2, Tiers[From], Tiers[Commission], , -1)
```

With 7,200 in sales it returns the commission of the 5,000 tier.

:::callout[Invisible spaces break lookups]{type="warning"}
`"C-001"` and `"C-001 "` are not equal. If a lookup fails with data that "looks the same", clean the column with `TRIM` and check that numeric codes are not stored as text.
:::
