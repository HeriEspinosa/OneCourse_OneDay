---
title: Lists and comprehensions
slug: lists-and-comprehensions
objective: Clean a list of strings with a comprehension, string methods, and a set to remove duplicates.
minutes: 50
---

## The real-world situation

Marketing is about to send a campaign to customers who signed up at a trade fair. The list comes from three different forms: some emails have trailing spaces, some are in uppercase, some are repeated, and one is actually a phone number. The last send bounced 12%, and several customers got the same email twice. You are asked for a script that cleans the list before it is loaded into the email tool.

## The concept

**A list** stores values in order and can be modified. Each element has a position starting at `0`:

```python
emails = [" Ana@Mail.com", "luis@company.io", "ana@mail.com"]
emails[0]      # " Ana@Mail.com"
emails[-1]     # "ana@mail.com" (negative indexes count from the end)
len(emails)    # 3
emails[0:2]    # the first two (the end is not included)
```

**Strings are immutable.** `strip()` removes spaces at both ends and `lower()` converts to lowercase, but both return a **new** string: the original does not change.

**Comprehensions** build a new list from another one, with a transformation and an optional filter:

```python
clean = [e.strip().lower() for e in emails if "@" in e]
```

It reads like a sentence: "the clean email, **for each** email, **if** it contains an at sign". It is the idiomatic way to transform data in Python and is usually faster than a loop with `append`.

**Sets** store values without duplicates and answer `x in my_set` almost instantly, even with millions of elements. In a list, by contrast, `in` scans every element. To remove duplicates **while keeping the order**, combine the two:

```python
seen = set()
unique = []
for e in clean:
    if e not in seen:
        seen.add(e)
        unique.append(e)
```

A shorter form is `list(dict.fromkeys(clean))`, because dictionaries keep insertion order.

**Sorting:** `sorted(my_list)` returns a sorted copy; `my_list.sort()` sorts the same list and returns `None`. The `key` parameter says what to sort by: `sorted(names, key=str.lower)` ignores case.

**More everyday tools.** **Tuples** (`("Ana", 32)`) are like immutable lists: use them for records that must not change or as dictionary keys. **Unpacking** assigns several values at once (`name, age = person`) and makes code more readable than indexing. The `any()` and `all()` functions tell you whether some or all elements meet a condition without writing the loop: `any("@" not in e for e in emails)` says whether any invalid value remains. When data is huge, a **generator expression** (the comprehension in parentheses instead of brackets) produces values one at a time without building the whole list in memory, which lets you process millions of lines with minimal memory use. Finally, remember that `copy = my_list` copies nothing: both names point to the same list. To really copy it, use `my_list.copy()` or `my_list[:]`.

## Worked example

**Step 1. The data.** `[" Ana@Mail.com", "luis@company.io", "ana@mail.com ", "5512345678", "", "LUIS@company.io"]`.

**Step 2. Normalize.** With `strip().lower()` you get `"ana@mail.com"`, `"luis@company.io"`, `"ana@mail.com"`, `"5512345678"`, `""`, and `"luis@company.io"`.

**Step 3. Filter.** Only those containing `@`: the phone number and the empty string disappear.

**Step 4. Remove duplicates in order.** The `seen` set lets through the first appearance of each email: `["ana@mail.com", "luis@company.io"]`.

**Step 5. Check.** Out of 6 entries, 2 unique emails remain. Reporting how many were discarded helps marketing review the forms that produce junk.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Comparing before normalizing | The same customer appears twice | `strip().lower()` before looking for duplicates |
| `my_list = my_list.sort()` | The variable becomes `None` | Use `sorted(my_list)` or `my_list.sort()` without assigning |
| `set(my_list)` to remove duplicates | The order changes on every run | A seen set plus a list, or `dict.fromkeys` |
| Searching with `in` on a huge list | Scripts that take minutes | Turn the lookup list into a set |
| Modifying a list while looping over it | Elements silently skipped | Build a new list with a comprehension |
| Unreadable comprehensions | Three levels of `for` and `if` on one line | Go back to a normal loop with clear names |

## Professional judgment

- **Normalize at the entry point.** The earlier you clean the data, the fewer errors spread.
- **Do not mutate what you receive.** A function that returns a new list is easier to test and does not surprise its caller.
- **Choose the structure by the operation.** A list for order and iteration; a set for membership and uniqueness.
- **Readability rules.** A comprehension is ideal for transforming and filtering; if it needs comments to be understood, use a loop.

## Checklist

- [ ] I normalize strings before comparing them.
- [ ] I use comprehensions to transform and filter.
- [ ] I remove duplicates while keeping the order when it matters.
- [ ] I use a set to check membership on large data.
- [ ] My functions return new data and do not modify the input.
- [ ] I know when `sorted` returns a copy and when `.sort()` modifies the list.

:::callout[Key idea]{type="key"}
Normalize first, then compare: `"Ana@Mail.com "` and `"ana@mail.com"` are the same customer to a person, but not to Python. Use comprehensions to transform and filter, and sets to remove duplicates and search fast.
:::
