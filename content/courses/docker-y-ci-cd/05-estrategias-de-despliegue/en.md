---
title: Deployment strategies and rollback
slug: deployment-strategies-and-rollback
objective: Choose between rolling, blue-green, canary and feature flags, and plan migrations and rollbacks without downtime.
minutes: 50
---

## The real-world situation

The payments platform deploys once a week, at night, with the website in maintenance mode. The last deployment included a migration that dropped a column; the new version failed, the team tried to roll back, and that did not work either, because the previous version expected the dropped column. Payments were down for 47 minutes. Management wants to deploy several times a day, with no maintenance windows and a rollback that always works.

## The concept

**Deploying is not releasing.** Deploying means putting a version into service on the servers; releasing means users get to use the feature. Separating them reduces the risk of each step.

**The main strategies:**

| Strategy | How it works | Advantage | Cost |
|---|---|---|---|
| Rolling | Replaces instances gradually | No extra infrastructure | Two versions coexist during the switch |
| Blue-green | Two identical environments; traffic switches from one to the other | Instant rollback | Double infrastructure during the switch |
| Canary | A small percentage of traffic goes to the new version | The damage stays contained | Requires metrics and automation |
| Feature flags | Code ships switched off and is enabled by user or percentage | Gradual releases and instant kill switches | Debt if flags are never removed |

**A canary needs metrics.** The new version is compared with the stable one: error rate, p95 latency, and business metrics such as completed payments. If they get worse, it rolls back automatically; if not, it expands to 25%, 50%, and 100%.

**Instances ready to coexist.** For rolling and canary deployments to work, instances must:

- Not keep state in memory, such as sessions, but in a shared store.
- Expose a **readiness** probe, which says when they can receive traffic, separate from the **liveness** probe, which says whether they need restarting.
- Handle **SIGTERM**: stop accepting requests, finish the ones in progress, and exit before the grace period ends.

**Expand/contract migrations.** The database does not roll back with the code. That is why destructive changes are split into compatible steps: first you **expand** (add the new column, nullable), deploy code that writes to both, copy the data, deploy code that reads only the new one, and finally **contract** (drop the old one). At every step, the previous version keeps working, and rollback is possible.

**Build once, deploy many.** The same image, identified by its **digest**, is promoted from staging to production. To roll back, you deploy the previous digest, which is still in the registry, instead of rebuilding anything during an incident.

**Measure the process.** The **DORA** metrics balance speed and stability: deployment frequency, lead time for changes, change failure rate, and time to recover.

## Worked example

**Step 1. Stateless instances.** Sessions move to Redis, and the API handles SIGTERM with a 20-second graceful shutdown.

**Step 2. Probes.** Readiness checks the database connection and the loaded configuration; liveness only checks that the process responds.

**Step 3. Automatic canary.** Each version receives 5% of traffic for 15 minutes. If errors exceed the stable version's by 1% or completed payments drop, it rolls back on its own.

**Step 4. Safe migrations.** The column change that caused the outage is redone in five expand/contract deployments over two weeks.

**Step 5. Result.** The team goes from 4 deployments a month to 6 a day. The failure rate drops, and recovery time goes from 47 minutes to 3, the time it takes the canary to roll back.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Destructive migrations in a single step | Rollback fails | Expand/contract |
| Sessions in memory | Users logged out on every deployment | A shared session store |
| No readiness probe | Errors while instances start | Readiness separate from liveness |
| Ignoring SIGTERM | 502 errors on every deployment | Graceful shutdown |
| A canary without metrics | Nobody knows whether to expand or roll back | Automatic comparison with the stable version |
| Flags that live forever | Code full of dead conditions | A removal date for each flag |

## Professional judgment

- **Small, frequent deployments.** The less each one changes, the easier it is to know what failed.
- **Rollback is rehearsed.** A rollback that was never tested is not a plan.
- **The database rules.** Every migration must be compatible with the previous version of the code.
- **Automate the decision.** Metrics decide whether a canary moves forward, not the team's optimism.

## Checklist

- [ ] Instances keep no state in memory.
- [ ] There are separate readiness and liveness probes.
- [ ] The application shuts down gracefully on SIGTERM.
- [ ] Migrations follow the expand/contract pattern.
- [ ] The canary or blue-green setup rolls back automatically based on metrics.
- [ ] Deployment is by digest, and the previous version remains available.

:::callout[Key idea]{type="key"}
Deploying without fear takes three things: instances that can coexist and be replaced, backward-compatible migrations, and a strategy (canary, blue-green, or flags) that limits the damage and rolls back based on metrics. That is how you deploy often and roll back within minutes.
:::
