---
title: The 5 DORA metrics, the SPACE framework and Goodhart's Law
slug: dora-metrics-and-space-framework
objective: Diagnose team delivery health using the 5 DORA metrics and the SPACE framework without triggering gaming under Goodhart's Law.
minutes: 50
---

## The real-world situation

Daniel is an Engineering Manager at Logitrack, a shipment tracking software. Leadership asks Daniel to "measure the team's productivity" and suggests a dashboard with pull requests per person. A month later, pull requests have doubled, but they are smaller than useful, nobody wants to take on the complex database migration, and two senior people have stopped reviewing others' code because "it does not count." Customer deliveries are as slow as ever and the team is upset. Daniel needs to measure something else.

## The concept

**Why naive metrics fail.** Lines of code, story points or commit counts reward inflating changes and fragmenting work, and penalize architecture, mentoring and technical debt. A rigorous diagnosis combines two frameworks: **DORA**, for the delivery system, and **SPACE**, for productivity in a broad sense.

**The 5 DORA metrics.** DORA research (Google Cloud) showed that speed and stability are not opposed: the best-performing teams improve both with small batches and automation. A fifth metric, rework rate, was added to the four classic ones.

| Metric | Axis | What it measures | What it signals if it worsens |
|---|---|---|---|
| **Deployment frequency** | Throughput | How often changes are deployed to production | Large batches, fear of deploying, manual approvals |
| **Change lead time** | Throughput | From commit to production | Stuck reviews, slow continuous integration, dependencies |
| **Failed deployment recovery time** | Stability | How long it takes to restore service after a failed deployment | Manual rollbacks, no feature flags, poor observability |
| **Change fail rate** | Stability | % of deployments that cause a production failure | Fragile tests, coupling, no gradual rollouts |
| **Rework rate** | Stability | % of unplanned deployments to fix incidents | Technical debt consuming capacity |

Change fail rate and rework rate complement each other: if one faulty deployment forces four urgent fixes, the first counts one failure, while the second shows how much effort went into firefighting.

**The SPACE framework.** Proposed by Nicole Forsgren and co-authors, it reminds us that productivity has five dimensions and recommends combining at least three, mixing tool data with short surveys:

- **Satisfaction and well-being:** with tools, cognitive load, signs of burnout.
- **Performance:** impact on users and the business, not code volume.
- **Activity:** number of actions; only meaningful alongside other dimensions.
- **Communication and collaboration:** review time, documentation quality, coordination between teams.
- **Efficiency and flow:** focus time, continuous integration stability, few hand-offs.

**Goodhart's law.** When a measure becomes a target, it ceases to be a good measure. Using these metrics to **rank people** or calculate bonuses causes exactly what Daniel saw: chopped-up changes, avoided hard tasks, less mentoring and hidden incidents. Metrics diagnose the **system** at team level, never judge individuals.

## Worked example

Daniel removes the per-person dashboard and proposes another approach to the team:

1. **DORA at team level.** Deployment frequency: twice a week. Lead time: 6 days. Recovery: 4 hours. Change fail rate: 18%. Rework rate: 22%.
2. **A quarterly five-question SPACE survey.** 70% of the team say they lose more than an hour a day waiting for continuous integration, and satisfaction with tools is 2.1 out of 5.
3. **Joint diagnosis.** Integration tests take 45 minutes and fail intermittently. That lengthens lead time, pushes people to batch changes and raises the fail rate.
4. **Investment.** The team spends a quarter parallelizing and stabilizing the tests.

Result: lead time falls to 2 days, change fail rate to 9% and satisfaction with tools rises to 3.8. Daniel presents these team figures to leadership instead of pull request counts.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Counting lines, commits or pull requests | Rewards inflating and splitting | DORA at team level |
| Ranking people by metrics | Goodhart's law: they get gamed | Use them only to diagnose the system |
| Tying bonuses to DORA | Incidents get hidden | Separate metrics from pay |
| Looking only at speed | Stability is sacrificed | Balance throughput and stability |
| Forgetting the team | Speed at the cost of burnout | Add SPACE with surveys |
| Measuring without acting | Tiring and improves nothing | Each metric leads to a decision |

## Professional judgment

People who measure engineering with judgment measure systems, not people. They combine throughput and stability metrics with the team's experience and explain each figure in context. They review the data with the team itself to find bottlenecks and decide investments. They refuse to turn metrics into rankings or bonuses, even when asked, and explain why. And they present team results to leadership that connect to the business.

## Checklist

- [ ] The 5 DORA metrics are measured at team level.
- [ ] At least three SPACE dimensions are covered.
- [ ] Tool data and surveys are combined.
- [ ] No metric is used to rank people.
- [ ] Metrics are not tied to bonuses.
- [ ] They are reviewed with the team.
- [ ] Each metric leads to an improvement decision.
- [ ] Throughput and stability are balanced.

:::callout[Key idea]{type="key"}
DORA and SPACE diagnose the delivery system and the team's experience. As soon as they are used to judge people, the data stops being reliable and trust is lost.
:::
