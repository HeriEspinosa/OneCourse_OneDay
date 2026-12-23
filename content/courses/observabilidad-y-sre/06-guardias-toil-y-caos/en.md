---
title: Sustainable on-call, toil and chaos engineering
slug: on-call-toil-and-chaos
objective: Design sustainable on-call rotations, measure and reduce toil, and plan chaos experiments with a controlled blast radius.
minutes: 50
---

## The real-world situation

Andrés runs a four-person platform team that covers 24/7 on-call for the whole company. Each person is on call one week out of four and receives an average of 25 pages per week, many in the middle of the night. Between shifts, the team spends almost half its time on manual tasks: restarting jobs that hang, renewing certificates by hand and granting access through tickets. In six months two people have left, and those who remain have no time for the projects that would reduce that load.

On top of that, the company claims to have a recovery plan for losing a zone, but nobody has tested it. Andrés suspects that the day it is needed they will discover problems nobody knows about today, and wants to break that cycle before losing more people.

## The concept

**Sustainable on-call.** A healthy rotation spreads the load across enough people and limits what each shift receives. Google's SRE practices offer these references:

- At most about two incidents per 12-hour shift, so each one can be investigated and followed up.
- At least eight people for a 24/7 rotation from a single site, or six per site if it is split across two time zones (*follow-the-sun*).
- Primary and secondary roles, a documented shift handoff and compensation for out-of-hours time.

**Toil.** It is operational work that is manual, repetitive, automatable, tactical and without lasting value, and that grows at the same pace as the service. Restarting a job every night is toil; designing the automatic retry that prevents it is engineering. The usual reference is that toil should not exceed 50% of the team's time: beyond that, the team stops improving the system and the load only grows.

| Task | Toil? | Why |
|---|---|---|
| Renewing certificates by hand every quarter | Yes | Manual, repetitive and automatable |
| Designing automatic certificate rotation | No | Removes future work |
| Answering a page for a new failure | Not always | It is incident response, not repetition |
| Granting access ticket by ticket | Yes | Grows with headcount |

**Chaos engineering.** It means causing failures in a controlled way to discover weaknesses before users do. An experiment follows these steps: define the steady state with a measurable indicator (for example, the payments SLI), state a hypothesis ("if a zone fails, the SLI stays above 99.9%"), inject the failure with a limited blast radius, set abort conditions and compare the result with the hypothesis. Tools such as AWS Fault Injection Service, Chaos Mesh or LitmusChaos automate the injection. **Game days** are planned sessions where the team rehearses a failure and its response, including *runbooks* and communication.

## Worked example

Andrés starts by measuring. For two weeks, each person records how their time is spent: toil accounts for 46%, and the three costliest tasks are restarting hung jobs, renewing certificates and granting access. The team spends the next month removing them: idempotent retries with timeouts for the jobs, automatic certificate renewal with cert-manager and a self-service portal with manager approval for access. Toil drops to 22%.

Next comes on-call. Resource alerts are removed as pages and only burn-rate alerts remain, which cuts pages from 25 to 6 per week. Andrés agrees with another team on a joint rotation of eight people, with primary and secondary, and a written handoff every Monday. Each person goes from one week on call out of four to one out of eight.

Finally, the team organizes a game day. Hypothesis: "if the instances in one zone are lost, the payments SLI stays above 99.9% and recovery is automatic in under 5 minutes". They test it first in staging and then in production with 5% of traffic, with an abort condition: stop the experiment if the burn rate exceeds 2. The experiment reveals that clients cache DNS for an hour and keep sending requests to the failed zone. The team lowers the TTL to 60 seconds, adds retries against another zone and repeats the experiment successfully.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Rotations with few people | Burnout and people leaving | Rotations of sufficient size or shared ones |
| Not measuring toil | Nobody can justify automating | Track time and attack the costliest items |
| Accepting toil as part of the job | The load grows with the service | A toil limit and projects to reduce it |
| Recovery plans never rehearsed | Surprises on the day of the real failure | Regular game days and experiments |
| Chaos without hypothesis or abort condition | Self-inflicted incidents with no learning | Steady state, limited radius and automatic abort |

## Professional judgment

Treat on-call health as a system indicator, not a personal matter. Many pages, a lot of toil or exhausted people are symptoms of a service that needs engineering, and the answer is to invest in it, not to ask for more effort.

Automate first what consumes the most time and causes the most errors. Every hour you free up can go into reducing the next piece of toil, and that is how the team regains the capacity to improve.

Start chaos small and safe: a test environment, a minimal share of traffic, an abort condition tied to the SLO. The goal is not to break things but to gain confidence through evidence instead of assumptions.

## Checklist

- [ ] The rotation has enough people, primary, secondary and a handoff.
- [ ] The number of pages per shift is measured.
- [ ] Toil is tracked and kept below 50%.
- [ ] Recovery plans are rehearsed in game days.
- [ ] Every chaos experiment has a hypothesis, a limited radius and an abort condition.

:::callout[Key idea]{type="key"}
Sustainable operations are designed: rotations with enough people and few pages, toil measured and reduced through automation, and chaos experiments with a hypothesis and limited radius that turn recovery plans into proven facts.
:::
