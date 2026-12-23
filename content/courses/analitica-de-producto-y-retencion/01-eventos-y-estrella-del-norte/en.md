---
title: Tracking plans, event taxonomy, and North Star metrics
slug: events-and-north-star
objective: Design a consistent event taxonomy, define a North Star metric with input drivers, and filter out vanity metrics.
minutes: 50
---

## The real-world situation

Carla has just joined Planora, a project-planning SaaS with 4,000 paying accounts, as product manager. At Carla's first quarterly review, the executive dashboard celebrates "85,000 registered users" and "2.3 million clicks this month." When Carla asks how many teams created a project last week, nobody knows: the web app logs `CreateProject`, the mobile app logs `project_new_btn_tap`, and the Slack integration logs nothing at all. A recent redesign changed the button identifiers and broke half the charts. The team argues about opinions because it has no data it can trust.

## The concept

**Tracking plan.** The versioned contract for telemetry: which events exist, which typed properties each one carries, which identifiers it attaches (`user_id`, `account_id`) and who owns its quality. Whether events flow into a product analytics tool (PostHog, Amplitude, Mixpanel) or straight into the data warehouse (warehouse-native), without a contract the data decays within weeks.

**Object + Action taxonomy.** The most common standard names each event with a domain object and a past-tense action, lowercase and `snake_case`: `workspace_created`, `report_exported`, `invoice_paid`. The name describes a **business fact**; whatever varies (format, platform, plan) goes into **properties**.

```json
{
  "event": "report_exported",
  "user_id": "usr_9182",
  "account_id": "acc_401",
  "occurred_at": "2026-11-18T14:22:09Z",
  "properties": { "format": "csv", "row_count": 1420, "platform": "web", "plan_tier": "pro" }
}
```

**North Star Metric.** A single indicator that captures the **core value the customer receives**, anticipates sustainable revenue and responds to the product team's work. Revenue (MRR or ARR) is a **lagging** indicator: it reacts months after the experience gets worse.

| Product type | North Star | Input drivers | Guardrails |
|---|---|---|---|
| Collaborative B2B SaaS | Weekly teams with ≥3 shared documents | Team activation, accepted invitations, weekly frequency | Load latency, save errors |
| Booking marketplace | Nights booked and completed | Searches with availability, booking conversion, repeat stays | Cancellations, refunds, complaints |
| Analytics platform | Weekly queries viewed by ≥2 people | Connected sources, time to first dashboard, shared queries | p95 query time, data incidents |

The North Star breaks down into three or four actionable **input drivers**—breadth (how many), depth (how much value), frequency (how often) and efficiency (how much friction)—and comes with **guardrail metrics** that stop the team from optimizing the number at the business's expense (Goodhart's law: when a measure becomes a target, it ceases to be a good measure).

**Vanity versus actionable metrics.** A vanity metric rises even when the product gets worse and never says what to change tomorrow: cumulative signups, page views, downloads. An actionable metric is **normalized** (divided by a base), **time-bound** and tied to a concrete **lever**: activation rate per weekly cohort, share of users completing the key flow by D7.

## Worked example

Carla spends two weeks putting measurement in order:

1. **Questions before events.** Carla brings product, sales and support together and agrees on five business questions: how many teams get value each week?, where do new users drop off?, which features predict renewal?, which accounts are at risk?, does the Slack integration work?
2. **Twelve domain events.** Carla instruments only what answers those questions: `account_created`, `project_created`, `task_assigned`, `teammate_invited`, `invitation_accepted`, `report_exported`, among others. Web, mobile and Slack now share one event with a `platform` property instead of three different names.
3. **Typed contract.** Every event is defined in a JSON schema validated in CI: `row_count` is an integer, `plan_tier` only accepts `free`, `pro` or `business`. A non-compliant event is rejected before it reaches analytics.
4. **North Star.** Carla proposes "weekly active teams": accounts with at least three people who assigned or completed tasks that week. Historical data shows that accounts meeting it four weeks in a row renew at 91% versus 54% for the rest.
5. **Drivers and guardrails.** Drivers: invitations accepted in the first 7 days, projects with assigned tasks and weekly frequency. Guardrails: p95 load time and notification unsubscribe rate.

The executive dashboard changes: the "85,000 registered" moves to an appendix, and the top line shows 1,870 weekly active teams with their trend by cohort.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Baking values into the name (`export_csv_clicked_mobile`) | Multiplies events and blocks summing total exports | One `report_exported` event with `format` and `platform` properties |
| Tracking every UI click | Creates expensive noise and breaks with every redesign | Track domain milestones with business meaning |
| Inconsistent types across platforms | `"49.00"` on web and `4900` on mobile break aggregations | A typed schema validated in CI |
| Choosing revenue as the North Star | Reacts late and does not guide weekly iterations | A leading indicator of delivered value |
| A North Star without guardrails | The team inflates it with tactics that hurt the product | Pair it with metrics that watch the cost |
| A tracking plan with no owner | Nobody fixes broken events | One owner per event and a review on every change |

## Professional judgment

A strong product team measures to decide, not to hoard data. It starts from business questions, instruments few events with stable names and treats the tracking plan like code: versioned, reviewed and validated before release. It picks a North Star the team can move every week and that, with data, predicts retention or revenue; if it cannot show that, it is a hypothesis and is presented as one. It never publishes it without guardrails, because any number turned into a target ends up gamed. And before taking an indicator to leadership, it asks which decision would change if it fell by 15%; if the answer is "none," it does not belong on the dashboard.

## Checklist

- [ ] Events answer business questions agreed in writing.
- [ ] All of them follow the past-tense Object + Action convention in `snake_case`.
- [ ] Whatever varies goes into typed properties, not into the event name.
- [ ] The event schema is validated in CI and every event has an owner.
- [ ] The North Star reflects value received and has been checked against retention.
- [ ] It has three or four actionable input drivers and at least one guardrail.
- [ ] The executive dashboard shows no unnormalized vanity metrics.

:::callout[Key idea]{type="key"}
Track business facts with stable names and typed properties, and choose a North Star that reflects the value the customer receives. Pair it with input drivers the team can move and with guardrails that keep it from being inflated.
:::
