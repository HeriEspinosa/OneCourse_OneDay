---
title: Reproducible analysis
slug: reproducible-analysis
objective: Structure a reproducible pandas analysis with a pinned environment, tested functions, data validation and documented assumptions.
minutes: 50
---

## The real-world situation

In March, Paula, an analyst at a supermarket chain, presented an analysis of loyalty card churn that convinced leadership: 18% of customers stopped shopping after a price increase. In June, Paula is asked to repeat it with new data. The notebook does not work: the cells were run in an order nobody remembers, an intermediate variable no longer exists, the upgrade to pandas 3 changed a column's type, and the customer file now has a renamed column. When Paula finally gets a number, it is 11%. Nobody knows whether churn went down or the March analysis was wrong. Leadership had approved a €200,000 campaign based on that figure.

## The concept

An analysis is **reproducible** when someone else, or you six months from now, can get the same result from the same data and run the process on new data without relying on anyone's memory. It rests on five practices:

**1. A pinned environment.** The Python and library versions are declared in a file (`pyproject.toml` with a lock file, or `requirements.txt` with exact versions such as `pandas==3.1.1`). Managers such as **uv** create the same environment on any machine.

**2. Project structure.**

```text
churn-analysis/
├── data/raw/          # original data, never modified
├── data/processed/    # regenerable intermediate outputs
├── src/cleaning.py    # reusable functions
├── tests/             # tests for those functions
├── notebooks/         # exploration and charts
└── README.md          # how to run it and what it assumes
```

**3. Tested functions.** Important logic (cleaning, the definition of "churn," calculations) lives in named functions, not loose cells, and has `pytest` tests on small, known cases.

**4. Input data validation.** Before analyzing, the code checks what it assumes: expected columns, types, ranges, unique keys. If something changes, it fails with a clear message instead of silently producing a different number. This can be done with `assert` or with libraries such as **pandera**.

```python
def validate_customers(df: pd.DataFrame) -> pd.DataFrame:
    expected = {"customer_id", "signup_date", "last_purchase", "segment"}
    missing = expected - set(df.columns)
    assert not missing, f"Missing columns: {missing}"
    assert df["customer_id"].is_unique, "There are duplicate customers"
    assert (df["last_purchase"] >= df["signup_date"]).all(), "Inconsistent dates"
    return df
```

**5. Assumptions and version control.** The code goes into a Git repository (without personal data or credentials). Business decisions, such as "churn = 90 days without buying," are written down next to the result.

**Notebooks, yes, but with discipline:** before sharing a notebook, restart the kernel and run every cell from top to bottom. If it fails, it is not reproducible.

## Worked example

Paula rebuilds the analysis:

1. **Pins the environment:** `uv init` and `uv add pandas==3.1.1 pyarrow pytest`. The lock file goes into the repository.
2. **Writes the definition as a function** and tests it:

```python
def is_churned(last_purchase: pd.Series, cutoff: pd.Timestamp, days: int = 90) -> pd.Series:
    return (cutoff - last_purchase).dt.days > days

def test_is_churned():
    cutoff = pd.Timestamp("2026-06-30")
    purchases = pd.to_datetime(pd.Series(["2026-06-01", "2026-03-01", "2026-04-01"]))
    assert is_churned(purchases, cutoff).tolist() == [False, True, False]
```

3. **Validates the input:** `validate_customers` immediately catches the renamed column (`last_purch` instead of `last_purchase`).
4. **Finds the cause:** reproducing March with the tested function gives 12%, not 18%. The original notebook used 60 days in one cell and 90 in another.
5. **Documents:** the README explains how to run the analysis with a single command, the churn definition and the cutoff date.

Paula tells leadership that March churn was 12% and June churn is 11%, explains the mistake and proposes reviewing the size of the campaign.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Running cells out of order | Results nobody can repeat | Restart and run everything before sharing |
| Not pinning versions | An upgrade changes the results | A lock file with exact versions |
| Business logic spread across cells | Contradictory definitions | Named functions with tests |
| Assuming the data's structure | Different numbers with no visible error | Validate columns, types and keys on load |
| Pushing personal data to the repository | Legal and security risk | Exclude `data/` with `.gitignore` |
| Reporting a figure without its assumptions | Decisions based on definitions nobody knows | Document definitions and the cutoff date |

## Professional judgment

An analysis that drives expensive decisions must be auditable. A professional distinguishes **exploration**, where a messy notebook is useful, from **delivery**, which demands ordered, tested and versioned code. They invest in reproducibility in proportion to the impact: a quick chart for a meeting does not need tests, but an analysis that decides a €200,000 campaign does. When they find a mistake in an analysis already presented, they report it early, with the corrected figure, because trust in the data is worth more than pride. And they write the README for the person who will inherit it without being able to ask them anything.

## Checklist

- [ ] I pinned the environment's versions in a lock file.
- [ ] I separated raw data, processed data, code and notebooks.
- [ ] I moved business logic into functions with tests.
- [ ] I validated columns, types, ranges and keys when loading the data.
- [ ] I restarted and ran everything top to bottom before sharing.
- [ ] I excluded personal data and credentials from the repository.
- [ ] I documented the assumptions, definitions and how to run the analysis.

:::callout[Key idea]{type="key"}
A reproducible analysis pins its environment, validates what it assumes about the data, keeps its logic in tested functions and documents its definitions, so anyone can repeat it and trust it.
:::
