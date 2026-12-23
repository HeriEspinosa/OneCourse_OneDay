---
title: Dates, times, and time zones
slug: dates-times-and-time-zones
objective: Calculate durations between ISO 8601 dates with datetime and time zones, and detect deliveries that miss a deadline.
minutes: 55
---

## The real-world situation

A parcel company operates in Mexico, Colombia, and Spain and promises delivery in under 24 hours. Customer service receives complaints about delays, but the internal report says 98% of shipments are on time. Reviewing it, you discover that it subtracts the hours "as is", ignoring that an order was created at 8:00 in Bogotá and delivered at 15:00 in Madrid. In addition, some records carry dates like `01/03/2026`, and the report silently ignores them. You are asked to compute the real on-time rate.

## The concept

**`datetime` represents an instant.** The standard library's `datetime` module has `date` (day), `time` (time of day), `datetime` (day and time), and `timedelta` (duration):

```python
from datetime import datetime, timedelta, timezone

order = datetime.fromisoformat("2026-03-01T08:00:00-05:00")
delivery = datetime.fromisoformat("2026-03-02T15:00:00+01:00")
duration = delivery - order               # timedelta
hours = duration.total_seconds() / 3600   # 25.0
```

**ISO 8601 is the exchange format.** `YYYY-MM-DDTHH:MM:SS` with the offset from UTC at the end (`-05:00`, `+01:00`, or `Z` for UTC). `datetime.fromisoformat` understands it, and since Python 3.11 it also accepts `Z`. A string like `01/03/2026` is ambiguous: March 1 or January 3? If you must read it, use `datetime.strptime(text, "%d/%m/%Y")` with the format spelled out.

**Aware and naive dates.** An **aware** date carries a time zone; a **naive** one does not. Subtracting two aware dates gives the real duration even across zones. Subtracting an aware and a naive date raises `TypeError`, and subtracting two naive dates from different zones gives a **wrong result without warning**.

**Practical rules:**

- Store and compute in **UTC**: `datetime.now(timezone.utc)`, never `datetime.now()` without a zone.
- Convert to local time only for display: `moment.astimezone(ZoneInfo("America/Bogota"))`, with the `zoneinfo` module.
- Use named zones (`Europe/Madrid`) instead of fixed offsets when there is daylight saving time: the offset changes with the date.
- `timedelta(hours=24)` adds exact durations; "the same day next month" needs calendar logic.

**Invalid data.** `fromisoformat` raises `ValueError` for non-ISO strings and `TypeError` for `None`. As with any external input, these are caught, counted, and reported.

**Presenting and storing dates.** To show a date to a person, convert it to their zone and format it with `strftime`: `moment.strftime("%d/%m/%Y %H:%M")` gives `02/03/2026 09:00`. To store it or send it to another system, use `moment.isoformat()`, which keeps the offset and can be read back without ambiguity. Databases have specific types, such as `timestamptz` in PostgreSQL, that store the instant in UTC. **Daylight saving time** creates two traps: in spring there is a local hour that does not exist, and in autumn one that happens twice. With named zones from `zoneinfo`, Python resolves the right offset for each date. Finally, to measure how long your own code takes, do not use `datetime.now()`: the system clock can be adjusted in the middle of the measurement. Use `time.monotonic()` or `time.perf_counter()`.

## Worked example

**Step 1. Order B1.** Created `2026-03-01T08:00:00-05:00`, which is 13:00 UTC. Delivered `2026-03-02T15:00:00+01:00`, which is 14:00 UTC the next day. Duration: **25 hours**. It misses the 24-hour deadline, even though subtracting local hours would suggest it took 31.

**Step 2. Order B2.** Created `2026-03-01T10:00:00Z` and delivered `2026-03-01T22:30:00Z`: **12.5 hours**. On time.

**Step 3. Average.** (25 + 12.5) / 2 = **18.75 hours**.

**Step 4. Problem records.** `"2026-03-01 10:00"` has no zone: it is marked **invalid**, because we do not know in which country it was created. `"01/03/2026"` is not ISO: also invalid. An order with no delivery date counts as **pending**, not as late. One delivered "before" it was created is a data error.

**Step 5. Report.** Late deliveries, pending, and invalid records separately. The real on-time rate turns out to be 91%, not 98%.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Subtracting local hours from different zones | Durations off by several hours | Zone-aware dates, or everything in UTC |
| `datetime.now()` without a zone | Results that differ by server | `datetime.now(timezone.utc)` |
| Mixing aware and naive dates | `TypeError` when subtracting | Require a zone at the input |
| Guessing the `01/03/2026` format | Days and months swapped | ISO 8601 or `strptime` with an explicit format |
| A fixed offset instead of a named zone | One-hour errors after the clock change | `ZoneInfo("Europe/Madrid")` |
| Counting pending orders as late | Underestimated on-time rate | Classify pending separately |

## Professional judgment

- **UTC inside, local time outside.** Store and compute in UTC; convert only for display.
- **ISO 8601 in every integration.** Require the offset in the APIs and files you exchange.
- **Invalid dates are information.** Count them: they usually reveal a system that exports badly.
- **Test boundary cases.** Clock changes, month ends, leap years, and zones with half-hour offsets.

## Checklist

- [ ] I read ISO 8601 dates with `datetime.fromisoformat`.
- [ ] I require a time zone or offset on input dates.
- [ ] I compute durations with `timedelta.total_seconds()`.
- [ ] I store and compute in UTC and convert only for display.
- [ ] I use `zoneinfo` for zones with daylight saving time.
- [ ] I separate invalid and pending records from late ones.

:::callout[Key idea]{type="key"}
A date without a time zone is not an instant. Work with aware dates in UTC, read ISO 8601 with `fromisoformat`, compute durations with `timedelta`, and count invalid dates separately instead of ignoring them.
:::
