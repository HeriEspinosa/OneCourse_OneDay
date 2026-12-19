---
title: P1 incident response and blameless postmortems
slug: incidents-and-postmortems
objective: Handle a production P1 incident using incident command, mitigation first, clear communication and blameless postmortems.
minutes: 50
---

## Incident command during a P1 outage

When a fast-burn alert confirms severe customer impact—broken checkout, widespread errors or data integrity risk—you declare a **P1 incident**. Without explicit coordination, ten engineers restart pods and alter tables simultaneously while customers and executives flood Slack demanding ETAs.

The **Incident Command System (ICS)** adapted for SRE separates response into non-overlapping roles:

| Role | Core responsibility | What it avoids |
|---|---|---|
| **Incident Commander (IC)** | Owns decisions, assigns hypotheses, tracks scope and cadence | Debugging in a terminal or running live commands |
| **Operations Lead (Ops)** | Executes mitigations, rollbacks and technical investigation | Fielding executive or customer status pings |
| **Communications Lead (Comms)** | Updates the status page and internal stakeholders every 15–30 min | Inventing ETAs unconfirmed by the IC |
| **Scribe** | Logs actions, telemetry snapshots and decisions in UTC | Performing live system changes |

Small teams can combine Comms and Scribe, yet **IC and Ops must stay separate**: losing situational awareness inside a terminal routinely extends outage duration.

## Mitigate first, diagnose second

The top priority in a P1 is to **stop customer bleeding and restore the SLI**, not achieve perfect root-cause certainty while traffic fails. Before spending an hour inspecting query plans, evaluate fast reversible mitigations:

- **Roll back** the latest release or backward-compatible schema change.
- Flip off a newly enabled **feature flag**.
- **Drain traffic** away from a degraded zone, enable graceful degradation or add capacity.

Spend at most 1–2 minutes capturing volatile evidence (active OTel traces, pool metrics or a CPU profile) if a restart would wipe it, then mitigate immediately. Deep root-cause analysis belongs offline once users are safe.

## Disciplined crisis communication

Silence fuels panic and interrupts Ops. Every external or executive update follows a steady cadence and three facts: **what user capability is impacted**, **what mitigation is underway** and **the exact timestamp of the next update**. Never leak raw internal stack traces, speculate about fault or promise unverified ETAs.

## Blameless postmortems

Once service stabilizes, the team conducts a **blameless postmortem**. In complex distributed systems, "human error" is never a root cause—it is a symptom of missing guardrails. Ask what made a routine change able to take down production unchecked.

An effective postmortem documents five parts: impact summary (duration, affected traffic and error budget spent), UTC timeline, systemic contributing factors, what went well and **preventive action items with a single owner and due date** (such as canary rollouts with automatic burn-rate rollback, database statement timeouts or staging load tests). Its timestamps also feed DORA recovery (*Failed Deployment Recovery Time*) and rework (*Deployment Rework Rate*) tracking.

## Common antipatterns

- ✗ The IC jumps into running live SQL queries while nobody coordinates → ✓ Delegate execution to Ops and maintain command oversight.
- ✗ Running blocking DDL live instead of rolling back a suspect release → ✓ Roll back to a known-good artifact and fix root cause calmly.
- ✗ Closing the postmortem with "engineers should review PRs more carefully" → ✓ Ship concrete technical guardrails with owners and deadlines.

:::callout[Psychological safety speeds recovery]{type="key"}
Blaming the engineer who shipped the last commit teaches people to hide mistakes and escalate late. Assuming good intent accelerates honesty during crises and turns outages into durable system defenses.
:::
