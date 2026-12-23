---
title: CI and deployment for dbt projects
slug: ci-and-deployment-for-dbt-projects
objective: Design CI and deployment for a dbt project with separate environments, state-based runs, audited publishing and versioned changes.
minutes: 50
---

## The real-world situation

Teo runs the data platform at a digital bank with 600 dbt models. Every *pull request* ran the whole project in a test schema: 70 minutes and a *warehouse* cost that already exceeded production's. To save money, the team started merging "small changes" without CI. One of them renamed a column in `fct_movimientos` and, the next morning, the risk dashboard the board reviewed was empty.

The problem had two sides. Testing everything on every change was too expensive, and not testing was too risky. On top of that, production was built directly on the tables the dashboards read, so any failure mid-run left half-built data in plain view.

## The concept

### Separate environments

A professional dbt project has at least three environments with different schemas: **development** (one per person), **CI** (one per *pull request*, ephemeral) and **production**. `ref()` resolves each model to the environment schema, so the same code runs in all three unchanged. Nobody builds into production from a laptop.

### State-based CI: only what changed

dbt stores a snapshot of the project in `manifest.json`. By comparing the *pull request* manifest with production's, CI can run only the modified models and their dependents, and read everything else straight from production:

```bash
dbt build --select state:modified+ --defer --state ./prod-artifacts
```

- **`state:modified+`** selects the changed models and everything downstream of them.
- **`--defer`** makes references to unselected models point at production instead of rebuilding them.
- **`dbt clone`** copies production objects into the CI schema without recomputing them, where the *warehouse* supports it.

In September 2026, **dbt State** reached general availability, bringing this idea to orchestration: it checks *warehouse* metadata and each model's SQL and decides on every run whether to build, skip, clone or defer each node.

### Publish only what passed the tests

Building directly on the tables dashboards read exposes half-built data when something fails. The **write-audit-publish** pattern builds first in an intermediate schema, runs the tests and only then publishes, for example by swapping schemas or views. With `dbt build`, a failing critical test stops the children; with audited publishing, consumers also never see the broken version.

### Breaking changes with versions

Renaming or dropping a column in a public model breaks its consumers. With **model versions**, `v2` is published alongside `v1`, `v1` gets a retirement date (`deprecation_date`) and consumers are notified, migrating at their own pace before that date. Contracts make CI catch the breaking change before merging.

### Freshness and alerts

`dbt source freshness` checks that sources were loaded on time. A perfect table built on three-day-old data is a silent error: freshness turns that delay into an alert with an owner.

## Worked example

Teo started with CI: storing the artifacts of every production run and changing the CI step to `dbt build --select state:modified+ --defer`. A typical *pull request* went from 70 minutes to 6 and from 600 models to an average of 14. The new rule was simple: no change merges without CI, because CI was now cheap.

Next, the twelve models feeding regulatory dashboards were declared public with contracts. When an analyst renamed a column in `fct_movimientos` again, CI failed with a contract error. The fix was to publish `fct_movimientos` v2, keep v1 for 60 days with a retirement date and notify the risk team.

Finally, production moved to write-audit-publish: models are built in a temporary schema, `dbt build` runs the tests and a final step swaps the public views. A month later, a uniqueness test failed at 5:40 because of a duplicated load from the card system; dashboards kept showing the previous day's data and the team fixed it before anyone opened the dashboard.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Running the whole project on every *pull request* | Slow, expensive CI the team avoids | `state:modified+` with `--defer` |
| Merging "small" changes without CI | Breaking changes in production | Mandatory, cheap CI |
| Building on the tables dashboards read | Half-built data visible when something fails | Write, audit and publish |
| Renaming columns in public models | Broken dashboards and consumers | Versions with a retirement date |
| Not checking source freshness | Old data presented as current | `dbt source freshness` with alerts |

## Professional judgment

CI the team sees as expensive ends up skipped. Make testing cheap and then you can always require it. State-based runs are not an optional optimization in large projects: they are what makes testing every change possible.

Protect consumers as if they were API clients: contracts, versions, retirement dates and publishing only what passed the tests. The best data incident is the one fixed before anyone opens the dashboard.

## Checklist

- [ ] Development, CI and production use separate schemas.
- [ ] CI runs only modified models and their dependents, with `--defer`.
- [ ] I store production artifacts to compare state.
- [ ] Production builds, tests and then publishes.
- [ ] Public models have contracts and versions.
- [ ] Critical sources have freshness checks.
- [ ] No change merges without CI.

:::callout[Key idea]{type="key"}
Testing only what changes makes CI cheap and therefore mandatory. Publishing only what passed the tests and versioning breaking changes protects consumers: errors stay in CI or in an intermediate schema, not on the board's dashboard.
:::
