---
title: Launch and progressive rollout with guardrails
slug: launch-and-progressive-rollout
objective: Plan launches with feature flags, phased rollouts, and guardrail metrics, and decide with data whether to expand, hold, or roll back.
minutes: 50
---

## The real-world situation

Agendo's reminders with rescheduling are ready. The head of sales wants to switch them on for every clinic on Monday and announce them in a webinar. Last year, a feature launched that way caused a flood of tickets: it failed with shared calendars, nobody knew how to switch it off and an emergency fix had to be shipped on a Friday night. Paula, the product manager, wants to launch fast, but with the ability to stop in time and with clear rules for deciding each step.

## The concept

**Deploying is not launching.** With **feature flags**, code reaches production switched off and is turned on later, for whoever is chosen. This separates two decisions: the technical one, deploying, and the product one, launching. It also provides a **kill switch**: if something fails, it is disabled in seconds without shipping another version.

**Progressive rollout.** Exposure rises in steps, and each step is measured:

1. **Internal team:** tested in real use.
2. **Pilot customers:** chosen customers who agree to try it.
3. **Growing percentages:** for example, 1 %, 5 %, 25 %, 50 % and 100 % of accounts.

If something goes wrong, the damage is limited to a small share of users.

**Decision rules written in advance.** At each step, the team applies rules agreed in the PRD:

| Situation | Decision |
|---|---|
| A guardrail breaks (errors, latency, complaints) | **Roll back**, even if the sample is small |
| The sample is not large enough | **Wait** |
| The lift reaches the target | **Expand** to the next step |
| The lift does not reach the target | **Hold** and investigate |

Guardrails are evaluated first: an error or performance problem is a safety signal and does not wait for a sample.

**Launch tiers.** Not everything deserves the same commercial effort. Many teams classify launches into tiers:

- **Tier 1:** a large change affecting positioning; includes an announcement, sales and support training, and customer communication.
- **Tier 2:** a relevant improvement; includes release notes and support training.
- **Tier 3:** a minor change; a changelog entry is enough.

**Prepare the teams.** Support needs to know what changes and how to disable it for an account. Sales needs to know what it can and cannot promise. Without this preparation, the launch generates tickets and impossible promises.

**Launch is not the end.** After reaching 100 %, the team checks after four to eight weeks whether the outcome moved, not just whether the feature is used. And the feature flag is removed: forgotten flags pile up as technical debt.

## Worked example

Paula agrees a rollout plan with the trio and with sales.

1. **Metrics.** Primary metric: the share of appointments confirmed or rescheduled from the message. The baseline, with the old email, is 20 %. Target to expand: at least 5 % relative lift. Guardrails: the error rate rises by no more than 0.2 points and p95 latency by no more than 10 %. Minimum sample: 5,000 appointments per step.
2. **Internal and pilot.** One week in the team's own clinics and ten pilot clinics. A failure with shared calendars shows up and is fixed before anyone else is exposed.
3. **The 5 % step.** With 6,000 appointments, the metric rises to 21.5 %, a 7.5 % lift. Errors go from 0.4 % to 0.5 % and latency from 800 to 840 ms. Everything is green: it expands to 25 %.
4. **The 25 % step.** Two days later, errors rise to 0.9 % because of an SMS provider limit. The guardrail breaks: the kill switch disables the feature without waiting for more data. Engineering adds a send queue and the rollout resumes at 5 %.
5. **Commercial launch.** It is a tier 1 launch: the webinar takes place once 100 % is reached, with support trained and a help article published.
6. **Review.** Six weeks later, no-shows at clinics with reminders have fallen from 12 % to 8.5 %, and the feature flag is removed.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Turning it on for everyone at once | One failure hits everyone | Progressive rollout |
| Launching without a kill switch | Rolling back requires a new version | Feature flags |
| Deciding each step by gut | Whoever pushes hardest wins | Rules written in the PRD |
| Waiting for a sample with a broken guardrail | Damage grows | Roll back as soon as it breaks |
| Announcing before being ready | Promises and tickets | Announce when the rollout completes |
| Forgetting flags | Technical debt | Remove them after the launch |

## Professional judgment

A product manager with judgment separates deploying from launching and designs each launch as a series of steps with written rules. The team measures one primary metric and several guardrails, rolls back without hesitation when one breaks and expands only with enough sample. Commercial effort matches the launch tier, support and sales are prepared, and the work is not considered done until the effect on the outcome is checked.

## Checklist

- [ ] The feature sits behind a feature flag.
- [ ] There is a tested kill switch.
- [ ] Exposure steps are defined.
- [ ] There is a primary metric, guardrails and a minimum sample.
- [ ] Decision rules are written in advance.
- [ ] Support and sales are prepared.
- [ ] Communication effort matches the launch tier.
- [ ] The outcome is reviewed and the flag is removed.

:::callout[Key idea]{type="key"}
Separate deploying from launching: switch on in steps with a feature flag, roll back as soon as a guardrail breaks and expand only when lift and sample justify it.
:::
