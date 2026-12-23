---
title: Dates and time series
slug: dates-and-time-series
objective: Convert and aggregate dates with to_datetime, resample and rolling, filling empty periods so months can be compared without errors.
minutes: 50
---

## The real-world situation

Nuria, an analyst at a gym chain, prepares the monthly revenue chart for a location that closed in August for renovation. Nuria groups sales by month with `groupby` and calculates growth with `pct_change()`. The chart jumps from July to September as if they were consecutive months, and the report announces "4% growth over the previous month" in September, when it is really comparing with July. On top of that, 300 memberships have their date written as "15/09/2026," in a different format from the rest, and the conversion left them without a date, so that revenue appears in no month at all. Leadership asks why the location "grew" right after closing for a month.

## The concept

**Converting to dates.** A date column read from a CSV is text until you convert it:

```python
fees["date"] = pd.to_datetime(fees["date"], format="%Y-%m-%d", errors="coerce")
```

- Always state the `format`: without it, pandas has to guess whether "03/04" is March 4 or April 3.
- `errors="coerce"` turns anything unreadable into `NaT` ("not a time"), which you can count and review.
- In pandas 3, dates are stored by default with **microsecond resolution** (`datetime64[us]`) instead of nanoseconds. If you convert dates to integers, the values are 1,000 times smaller than before.

**The `.dt` accessor** extracts parts of a date: `.dt.year`, `.dt.month`, `.dt.day_name()`, `.dt.to_period("M")` (the month as a period) or `.dt.tz_convert("Europe/Madrid")` for time zones.

**Grouping over time with `resample`.** With the date as the index, `resample` groups by calendar periods and, unlike `groupby`, **includes periods with no data**:

```python
monthly = fees.set_index("date")["amount"].resample("ME").sum()
```

| Alias (pandas 3) | Period |
|---|---|
| `"D"` | Day |
| `"W"` | Week (ending Sunday) |
| `"ME"` | Month end |
| `"QE"` | Quarter end |
| `"YE"` | Year end |

The old aliases `"M"`, `"Q"` and `"Y"` were removed in pandas 3. With `sum()`, a month without sales appears as 0; with `mean()`, it appears as `NaN`.

**Windows and comparisons:**

- `series.rolling(3).mean()`: a 3-period moving average that smooths out noise.
- `series.shift(1)`: the previous period's value, aligned with the current one.
- `series.pct_change()`: the change from the previous entry in the series, so it **needs a series without gaps** for "previous" to mean "the previous month."
- `series.shift(12)`: the same month of the previous year, useful when there is seasonality.

## Worked example

Nuria redoes the analysis:

```python
fees = pd.read_csv("fees.csv", dtype={"date": "str"})
iso = pd.to_datetime(fees["date"], format="%Y-%m-%d", errors="coerce")
european = pd.to_datetime(fees["date"], format="%d/%m/%Y", errors="coerce")
print(iso.isna().sum())                             # 300 dates in the other format
fees["date"] = iso.fillna(european)                 # combine the two known formats
print(fees["date"].isna().sum())                    # 0 unconverted dates

monthly = (fees.dropna(subset=["date"])
           .set_index("date")["amount"]
           .resample("ME").sum())                   # August appears with 0

report = pd.DataFrame({
    "revenue": monthly,
    "avg_3m": monthly.rolling(3).mean(),
    "vs_last_year": monthly / monthly.shift(12) - 1,
})
```

August now appears with €0, the chart shows the closure, and September no longer "grows" relative to July. To measure the recovery, Nuria compares September with September of the previous year and adds a note to the chart: "Location closed for renovation in August."

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Converting dates without `format` | Days and months silently swapped | `format="%Y-%m-%d"` or the real format |
| Grouping by month with `groupby` | Months without data disappear | `resample("ME")` or fill in the calendar |
| `pct_change()` on a series with gaps | Comparing with a month that is not the previous one | Fill the periods before comparing |
| Using `"M"` as the month alias | Error in pandas 3 | `"ME"` (month end) |
| Ignoring time zones | Midnight sales assigned to the wrong day | `tz_localize` and `tz_convert` |
| Comparing consecutive months in a seasonal business | Misleading conclusions (January vs December) | Compare with the same month last year |

## Professional judgment

In time series, **the calendar is part of the data**. A professional builds the complete series, with every period between the first and the last, before calculating changes, because a missing period and a period with zero mean different things, and both must be visible. They always state the date format and count the `NaT` values. They choose the comparison according to the business: month over month to spot sudden changes, year over year when there is seasonality, a moving average for trends. And they annotate the chart with the events that explain the jumps, such as closures, campaigns or price changes, so nobody draws the wrong conclusions. If the data comes from several countries, store it in UTC and convert to local time only when presenting.

## Checklist

- [ ] I converted the dates stating the `format` and counted the `NaT` values.
- [ ] I built the series with every period, including empty ones.
- [ ] I used the pandas 3 aliases (`ME`, `QE`, `YE`).
- [ ] I chose the right comparison: previous period, previous year or moving average.
- [ ] I reviewed time zones if there is data from several zones.
- [ ] I annotated the chart with the events that explain the jumps.

In the practice, you will program in plain Python what `resample("ME").sum()` does: group by month and fill empty months with zero.

:::callout[Key idea]{type="key"}
A month without data is not a month that does not exist: build the complete calendar with `resample` before comparing periods, and choose the comparison according to the business's seasonality.
:::
