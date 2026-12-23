---
title: Dictionaries to group data
slug: dictionaries
objective: Group and total records by key with a dictionary, filtering out the ones that do not meet a condition.
minutes: 50
---

## The real-world situation

An online store exports its orders every day from the payment gateway's API: thousands of records with customer, amount, and status. The sales team wants to know how much each customer paid this month to prepare loyalty discounts, but the current report also adds up canceled and pending orders, and the totals do not match accounting. You are asked to compute it properly in Python.

## The concept

**A dictionary maps keys to values.** Looking up by key is instant, with no scanning:

```python
prices = {"coffee": 2.5, "tea": 1.8}
prices["coffee"]         # 2.5
prices["juice"] = 3.0    # adds a key
"tea" in prices          # True
prices.get("water", 0)   # 0: default value if the key does not exist
```

Asking with brackets for a key that does not exist raises `KeyError`. With `.get(key, default)` you get a safe value. Keys must be **immutable** (strings, numbers, tuples) and **unique**: assigning the same key twice replaces the value; it does not add to it.

**Records: lists of dictionaries.** What comes from an API, a CSV, or a database usually looks like this:

```python
orders = [
    {"customer": "Ana", "total": 100, "status": "paid"},
    {"customer": "Luis", "total": 50.5, "status": "paid"},
    {"customer": "Ana", "total": 20.25, "status": "cancelled"},
]
```

Each dictionary is a row, and each key is a column.

**The accumulate-by-key pattern** goes through the list once and keeps adding:

```python
totals = {}
for o in orders:
    if o["status"] != "paid":
        continue
    customer = o["customer"]
    totals[customer] = totals.get(customer, 0) + o["total"]
```

It is the equivalent of `GROUP BY` with `SUM` in SQL. The standard library offers shortcuts: `collections.defaultdict(float)` creates the initial value on its own, and `collections.Counter` counts occurrences.

**Iterating:** `.items()` gives key-value pairs, `.keys()` the keys, and `.values()` the values. A **dictionary comprehension** transforms every value at once: `{k: round(v, 2) for k, v in totals.items()}`.

**Binary decimals.** `float` values cannot represent many decimals exactly: `0.1 + 0.2` gives `0.30000000000000004`. To display amounts, round with `round(value, 2)` **at the end**, not on every addition. For exact accounting, use `decimal.Decimal` or work in integer cents.

**Patterns you will see often.** To count occurrences, `Counter(statuses)` returns how many times each status appears, and `.most_common(3)` the three most frequent. To sort a dictionary by its values, sort its pairs: `sorted(totals.items(), key=lambda pair: pair[1], reverse=True)` gives customers from highest to lowest spend. **Nested dictionaries** represent hierarchical data, such as `{"Ana": {"orders": 3, "total": 120.25}}`, but each level adds a possible `KeyError`: chain `.get()` calls or validate the structure when you receive it. To combine two dictionaries, the `|` operator creates a new one in which the second's values replace the first's. And if you will look up by a field many times, build an index first: `by_email = {c["email"]: c for c in customers}` turns each lookup into an instant query.

## Worked example

**Step 1. The data.** Four orders: Ana 100 (paid), Luis 50.5 (paid), Ana 20.25 (paid), and Luis 999 (canceled).

**Step 2. Filter.** Luis's canceled order is discarded: it is not revenue.

**Step 3. Accumulate.** Ana: 0 + 100 = 100, then 100 + 20.25 = 120.25. Luis: 0 + 50.5 = 50.5.

**Step 4. Round at the end.** `{"Ana": 120.25, "Luis": 50.5}`.

**Step 5. Cross-check.** The old report gave Luis €1,049.50 because it included the canceled order. With the filter, the totals match accounting.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `totals[customer] += total` with no initial value | `KeyError` on each customer's first order | `totals.get(customer, 0)` or `defaultdict` |
| Adding up every status | Totals that do not match accounting | Filter by the right status before accumulating |
| Rounding on every addition | Cent differences on large totals | Round only when presenting |
| Using lists as keys | `TypeError: unhashable type` | Use tuples or strings |
| Searching a list that should be a dictionary | Slow nested loops | Index by identifier in a dictionary |
| Misspelled key names | `KeyError` in production | Constants or record validation |

## Professional judgment

- **A dictionary when you look up by identifier.** A customer by email or a product by code.
- **Filter before aggregating.** Decide which records count and document the rule.
- **Money deserves precision.** `round` is enough for display; for invoicing, use `Decimal` or integer cents.
- **Choose stable, explicit key names.** `"total_eur"` states the unit; `"t"` forces people to guess. In shared reports, key names end up as columns that other people read, so agree on them with those readers.
- **Validate the shape of external data.** An API can rename a field and silently break the report.

## Checklist

- [ ] I use `.get()` or `defaultdict` to accumulate without `KeyError`.
- [ ] I filter records before adding them up.
- [ ] I round only when presenting the result.
- [ ] I know when to use `Decimal` instead of `float`.
- [ ] I iterate over dictionaries with `.items()`.
- [ ] I choose a dictionary or a list based on how I will look the data up.

:::callout[Key idea]{type="key"}
A dictionary is the tool for grouping and looking up by key: go through the records once, filter out the ones that do not count, accumulate with `.get(key, 0)`, and round only at the end.
:::
