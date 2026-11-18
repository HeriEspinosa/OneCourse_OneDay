---
title: Functions and error handling
slug: functions-and-errors
objective: Write a function that converts text data with try/except, discards invalid values and returns None when there is no data.
minutes: 50
---

## A function is a promise

A **function** receives data (parameters), does a job and returns a result with `return`. If it reaches the end without `return`, it returns `None`:

```python
def tax(price, rate=0.16):
    """Return the tax on a price."""
    return round(price * rate, 2)

tax(100)        # 16.0  (uses the default rate)
tax(100, 0.21)  # 21.0
```

**Parameters with default values** make the function convenient in the common case and flexible in the others. The triple-quoted string (*docstring*) documents what it does.

## Real data comes dirty

A file exported from a spreadsheet brings `"12.5"`, `" 7 "`, `""`, `"N/A"` or `"1,5"`. `float("12.5")` works; `float("N/A")` **raises an exception**, `ValueError`, and if nobody catches it, it stops the program.

```python
float(" 7 ")   # 7.0  (ignores surrounding spaces)
float("1,5")   # ValueError: Python uses a decimal point
float("")      # ValueError
```

## try / except: catch what you expect

```python
def to_number(text):
    try:
        return float(text)
    except ValueError:
        return None
```

- The `try` block holds what can fail.
- `except ValueError` catches **only** that kind of error. Never use a bare `except:`: it would also hide programming errors, such as a misspelled name.
- There are also `else` (runs if there was no error) and `finally` (always runs, useful for closing files).

Python favors this style, called **EAFP** (*easier to ask for forgiveness than permission*): try the operation and handle the failure, instead of checking in advance every way a string might not be a number.

## Design for the empty case

What is the average of a list with no valid value? It is not `0`: it is **unknown**. Returning `None` forces the caller to decide what to do, instead of hiding the problem behind a zero that looks like real data. Besides, dividing by a count of zero would raise `ZeroDivisionError`.

:::callout[One function, one responsibility]{type="tip"}
Separate "convert one value" from "compute the average". Small functions are easier to test and reuse.
:::

In the practice you will compute a robust average from strings with invalid values mixed in.
