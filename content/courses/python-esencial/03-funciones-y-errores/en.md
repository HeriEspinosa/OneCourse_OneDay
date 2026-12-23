---
title: Functions and error handling
slug: functions-and-errors
objective: Write a function that converts text data with try/except, discards invalid values, and returns None when there is no data.
minutes: 50
---

## The real-world situation

A lab exports its sensors' temperature readings from a spreadsheet every night. The script that computes the daily average crashes several times a month: one technician typed `"N/A"` into a cell, another used a comma as the decimal separator (`"1,5"`), and a disconnected sensor left empty cells. When it fails, nobody gets the report until the next day. You are asked to make the calculation survive bad data, without inventing results.

## The concept

**A function is a promise.** It receives data (parameters), does a job, and returns a result with `return`. If it reaches the end without `return`, it returns `None`:

```python
def vat(price: float, rate: float = 0.16) -> float:
    """Return the tax on a price."""
    return round(price * rate, 2)

vat(100)        # 16.0 (uses the default rate)
vat(100, 0.21)  # 21.0
```

**Parameters with default values** cover the common case. **Type annotations** (`: float`, `-> float`) do not change execution, but they document the contract and let editors and checkers catch mistakes. The docstring explains what the function does.

**Real data is dirty.** `float("12.5")` works, and so does `float(" 7 ")`, because it ignores spaces at both ends. But `float("N/A")`, `float("1,5")`, and `float("")` raise a `ValueError` **exception**. If nobody catches it, the program stops.

**try / except: catch what you expect.**

```python
def to_number(text: str) -> float | None:
    try:
        return float(text)
    except ValueError:
        return None
```

- `try` contains what may fail.
- `except ValueError` catches **only** that type of error. A bare `except:` would also hide programming errors, such as a misspelled name.
- `else` runs if there was no error, and `finally` always runs: it is useful for releasing resources.
- `raise` throws your own exception when the caller must find out about the problem.

Python favors the **EAFP** style ("easier to ask for forgiveness than permission"): try the operation and handle the failure, instead of checking in advance every way a string might not be a number.

**Design for the empty case.** The average of a list with no valid values is not `0`: it is **unknown**. Returning `None` forces the caller to decide what to do, instead of hiding the problem behind a zero that looks like real data. Besides, dividing by zero would raise `ZeroDivisionError`.

**Return None or raise an exception?** Return `None` when "no result" is a legitimate, expected answer, such as the average of an empty list. Raise an exception when the caller made a mistake they must fix, such as passing a number where a list was expected, or when continuing would produce corrupt data. When you raise it, include a message that helps resolve it: `raise ValueError(f"rate out of range: {rate}")` saves hours of debugging compared with a generic error. For errors specific to your domain you can define your own exceptions, such as `class InvalidReading(ValueError)`, so the caller can catch only those. If you catch an exception to add context, re-raise it with `raise NewError(...) from error`: the full chain is preserved, and the log shows the real origin of the problem.

## Worked example

**Step 1. The data.** `["21.5", " 22 ", "N/A", "", "1,5", "23"]`.

**Step 2. Convert one by one.** `21.5`, `22.0`, and `23.0` convert fine. `"N/A"`, `""`, and `"1,5"` raise `ValueError`, which is caught: the value is discarded and the loop continues.

**Step 3. Compute.** There are 3 valid values: (21.5 + 22 + 23) / 3 = **22.17**.

**Step 4. The empty case.** If every cell that day were `"N/A"`, the function would return `None`, and the report would say "no valid readings" instead of an average of 0 °C, which would alarm the whole lab.

**Step 5. Report.** Besides the average, it is worth recording how many values were discarded: 3 out of 6 is a sign that something is wrong with data capture.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `except:` or `except Exception:` for everything | Programming errors go unnoticed | Catch only the expected type, such as `ValueError` |
| Returning 0 when there is no data | Averages of 0 that look real | Return `None` and decide outside what to show |
| Catching and logging nothing | Data silently lost | Count or log the discarded values |
| A huge `try` block | You do not know which line failed | Wrap only the operation that may fail |
| Functions that do everything | Impossible to test piece by piece | Separate "convert" from "compute" |
| Mutable default parameters (`def f(x=[])`) | Data that accumulates between calls | Use `None` as the default and create the list inside |

## Professional judgment

- **Fail explicitly or in a controlled way, never silently.** Discarding is fine if it is counted and documented.
- **One function, one responsibility.** Small functions are easier to test and reuse.
- **Distinguish invalid data from program errors.** The former are handled; the latter must be visible.
- **Annotate the types of public functions.** It is documentation that tools can check.

## Checklist

- [ ] My functions have a clear name, a docstring, and types.
- [ ] I catch only the exceptions I expect.
- [ ] The `try` block wraps only the operation that may fail.
- [ ] I return `None` when the result is unknown.
- [ ] I count or log discarded data.
- [ ] I do not use mutable default values.

:::callout[Key idea]{type="key"}
A robust function catches only the errors it expects, discards invalid data without stopping the program, and returns `None` when the result is unknown, instead of inventing a zero.
:::
