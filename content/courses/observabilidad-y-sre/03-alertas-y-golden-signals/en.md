---
title: Burn-rate alerting and the Four Golden Signals
slug: alerting-and-golden-signals
objective: Implement a multi-window burn-rate alert evaluator over the Four Golden Signals with route cardinality normalization.
minutes: 50
---

## The real-world situation

Noelia joins the on-call rotation of an ordering platform and receives 310 alerts in the first week. Most are resource thresholds: "CPU above 80%", "pod memory at 75%", "average latency over 200 ms for 1 minute". Nearly all of them clear on their own before anyone acts. At three in the morning on Thursday one more fires, Noelia silences it out of habit, and in the morning discovers it was the only one that mattered: 4% of orders had failed for two hours.

On top of that, the metrics bill has tripled. A team added a `path` label with the full URL, order identifiers included, and every request creates a new time series. Noelia needs alerts that wake people only when users suffer, and metrics that do not explode.

## The concept

**The Four Golden Signals.** For any user-facing service, Google's SRE book proposes watching four signals:

| Signal | Question | Example |
|---|---|---|
| **Latency** | How long does it take, separating successes from errors? | p99 of `POST /orders` |
| **Traffic** | How much demand does it receive? | Requests per second |
| **Errors** | What share fails? | 5xx responses or wrong content |
| **Saturation** | How much room is left before it fills up? | Pool connections, queue, disk |

They are the service equivalent of the RED method (rate, errors, duration); the USE method (utilization, saturation, errors) covers resources such as disks or queues.

**Symptoms versus causes.** An alert that wakes someone up must describe a symptom the user notices, such as accelerated consumption of the error budget. Causes, like high CPU, help with diagnosis on dashboards but do not justify a page: CPU at 90% with happy users is not an emergency, while a configuration error with CPU at 10% can be.

**Multi-window burn-rate alerts.** Instead of fixed thresholds, you alert when the budget burns too fast. With a 30-day SLO, the recommended pattern combines:

- **Fast page:** burn rate ≥ 14.4 in the 1-hour window and in the 5-minute window. It means consuming 2% of the budget in an hour; at that pace, it runs out in 50 hours.
- **Medium page:** burn rate ≥ 6 over 6 hours and over 30 minutes (5% of the budget in 6 hours).
- **Ticket:** burn rate ≥ 1 over 3 days and over 6 hours (10% in 3 days), to review during working hours.

The long window brings precision: it does not fire on a spike lasting seconds. The short window requires the problem to still be active, so the alert clears soon after mitigation instead of ringing for another hour.

**Cardinality.** Every distinct combination of label values creates a time series. A label with unbounded values, such as a user identifier or a raw URL, multiplies the series until cost and query performance collapse. Routes are normalized to their template (`/orders/:id`), status codes are grouped into classes, and identifiers travel in traces and logs, not in metrics.

## Worked example

Noelia removes CPU and memory alerts as pages and moves them to dashboards. For the orders API, with a 99.9% SLO (0.1% budget), the new rules are:

- Page if the error rate exceeds 1.44% (14.4 × 0.1%) over 1 hour and over 5 minutes.
- Page if it exceeds 0.6% over 6 hours and over 30 minutes.
- Ticket if it exceeds 0.1% over 3 days and over 6 hours.
- Ticket if connection pool saturation reaches 85%, because it anticipates errors.

Noelia checks the behavior with two scenarios. In a total outage, the one-hour window reaches 1.44% in under a minute and the page arrives almost immediately. With a sustained 2% error rate, the page arrives after 43 minutes, exactly when 2% of the budget has been consumed: the problem is real, but it does not require waking anyone in the first minute.

Next comes cardinality. With the raw URL there were about 50,000 distinct routes; multiplied by 4 methods, 5 status classes and 30 pods, that meant 30 million possible series. Normalizing to 40 route templates leaves 24,000. Every alert includes a link to its *runbook* and to the service dashboard. The following month, on-call receives four pages, all with real impact.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Pages for CPU or memory | Alert fatigue and ignored alerts | Pages on symptoms; resources on dashboards |
| Fixed error-rate threshold on a single window | False alarms on spikes or late detection | Burn rate with a long and a short window |
| Alerts without a *runbook* | On-call improvises in the middle of the night | Every alert links its procedure |
| Raw URL or `user_id` as a label | Explosion of series and cost | Route templates and status classes |
| Everything is urgent | Nobody can tell what is serious | Separate pages from tickets |

## Professional judgment

Before creating an alert, ask what the person receiving it will have to do. If the answer is "nothing" or "see if it fixes itself", it is not a page. Every page must be urgent, actionable and have user impact; everything else is a ticket or a dashboard.

Review alerts regularly: how many fired, how many required action, how many incidents arrived without an alert. A healthy rotation receives few pages, and each one matters.

Design metric labels like a database schema: with bounded, known values. Anything with unbounded cardinality belongs in traces and logs, which are built for it.

## Checklist

- [ ] The four golden signals are on every service dashboard.
- [ ] Pages are based on symptoms and multi-window burn rate.
- [ ] There is a clear separation between pages and tickets.
- [ ] Every alert links a *runbook* and a dashboard.
- [ ] No metric label has unbounded values.

:::callout[Key idea]{type="key"}
Wake someone up only when users suffer: alert on burn rate with a long and a short window, leave causes for dashboards, attach a *runbook* to every alert, and keep metric labels bounded.
:::
