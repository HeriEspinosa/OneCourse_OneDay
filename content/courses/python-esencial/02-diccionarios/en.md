---
title: Dictionaries to group data
slug: dictionaries
objective: Group and total records by key with a dictionary, filtering out the ones that do not meet a condition.
minutes: 50
---

## A dictionary maps keys to values

A **dictionary** (`dict`) stores *key → value* pairs. Looking up by key is immediate, with no scanning:

```python
prices = {"coffee": 2.5, "tea": 1.8}
prices["coffee"]         # 2.5
prices["juice"] = 3.0    # adds a key
"tea" in prices          # True
prices.get("water", 0)   # 0: default value if the key does not exist
```

Asking for a missing key with brackets (`prices["water"]`) raises `KeyError`. With `.get(key, default)` you get a safe value.

## Records: lists of dictionaries

Data coming from an API, a CSV or a database usually looks like this:

```python
orders = [
    {"customer": "Ana", "total": 100, "status": "paid"},
    {"customer": "Luis", "total": 50.5, "status": "paid"},
    {"customer": "Ana", "total": 20.25, "status": "cancelled"},
]
```

Each dictionary is a row and each key a column. You access it with `order["total"]`.

## The accumulate-by-key pattern

To get the total per customer you walk the list once and keep adding into a dictionary:

```python
totals = {}
for o in orders:
    if o["status"] != "paid":
        continue
    customer = o["customer"]
    totals[customer] = totals.get(customer, 0) + o["total"]
```

`totals.get(customer, 0)` returns what has been accumulated, or `0` the first time. It is Python's equivalent of SQL's `GROUP BY` with `SUM`. The standard library offers shortcuts for the same thing: `collections.defaultdict(float)`, and `collections.Counter` for counting.

## List or dictionary?

Use a **list** when order matters and you will walk every element. Use a **dictionary** when you need to find something by its identifier: a customer by email, a product by code. Keys must be immutable (strings, numbers or tuples) and unique: assigning the same key twice replaces the previous value, it does not add to it.

## Looping over a dictionary

```python
for customer, total in totals.items():
    print(customer, total)
```

`.keys()`, `.values()` and `.items()` return views to walk keys, values or pairs.

:::callout[Watch out for decimals]{type="warning"}
`float` numbers are binary: `0.1 + 0.2` gives `0.30000000000000004`. To display amounts, round with `round(value, 2)`. For real accounting, where every cent counts, use `decimal.Decimal` or work in integer cents.
:::

In the practice you will total paid orders per customer; cancelled and pending ones must not add up.
