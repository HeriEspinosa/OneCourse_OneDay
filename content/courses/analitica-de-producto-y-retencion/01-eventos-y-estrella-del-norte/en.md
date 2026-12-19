---
title: Tracking plans, event taxonomy, and North Star metrics
slug: events-and-north-star
objective: Design a consistent event taxonomy, define a North Star metric with input drivers, and filter out vanity metrics.
minutes: 45
---

## Tracking plans and Object + Action event taxonomy

Without a versioned **tracking plan**, product telemetry rots within weeks: two squads name the same action differently, a UI redesign breaks core dashboards, and stakeholders stop trusting the numbers. Whether you stream events into dedicated product analytics tools (PostHog, Amplitude, Mixpanel) or a warehouse-native stack (Snowplow into your data warehouse), the minimum contract defines each event, its typed properties, user and account identifiers, and a clear owner.

The standard naming convention uses **Object + Action** in past tense, lowercase `snake_case` (`workspace_created`, `report_exported`, `invoice_paid`). The event name captures the domain milestone; **properties** carry the changing context (`format`, `plan_tier`, `source`).

```json
{
  "event": "report_exported",
  "user_id": "usr_9182",
  "account_id": "acc_401",
  "occurred_at": "2026-11-18T14:22:09Z",
  "properties": {
    "format": "csv",
    "row_count": 1420,
    "plan_tier": "pro"
  }
}
```

- ✗ **Baking property values into event names:** emitting `export_csv_clicked_mobile` and `export_pdf_clicked_desktop` explodes the catalog and blocks clean totals.
- ✗ **Tracking every UI click blindly:** logging presentation chrome creates expensive noise and breaks whenever layouts change.
- ✗ **Inconsistent property types:** sending `amount: "49.00"` on web and `amount: 4900` on mobile corrupts downstream aggregations.
- ✓ **Domain events with typed properties:** firing `report_exported` with schema-validated `format`, `platform`, and integer `row_count` before events enter analytics.

## The North Star metric and its input tree

A **North Star Metric (NSM)** captures the **core value delivered to customers**, serves as a **leading indicator of durable revenue**, and moves when product teams ship better experiences. Top-line revenue (ARR or MRR) is a lagging indicator: it reacts months after product quality drops and cannot guide weekly product iterations.

| Product model | North Star metric | Input drivers | Guardrail metrics |
|---|---|---|---|
| **B2B collaboration SaaS** | Weekly workspaces sharing ≥3 documents | Team activation, accepted invites, weekly cadence | Page latency, save error rate |
| **Booking marketplace** | Nights booked and completed | Search availability match, booking conversion, repeat trips | Cancellation rate, refunds, support disputes |
| **Self-serve analytics** | Weekly queries viewed by ≥2 teammates | Data sources connected, time to first board, shared queries | p95 query latency, data freshness errors |

Always decompose the North Star into three or four **actionable input drivers**—breadth (how many users), depth (how much value per visit), frequency (how often they return), and efficiency (friction to reach value)—paired with **guardrail metrics** that block Goodhart's Law gaming.

## Spotting vanity metrics versus actionable metrics

A **vanity metric** rises even while the product deteriorates and never clarifies what to fix next. An **actionable metric** is normalized by cohort or denominator and tied directly to a product lever.

| Vanity metric | Why it misleads | Actionable alternative |
|---|---|---|
| **Cumulative registered users** | Can only go up; hides whether anyone ever returns | Weekly cohort activation rate |
| **Total pageviews or raw clicks** | Spikes even when confusing UX forces users to hunt around | Core workflow completion rate under 2 minutes |
| **App store downloads** | Reflects ad spend rather than delivered product value | D7 retained users completing the core action |

Run three checks before promoting any metric to an executive dashboard: what concrete decision changes if it drops 15%, is it normalized by a clear denominator and time window, and does it measure customer value received rather than top-of-funnel noise?

:::callout[Good events survive a UI redesign]{type="key"}
When you name events after business milestones (`checkout_completed`, `teammate_invited`) instead of interface chrome (`green_cta_clicked`), your historical time series remain comparable even after a full frontend rewrite or a new mobile client launch.
:::
