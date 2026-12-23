---
title: Data quality, identity, and privacy in product analytics
slug: data-quality-identity-and-privacy
objective: Apply identity resolution, non-human traffic filters, and consent management so product data is reliable and lawful.
minutes: 50
---

## The real-world situation

Lucía is an analyst at RutaFit, a training app with web and mobile versions. One Monday, the dashboard shows 41,000 weekly active users; the billing system has 26,000 people with an account. Digging in, Lucía finds four problems at once: everyone who uses both web and mobile counts twice, a monitoring bot generates 3,000 "users" a day, the internal QA team shows up as customers and, after a change to the cookie banner, European users who refuse consent keep sending events with identifiers. The first problem destroys trust in the data; the last one is a legal risk as well.

## The concept

**Identity resolution.** The same user generates events with an anonymous identifier (`anonymous_id`, assigned to the device before login) and, after identifying, with their `user_id`. Identity resolution merges both into one person: at login an identify call links the `anonymous_id` to the `user_id`, and the data model assigns the earlier anonymous events to that person. Key rules: use a stable internal `user_id` (never the email, which changes and is personal data), never reuse identifiers across people and **reset** the anonymous identifier on logout on shared devices. In B2B, add an `account_id` to analyze accounts, not just people.

**Event quality.** Data fails in predictable ways:

| Problem | Symptom | Control |
|---|---|---|
| Non-human traffic | Spikes of single-session users with bot user agents | Known-bot list, behavior rules and exclusion in the model |
| Internal users | Employees and test accounts inflate activity | An `is_internal` flag by domain or account list |
| Duplicate events | SDK retries count twice | A unique id per event (`event_id`) and deduplication |
| Late arrivals | Offline mobile events arrive days later | Separate `occurred_at` from `received_at` and reprocess a window |
| Time zones | Late-night usage lands on the wrong day | Store in UTC and convert when presenting |
| Client-side loss | Ad blockers and restrictive browsers drop events | Send critical events (payments, signups) from the server |

**Contracts and monitoring.** The tracking plan schema is validated on ingestion, and volume, null rates and unknown events are monitored with alerts. A 40% drop in an event's volume is usually an instrumentation bug, not a behavior change.

**Privacy and consent.** In the European Union, the GDPR requires a legal basis for processing personal data, and the ePrivacy rules require prior consent to store or read identifiers on the device that are not strictly necessary, such as analytics used for marketing. Professional practices:

- **Minimization:** never send names, emails or free text in event properties.
- **Pseudonymization:** internal identifiers instead of direct data.
- **Consent that is really respected:** if the user refuses, no persistent identifiers are stored; server-side tracking does not exempt you from consent.
- **Retention and deletion:** defined periods and a process for deletion requests that also reaches the data warehouse.

## Worked example

Lucía prioritizes by impact and risk:

1. **Privacy first.** With the legal team, Lucía fixes the SDK so it does not initialize until the user accepts; if they refuse, only aggregated events without identifiers are sent. The incident is documented, and identifiers collected without a legal basis are deleted.
2. **Identity.** Lucía adds the identify call at login on web and mobile, and a reset on logout. The rebuilt people model shows that the 41,000 "users" are 24,300 people.
3. **Bots and internal users.** Lucía excludes the monitoring bot by its user agent and pattern (one request every 60 seconds for 24 hours) and flags accounts on the company domain as internal.
4. **Monitoring.** Lucía sets alerts for when an event's daily volume moves more than 30% from the average for that weekday, or when events outside the schema appear.

The dashboard now matches billing within 3% (people who use the app without paying), and leadership trusts the data again.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Using the email as an identifier | It changes, is personal data and leaks to third parties | A stable internal `user_id` |
| Not resetting on logout | Two people on one device get merged | Reset the anonymous identifier |
| Leaving bots and internal users in | They inflate activity and distort funnels | Documented filters in the model |
| Sending personal data in properties | Legal and leak risk | Minimize and pseudonymize |
| Treating server-side tracking as exempt | Consent is still required | Respect the user's choice on every channel |
| Not monitoring event volume | An instrumentation bug looks like a behavior change | Volume, null and schema alerts |

## Professional judgment

A careful analyst knows no analysis is better than the data behind it. Before interpreting a trend, they check that each person is counted once, that non-human and internal traffic is excluded and that event volume makes sense. They treat privacy as a design requirement, not paperwork: collect only what is needed, respect consent on every channel and document how data is deleted. And when they find a quality problem, they communicate it along with its impact on historical figures, because hiding a correction destroys trust more than the original error.

## Checklist

- [ ] Web and mobile share an internal `user_id`, and identify is called at login.
- [ ] The anonymous identifier is reset on logout.
- [ ] Bots, internal users and duplicate events are excluded in the model.
- [ ] `occurred_at` and `received_at` are stored in UTC.
- [ ] There are alerts for volume, nulls and out-of-schema events.
- [ ] No direct personal data is sent in properties.
- [ ] The SDK respects consent, and there is a deletion process.

:::callout[Key idea]{type="key"}
Product data is only useful if it counts each person once, excludes what is not real usage and is collected lawfully. Resolve identity, filter bots and internal users, monitor volume and respect consent on every channel.
:::
