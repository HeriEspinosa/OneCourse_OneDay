---
title: Lists and comprehensions
slug: lists-and-comprehensions
objective: Clean a list of strings with a comprehension, string methods and a set to remove duplicates.
minutes: 45
---

## The list, the everyday structure

A **list** stores values in order and can be modified. It is written between square brackets and each element has a position starting at `0`:

```python
emails = [" Ana@Mail.com", "luis@company.io", "ana@mail.com"]
emails[0]      # " Ana@Mail.com"
emails[-1]     # "ana@mail.com"  (negative indexes count from the end)
len(emails)    # 3
emails[0:2]    # the first two (the end is not included)
```

## Loop and transform

The `for` loop walks the elements directly, without indexes:

```python
clean = []
for email in emails:
    clean.append(email.strip().lower())
```

`strip()` removes spaces at the start and end and `lower()` converts to lowercase. Strings in Python are **immutable**: these methods return a new string, they do not change the original.

## Comprehensions: the same loop in one line

A **list comprehension** builds a new list from another one, with an optional transformation and filter:

```python
clean = [e.strip().lower() for e in emails if "@" in e]
```

It reads like a sentence: "the clean email, **for each** email, **if** it contains an at sign". It is the idiomatic way to transform data in Python and is usually faster than a loop with `append`.

## Sets to avoid repeats

A **set** stores values without duplicates and answers `x in my_set` almost instantly, even with millions of elements. To remove duplicates **while keeping the order** of appearance you combine it with a list:

```python
seen = set()
unique = []
for e in clean:
    if e not in seen:
        seen.add(e)
        unique.append(e)
```

A shorter way is `list(dict.fromkeys(clean))`: since Python 3.7, dictionaries keep insertion order.

:::callout[Normalize first, compare later]{type="key"}
`"Ana@Mail.com "` and `"ana@mail.com"` are the same email to a person, but not to Python. Clean before looking for duplicates or you will count the same customer twice.
:::

## Sorting and searching

```python
prices = [120, 45, 300, 80]
sorted(prices)                  # [45, 80, 120, 300] — a NEW list
prices.sort(reverse=True)       # sorts the SAME list, highest first
'ana@mail.com' in emails        # True/False: is it in the list?

names = ['marta', 'Ana', 'luis']
sorted(names, key=str.lower)    # ['Ana', 'luis', 'marta'] regardless of case

for position, name in enumerate(names, start=1):
    print(position, name)       # 1 marta, 2 Ana, 3 luis
```

`sorted()` returns a copy and leaves the original untouched; `.sort()` changes the list and returns `None` (a frequent mistake is writing `items = items.sort()` and ending up with no data). The `key` parameter takes a function that says **what** to sort by.

In the practice you will clean a list of emails with spaces, uppercase letters, repeats and invalid values.
