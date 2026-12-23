---
title: Joining tables with XLOOKUP
slug: joining-tables-with-xlookup
objective: Combine data from two tables with XLOOKUP, handle values that are not found and choose the right match type.
minutes: 50
---

## The real-world situation

Joaquín has the quarter's orders in one table, with the customer code, and the customer data in another: code, name and segment. The director wants sales by segment. Joaquín used `VLOOKUP` without the fourth argument, and the report showed the "SMB" segment had grown 40%. It was false: the approximate lookup had assigned many orders another customer's segment, without any warning. On top of that, 120 orders returned `#N/A` because some codes had a trailing space. A badly built join produces numbers that look right and are not.

## The concept

Bringing a value from another table using a shared key is a **lookup**. `XLOOKUP`, available in Microsoft 365 and in Excel 2021 and later, is the recommended way:

```text
=XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])
```

| Argument | What it is |
|---|---|
| `lookup_value` | What you look for (the order's customer code) |
| `lookup_array` | Where you look (the Customers code column) |
| `return_array` | Which column you return (Segment) |
| `if_not_found` | Value when there is no match, instead of `#N/A` |
| `match_mode` | `0` exact (default), `-1` exact or next smaller, `1` exact or next larger, `2` wildcards |
| `search_mode` | `1` from the first (default), `-1` from the last |

**Why it is better than `VLOOKUP`:**

1. **Exact match by default.** `VLOOKUP` uses approximate match if you omit the fourth argument and can return a wrong value without warning.
2. **It looks to the left:** the return column can come before the lookup column.
3. **It does not break when you insert columns**, because it does not use a fixed column number.
4. **It handles "not found"** without wrapping everything in `IFERROR`.

**Approximate match for tiers.** To assign a commission based on sales tiers (0, 1,000, 5,000, 10,000), you look up the tier immediately below with `match_mode` set to `-1`.

**The key must be unique and clean.** If a code appears twice in the customers table, `XLOOKUP` returns the first one and hides the duplicate. And `"C-001"` is not the same as `"C-001 "`, nor is the number `1001` the same as `1001` stored as text.

## Worked example

Joaquín rebuilds the join step by step:

1. **Clean the keys** in a helper column: `=TRIM([@Customer])`, and convert codes stored as text into numbers.
2. **Check for duplicates** in Customers: `=COUNTIF(Customers[Code], [@Code])` must return 1 on every row. Two repeated customers turn up, and Joaquín alerts the master data team.
3. **Join** with an exact match and an explicit value for missing ones:

```text
=XLOOKUP([@CleanCustomer], Customers[Code], Customers[Segment], "No customer")
```

4. **Count the missing ones:** `=COUNTIF(Orders[Segment], "No customer")` returns 3. Joaquín checks them one by one: they are new customers not yet in the master table.
5. **Validate:** the sum of sales by segment matches the total of all orders.

For tiered commissions, Joaquín uses `=XLOOKUP([@Amount], Tiers[From], Tiers[Commission], , -1)`: a 7,200 sale returns the commission for the tier starting at 5,000. The real growth of "SMB" turns out to be 6%.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| `VLOOKUP` without the fourth argument | It uses approximate match and returns wrong values | Use `XLOOKUP` or pass `FALSE` as the fourth argument |
| Hiding every error with `IFERROR` | Misspelled keys that need review get hidden | Use explicit text such as "No customer" and count them |
| Keys with spaces or numbers stored as text | The lookup misses matches that "look the same" | Clean with `TRIM` and convert types before joining |
| Duplicate keys in the lookup table | The first value is returned without warning | Check that each key appears only once |
| Looking up by name instead of code | Names change and get written many ways | Use unique identifiers |
| Not validating the join result | Errors flow into the report | Check that totals match before and after |

## Professional judgment

A sound analyst treats every join as a risky operation. Before looking up, they check that the key is unique and clean; during the lookup, they use exact match and a visible value for missing ones; afterward, they count the unmatched cases and check that totals match. They do not hide errors: they investigate them, because they often reveal problems in the master data. When joins repeat every week with data from several sources, they consider combining them in Power Query, which documents the steps and refreshes with one click.

## Checklist

- [ ] The lookup key is a unique code, not a name.
- [ ] I cleaned spaces and data types in both tables.
- [ ] I checked there are no duplicate keys in the lookup table.
- [ ] I use exact match except for tier lookups.
- [ ] Missing values show an explicit value, and I counted them.
- [ ] I investigated every unmatched case.
- [ ] Totals match before and after the join.

:::callout[Key idea]{type="key"}
A join is only reliable if the key is unique and clean, the match is exact and missing values are counted and investigated. Use XLOOKUP and check that totals match before presenting the result.
:::
