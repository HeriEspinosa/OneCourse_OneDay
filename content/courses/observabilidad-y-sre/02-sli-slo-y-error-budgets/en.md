---
title: SLIs, SLOs and error budgets
slug: sli-slo-and-error-budgets
objective: Calculate SLIs, 30-day error budgets and burn rates to enforce SRE release policies.
minutes: 50
---

## The real-world situation

Diego leads the payments API team at a fintech. Product wants to ship several times a week; operations asks for a change freeze after every incident. Meetings always end the same way: each side brings anecdotes and nobody shares a criterion. The main dashboard shows "average CPU 45%" and "servers up: 12 of 12", yet merchants complain about declined payments that those indicators never reflect.

The contract with merchants (SLA) promises 99.5% monthly availability with penalties. Diego needs to measure what customers feel, set a realistic target and agree in advance on what happens when reliability degrades, so the decision to ship or slow down stops depending on who shouts loudest.

## The concept

**SLI: what the user feels.** A service level indicator is a ratio of good events over valid events, measured as close to the user as possible:

`SLI = good events / valid events`

For an API, valid events are usually the requests received, excluding those that fail through the client's fault (4xx errors). An event is good if it did not return a 5xx error and, for a latency SLI, if it responded under a threshold, for example 300 ms. CPU, memory or the number of running servers are not SLIs: they are possible causes, not the user's experience.

**SLO: the target.** A service level objective sets the acceptable SLI value over a window, usually a rolling 30 days: "99.9% of valid payment requests succeed". It is never 100%: chasing it freezes innovation and is impossible anyway, because networks, devices and providers fail. The **SLA** is the contractual commitment with financial consequences, and the internal SLO must be stricter than the SLA to leave room before paying penalties.

**Error budget.** It is what the SLO allows to fail: `1 − SLO`. With 99.9% over 30 days (43,200 minutes), the budget equals 43.2 minutes of total outage; with 99.95%, 21.6; with 99.99%, only 4.32. In request-based SLOs it is expressed as a number of allowed failed requests.

| SLO | Budget | Minutes in 30 days |
|---|---|---|
| 99% | 1% | 432 |
| 99.9% | 0.1% | 43.2 |
| 99.95% | 0.05% | 21.6 |
| 99.99% | 0.01% | 4.32 |

**Burn rate.** It measures how fast the budget is consumed: `observed error rate / budget`. A burn rate of 1 exhausts the budget exactly at the end of the window; a burn rate of 10 exhausts it in 3 days; one of 720 would exhaust it in an hour.

**Error budget policy.** It is the agreement, signed by product and engineering, that says what happens depending on consumption: ship normally while budget remains, require progressive rollouts or focus the team on reliability when it burns too fast, and freeze non-urgent changes when it runs out.

## Worked example

Diego defines two SLIs measured at the load balancer: availability (requests without 5xx over valid requests) and latency (requests under 300 ms). The team sets an internal availability SLO of 99.9%, stricter than the 99.5% SLA.

The API receives 3 million requests a day, 90 million over 30 days. The budget is 0.1%: 90,000 failed requests. On day 10 of the window, Diego adds up the consumption:

- Background noise: 0.04% errors for 10 days, 12,000 failures.
- Database incident: 45 minutes at 25% errors, with about 2,083 requests per minute: 23,437 failures. Its burn rate was 250.
- Faulty deployment: 3 hours at 5% errors, 18,750 failures, with a burn rate of 50.

The total is 54,187 failures: **60.2%** of the budget consumed with only a third of the window elapsed. The average pace is 1.8 times the sustainable rate; if it continues, the budget runs out around day 16.

The agreed policy settles it without debate: if more than 50% has been consumed before the middle of the window, releases continue only with canary deployment and automatic rollback, and the next sprint prioritizes the two causes found: a missing index and the lack of load testing in the deployment. If the budget ran out, only reliability and security fixes would ship. Product accepts because the rule was agreed calmly, before the incident.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Using CPU or running servers as an SLI | Green indicators while customers suffer | Request-based SLIs seen by the user |
| A 100% SLO | Zero room for change; an impossible target | A realistic SLO with an error budget |
| Internal SLO equal to the SLA | Penalties without early warning | An SLO stricter than the contract |
| Counting 4xx as service failures | Client errors consume your budget | Exclude them from valid events |
| No agreed budget policy | Emotional debates after every incident | A policy signed before it is needed |

## Professional judgment

Choose few SLIs and make them reflect journeys that matter to the business: paying, signing in, searching. Measure them where the customer sees them, not inside a server, and periodically check that they still represent the real experience.

The SLO value is a business decision, not a technical one. Each additional nine multiplies cost and slows delivery; ask how much it is worth to customers before promising it. An SLO that is always met with room to spare is probably too loose or measures something that does not matter.

The error budget turns reliability into a resource you spend: if there is plenty left, you can take more risk; if it is short, you invest in stability. What makes it work is not the formula but the policy agreed in advance and backed by leadership.

## Checklist

- [ ] Each SLI is a ratio of good over valid events measured close to the user.
- [ ] The SLO uses a rolling window and is stricter than the SLA.
- [ ] The error budget is published in minutes or in requests.
- [ ] The burn rate is computed in addition to cumulative consumption.
- [ ] A budget policy exists, signed by product and engineering.

:::callout[Key idea]{type="key"}
Measure reliability as the user sees it, set an SLO stricter than the contract but never 100%, and use the error budget and its burn rate with a policy agreed in advance to decide when to speed up and when to slow down.
:::
