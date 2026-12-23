---
title: Performance and large data
slug: performance-and-large-data
objective: Diagnose and reduce an analysis's memory use and run time with suitable dtypes, Parquet, vectorization and the right tool.
minutes: 50
---

## The real-world situation

Diego, an analyst at a travel booking platform, receives a 6 GB CSV with 40 million searches. Diego's laptop has 16 GB of memory. Loading it with `read_csv` makes the process take more than 14 GB, and the system freezes. When Diego finally manages to load a sample, the script takes 35 minutes because it classifies each search with `apply` and a row-by-row function. Diego's manager proposes buying a bigger server. Diego suspects the problem is not the machine but the way pandas is being used.

## The concept

**Measure before optimizing.** `df.info(memory_usage="deep")` and `df.memory_usage(deep=True)` show how much memory each column takes. A DataFrame in memory usually takes considerably more than the CSV file, mostly because of text columns.

**Read only what you need:**

```python
searches = pd.read_csv(
    "searches.csv",
    usecols=["date", "origin", "destination", "device", "price"],
    dtype={"origin": "category", "destination": "category", "device": "category",
           "price": "float32"},
    parse_dates=["date"],
)
```

**Choose suitable dtypes:**

| Type | When to use it | Effect |
|---|---|---|
| `category` | Text with few distinct values (country, device) | Stores each value once, plus integer codes |
| `int32`, `float32` | Numbers that fit in less precision | Half the memory of 64-bit types |
| PyArrow-backed `str` | Free text (pandas 3 uses it if PyArrow is installed) | Less memory and faster text operations |
| `bool` | Yes/no flags | One byte per value |

**File formats.** **Parquet** is a columnar, compressed, typed format: it reads much faster than a CSV, takes less space and lets you load only some columns (`pd.read_parquet("x.parquet", columns=[...])`). For data analyzed many times, converting the CSV to Parquet once pays off quickly.

**New in pandas 3.1:** `read_csv` reads local uncompressed files of 5 MB or more in parallel, with a thread count controlled by the `mode.max_threads` option.

**Vectorize:** operations on whole columns run in compiled code.

| Slow | Fast |
|---|---|
| `df.apply(lambda r: ..., axis=1)` | Column arithmetic: `df["a"] * df["b"]` |
| `if` inside `apply` | `np.where(cond, a, b)` or `np.select(conditions, values)` |
| Loops with `iterrows()` | `groupby`, `merge`, `map` with a dictionary |

**In chunks, and other tools.** With `read_csv(..., chunksize=1_000_000)` you process a huge file in blocks and accumulate the results. When data does not fit in memory, or the analysis repeats daily over tens of gigabytes, engines such as **DuckDB** (SQL over Parquet files) or **Polars** (DataFrames with lazy, multithreaded execution) are usually a better choice than forcing pandas.

## Worked example

Diego measures first with a one-million-row sample:

```python
sample = pd.read_csv("searches.csv", nrows=1_000_000)
sample.memory_usage(deep=True).sum() / 1e6      # 412 MB → about 16 GB for 40 million
```

Then Diego makes three changes:

1. **`usecols` and `dtype`:** of 14 columns, 5 are loaded, with three categoricals and the price as `float32`. The sample drops to 38 MB, so the 40 million rows fit in about 1.5 GB.
2. **Parquet:** the CSV is converted once. The file goes from 6 GB to 900 MB, and loading goes from 3 minutes to 8 seconds.
3. **Vectorizing the classification:**

```python
# Before: 35 minutes
searches["band"] = searches.apply(lambda r: "high" if r["price"] > 300 else "low", axis=1)
# After: under 1 second
searches["band"] = np.where(searches["price"] > 300, "high", "low")
```

The full analysis goes from being impossible to run to finishing in under a minute on the same laptop, without buying any server.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Optimizing without measuring | Effort goes into what is not the bottleneck | `memory_usage(deep=True)` and timing |
| Loading every column "just in case" | Memory runs out | `usecols` with the columns you need |
| `apply(axis=1)` for simple calculations | Scripts hundreds of times slower | Vectorized operations and `np.where` |
| `category` on columns with millions of distinct values | More memory, not less | `category` only with few distinct values |
| Re-reading the CSV every day | Minutes lost on every run | Convert to Parquet once |
| Buying machines before reviewing the code | Unnecessary cost | Dtypes, format and vectorization first |

## Professional judgment

Performance is diagnosed, not guessed. A professional **measures** memory and time, identifies the slowest step and tackles it first, because optimizing the rest rarely shows. They prefer simple, high-impact changes (columns, dtypes, Parquet, vectorization) over complex solutions. They check that the optimization **does not change the result**: `float32` has less precision and can alter large sums, so it is reserved for columns where that precision is enough. And they know when pandas stops being the right tool: if the data regularly exceeds memory, DuckDB or Polars solve the problem better than any trick. While exploring, working with a representative sample is often enough: it speeds up every iteration, and the full run is reserved for the final result. Whatever they change, they leave a comment explaining why, so nobody undoes an optimization by accident.

## Checklist

- [ ] I measured memory per column and the time of each step.
- [ ] I loaded only the necessary columns with `usecols`.
- [ ] I assigned suitable dtypes: `category` and smaller integers and floats.
- [ ] I converted reused data to Parquet.
- [ ] I replaced `apply` and loops with vectorized operations.
- [ ] I checked that results do not change after optimizing.
- [ ] I considered DuckDB or Polars if the data does not fit in memory.

:::callout[Key idea]{type="key"}
Measure first: load only the columns you need, use suitable dtypes and Parquet, vectorize, and switch tools when the data does not fit in memory.
:::
