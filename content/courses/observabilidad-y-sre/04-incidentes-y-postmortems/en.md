---
title: P1 incident response and blameless postmortems
slug: incidents-and-postmortems
objective: Handle a production P1 incident using incident command, mitigation first, clear communication and blameless postmortems.
minutes: 50
---

## The real-world situation

Friday, 18:10. Twelve minutes after deploying a new version of the payments service, the fast-burn alert fires: 3% of payments return a 503 error. Five engineers show up in the general channel with five different theories. One restarts the database without telling anyone, another starts reviewing the code of the last change and a third proposes scaling to 40 replicas. Leadership asks every two minutes when it will be fixed and nobody answers, because nobody knows who decides.

Esteban, the reliability lead, has seen this scene before. In the end the problem was fixed, but it took 70 minutes, the database restart made things worse for a while and the report afterwards ended up pointing at the developer who made the change. Esteban wants the next incident to be handled in an orderly way and the analysis to prevent a repeat.

## The concept

**Severity.** Classifying the incident decides who gets mobilized and how urgently. A P1 (or SEV1) affects a critical function for many users, such as charging or signing in; a P3 is a minor degradation that can wait for working hours. Declaring early is not overreacting: lowering the severity later is cheaper than arriving late.

**Incident command roles.** Inspired by emergency services, it separates responsibilities:

| Role | Responsibility |
|---|---|
| **Incident Commander (IC)** | Coordinates, decides and delegates; does not debug |
| **Operations lead** | Directs the technical diagnosis and mitigation work |
| **Communications lead** | Updates customers, support and leadership on a fixed cadence |
| **Scribe** | Records the timeline, decisions and actions with their time |

In small incidents one person may hold several roles, but it must always be clear who the IC is. All work happens in a dedicated channel, not the general one.

**Mitigate before understanding.** The priority is to restore service, not to find the root cause. Common mitigations are reversible and fast: roll back the last deployment, turn off a *feature flag*, shift traffic to another region, shed load or add capacity. The cause is investigated calmly afterwards, with the data preserved.

**Communication on a cadence.** Short, regular updates, even when there is nothing new: what is affected, what is being done and when the next update will be. In a P1, every 15 minutes internally and every 30 on the status page. Never promise a resolution time you do not know.

**Blameless postmortem.** It assumes people acted reasonably with the information they had, and looks for the system factors that allowed the failure. It includes impact, timeline, contributing factors, what went well, where the team got lucky and actions with an owner and a date. It tracks time to detect (MTTD), time to acknowledge (MTTA) and time to mitigate (MTTR).

## Worked example

In the next incident, Esteban applies the process. At 18:10 the alert fires; at 18:13 the on-call engineer declares a P1, opens the `#inc-payments` channel and takes the IC role. Operations goes to Lidia, communications to Bruno and the scribe role to Ana, and nobody touches production without announcing it in the channel.

At 18:18, the dashboard shows that errors start with the deployment and that the PostgreSQL pool is at 98%. Lidia proposes a rollback: it is reversible and fast. The IC approves it at 18:19, the rollback completes at 18:24 and at 18:29 the error rate is back to normal. Bruno posted on the status page at 18:20 and 18:35, without promising times. Time to mitigate was 19 minutes.

Impact is stated without adjectives: about 1,500 payment requests per minute, for 19 minutes, at a 3% error rate, means 855 failed payments. With a 99.9% SLO, the monthly budget is 64,800 failures, so the incident consumed 1.3%.

The postmortem is written within three days and looks for no culprits. Contributing factors: the new version raised the pool of each of the 12 pods from 50 to 200 connections, 2,400 in total, above the database maximum; the deployment went straight to 100% of traffic; the configuration had no automatic validation. Actions: canary deployment with automatic SLO analysis (platform, two weeks), a connection pooler in front of PostgreSQL (data, one month) and a CI test that compares total connections against the limit (payments, one week).

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Nobody in charge | Contradictory actions and lost time | Declare an IC from the first minute |
| Looking for the root cause before mitigating | More minutes of impact | Roll back or disable first |
| Unannounced production changes | Effects nobody can attribute | Every action is announced and recorded |
| Promising a resolution time | Lost credibility when it slips | Fixed update cadence |
| A postmortem that points at a person | Information gets hidden next time | Blameless analysis focused on the system |
| Actions without owner or date | The same incident repeats | Every action with an owner and a deadline |

## Professional judgment

When in doubt, declare the incident and escalate. The cost of mobilizing people who turn out not to be needed is small compared to reacting late. And if you are the IC, resist the temptation to debug: your job is to let the others do theirs well.

Prefer the simplest reversible mitigation, even if you do not yet understand the cause. A rollback that can be undone is better than a brilliant fix nobody has tested under pressure.

Judge a postmortem by its actions, not its prose. If the actions have no owner, date and follow-up, the document is a chronicle, not a lesson. And protect the blameless culture: the day someone is afraid to say what they did, you lose the information you need.

## Checklist

- [ ] Severity levels exist with clear criteria.
- [ ] Every incident has an IC, a dedicated channel and a scribe.
- [ ] Mitigation comes before investigating the cause.
- [ ] Communications follow a fixed cadence and promise no times.
- [ ] The postmortem is blameless and its actions have an owner and a date.

:::callout[Key idea]{type="key"}
In an incident, order comes before technique: name an IC, mitigate with the simplest reversible action, communicate on a fixed cadence and close with a blameless postmortem whose actions have an owner and a date.
:::
