---
title: Testing strategy in CI
slug: testing-strategy-in-ci
objective: Design a fast, reliable test pipeline with stages, parallelization, impact-based selection and a policy for flaky tests.
minutes: 50
---

## The real-world situation

Lorena leads the engineering platform at Nubaria, an HR software company with 60 developers. The pipeline for each *pull request* took 45 minutes and failed in one of every five runs because of flaky tests. Developers opened several *pull requests* at once so they would not have to wait, reran CI until it went green and, in practice, merged without reading the failures.

The cost was not just machine time. A change took a day on average to reach production and, when CI caught a real bug, the author had already moved on to another task. Lorena had to deliver a fast, reliable signal without giving up the protection the tests provided.

## The concept

### Stages: fail early and cheaply

A good pipeline orders checks from cheapest to most expensive and stops as soon as something fails:

| Stage | What it runs | Indicative time |
|---|---|---|
| **Static** | Formatting, *lint* and type checking | 1–2 min |
| **Unit** | The whole unit suite | 2–4 min |
| **Integration** | Database and services in containers | 4–8 min |
| **Critical e2e** | Revenue-generating flows | 5–10 min |
| **Full (nightly)** | Extensive e2e, mutation and extra browsers | No strict limit |

The goal is for the *pull request* to give a reliable signal in under 15 minutes. Whatever does not fit in that time moves to a nightly run or to the merge queue.

### Parallelize and select

- **Sharding:** split the suite across several machines. Playwright and Vitest support it with `--shard=1/4`. Combine it with parallel *workers* inside each machine.
- **Impact-based selection:** run the tests related to the changed files first (`vitest --changed` or `vitest related`) to give a signal in seconds, and the full suite afterwards or in the merge queue.
- **Caching:** cached dependencies, builds and containers avoid repeating minutes of setup on every run.

### A policy for flaky tests

A flaky test that blocks CI teaches the team to ignore failures. One that is silently retried hides real races. The middle-ground policy is:

1. **Limited retries in CI** (for example, 2) and a report that marks as *flaky* every test that passes on retry.
2. **Quarantine with an owner and a date:** the test leaves the blocking path, keeps running and has an owner and a deadline to fix or delete it.
3. **Visible metrics:** flaky test rate, p95 pipeline duration and time to first signal.

```ts
// playwright.config.ts
export default defineConfig({
  retries: process.env.CI ? 2 : 0,
  fullyParallel: true,
  reporter: [['html'], ['json', { outputFile: 'results.json' }]],
});
```

## Worked example

Lorena started by measuring: 70% of the time went to 380 e2e tests, and 22 of them caused 90% of intermittent failures. Those 22 moved to quarantine, each with an owner and a two-week deadline. Fourteen were fixed (shared data and fixed waits), six were deleted because they duplicated unit tests and two were rewritten as integration tests.

Next, the pipeline was reorganized into stages, with static checks and unit tests first. *Pull request* e2e tests were cut to 40 critical flows split across four shards; the rest moved to the nightly run. `vitest --changed` became the first step to give a signal in under a minute.

In six weeks, the pipeline went from 45 to 13 minutes, the intermittent failure rate from 20% to 1.5% and the average time to production from a day to three hours. Most importantly: when CI failed, people read the error again.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| All tests in a single stage | Waiting 45 minutes for a type error | Stages from cheapest to most expensive |
| Retrying without reporting | Flaky tests pile up | Limited retries and a visible *flaky* mark |
| Quarantine with no owner or date | Tests forgotten forever | Owner, deadline and weekly review |
| Running every e2e test on every *pull request* | Slow, expensive pipelines | Critical flows on the *pull request*, the rest overnight |
| Not measuring the pipeline | Optimizing blind | p95 duration, flaky rate and time to signal |

## Professional judgment

Treat CI as a product whose users are the team. Its metrics are signal speed and reliability: a fast CI nobody trusts is as useless as a reliable one that takes an hour.

Every test must earn its place on the blocking path. If it is slow, flaky or duplicates a cheaper one, move it, fix it or delete it. Deleting a test that adds nothing is also an improvement to the suite.

## Checklist

- [ ] The pipeline has stages from cheapest to most expensive.
- [ ] The *pull request* signal arrives in under 15 minutes.
- [ ] Long suites are sharded and run in parallel.
- [ ] Tests affected by the change run first.
- [ ] Retries are limited and *flaky* tests are reported.
- [ ] Every quarantined test has an owner and a date.
- [ ] I measure p95 duration and the flaky test rate.

:::callout[Key idea]{type="key"}
Useful CI gives a fast, reliable signal: stages that fail early, parallelization, impact-based selection and an explicit policy for flaky tests. If the team reruns CI until it goes green, the suite has stopped protecting anything.
:::
