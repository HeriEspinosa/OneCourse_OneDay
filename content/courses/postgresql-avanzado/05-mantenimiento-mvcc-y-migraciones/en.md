---
title: MVCC maintenance, autovacuum, and zero-downtime migrations
slug: mvcc-maintenance-migrations
objective: Execute MVCC maintenance, autovacuum tuning, and zero-downtime schema migrations in PostgreSQL.
minutes: 50
---

## Real-world situation

It is Tuesday at 11:00 a.m. on a SaaS billing platform whose core `invoice_events` table weighs 140 GB (180 million rows). Alerts fire on two fronts at once: first, monitoring reports **45% dead-tuple bloat** and climbing `age(relfrozenxid)` because a forgotten BI session sat `idle in transaction` for 14 hours blocking `autovacuum` cleanup; second, product scheduled a schema migration this afternoon adding a `CHECK` constraint, backfilling a column, and renaming an existing column with zero customer downtime allowed.

In production PostgreSQL, a careless `VACUUM FULL` or an `ALTER TABLE` without `lock_timeout` can take down an entire application in ten seconds. Operating MVCC and online migrations with discipline is what protects your SLA.

## The concept

Two internal PostgreSQL behaviors explain nearly every severe operational outage:

1. **MVCC, dead tuples, and `autovacuum`:** PostgreSQL `UPDATE` does not overwrite rows in place; it marks the prior version as a **dead tuple** and appends a fresh row version. **Regular `VACUUM`** (driven automatically by **`autovacuum`**) marks that space reusable for future writes **without blocking reads or writes** and freezes old transaction IDs to prevent **Transaction ID wraparound** (nearing 2 billion unfrozen transactions forces PostgreSQL to halt writes to protect data). By contrast, **`VACUUM FULL`** rewrites the entire table under an **`ACCESS EXCLUSIVE`** lock (blocking even `SELECT` for hours): avoid it on active tables and use online tools like **`pg_repack`** when reclaiming OS disk space is truly urgent. Critically, **any long-running open transaction**—especially an `idle in transaction` BI session—pins the global `xmin` horizon and stops `VACUUM` from reclaiming any dead tuples generated after that session began.

2. **DDL lock queues and zero-downtime migrations:** nearly every `ALTER TABLE` requests an **`ACCESS EXCLUSIVE`** lock. Even if the DDL itself takes 5 ms, a 60-second analytics query holding `ACCESS SHARE` puts the `ALTER TABLE` in line—and every incoming `SELECT`, `INSERT`, and `UPDATE` from the live app queues **behind** the waiting DDL (*lock queue pile-up*). Zero-downtime migrations enforce four ironclad rules:
   - **`SET lock_timeout = '2s'`:** fail fast and retry rather than freezing live traffic behind a lock queue.
   - **`ADD COLUMN ... DEFAULT <constant> NOT NULL`:** instant metadata-only operation since PostgreSQL 11 (unlike volatile defaults or unbatched `UPDATE`s).
   - **Two-step constraints (`NOT VALID` + `VALIDATE CONSTRAINT`):** `ADD CONSTRAINT ... CHECK (...) NOT VALID` (and `FOREIGN KEY ... NOT VALID`) acquires `ACCESS EXCLUSIVE` for milliseconds without scanning historical rows; `VALIDATE CONSTRAINT` then scans all 180M rows under `SHARE UPDATE EXCLUSIVE` without blocking reads or writes.
   - **Expand and Contract + batched backfills:** never rename or drop a column still read by live code in a single deploy. Expand (add new column + dual-write), backfill in small batches (e.g., 5,000 rows per transaction to protect WAL and replication lag), switch reads, and contract (drop old column) in a subsequent deploy.

## Worked example

Here is the safe production runbook for tuning `autovacuum` and adding a `CHECK` constraint onto a live 180-million-row table with zero customer impact:

```sql
-- 1. Tune per-table autovacuum so cleanup triggers earlier on huge tables
--    (the 20% default would wait for 36 million dead tuples!)
ALTER TABLE invoice_events SET (
  autovacuum_vacuum_scale_factor = 0.02,
  autovacuum_analyze_scale_factor = 0.01,
  autovacuum_vacuum_cost_limit = 1000
);

-- 2. Step 1 constraint: instant metadata change protected by lock_timeout
SET lock_timeout = '2s';
ALTER TABLE invoice_events
  ADD CONSTRAINT chk_invoice_events_total_non_negative
  CHECK (total >= 0) NOT VALID;
RESET lock_timeout;

-- 3. Step 2 constraint: validates historical rows WITHOUT blocking SELECT/INSERT/UPDATE
ALTER TABLE invoice_events
  VALIDATE CONSTRAINT chk_invoice_events_total_non_negative;
```

Compare this two-step flow against a naive `ADD CONSTRAINT`: without `NOT VALID`, PostgreSQL holds `ACCESS EXCLUSIVE` while reading all 140 GB, causing minutes of total outage. With two steps, step 1 finishes in ~30 ms (aborting cleanly after 2 s if a blocker exists), and step 2 validates every historical row while checkout writes keep flowing normally.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Running `VACUUM FULL` on a live production table | All application traffic stalls behind `ACCESS EXCLUSIVE` for minutes or hours | Rely on regular `VACUUM` + per-table `autovacuum` tuning; use `pg_repack` online if OS disk must be shrunk |
| Running `ALTER TABLE` without `lock_timeout` | One 60 s reporting query stalls the DDL, which queues every app `SELECT`/`INSERT` behind it | Always execute `SET lock_timeout = '2s'` before any DDL and retry with backoff on timeout |
| Running a single massive backfill `UPDATE` across millions of rows | Table size doubles with dead tuples, WAL spikes, and replica lag explodes | Backfill in small batches (2,000–10,000 rows per transaction) with pacing and periodic `VACUUM` |
| Renaming or dropping a column in the same deploy as application code | During rolling deploys, older pods crash with `column does not exist` | Follow **Expand and Contract** across separate backward-compatible deployments |
| Leaving default `autovacuum_vacuum_scale_factor = 0.2` on 100M+ row tables | `autovacuum` waits until 20 million dead tuples pile up before starting | Lower `autovacuum_vacuum_scale_factor` to `0.01`–`0.02` (or set a fixed threshold) on large hot tables |

## Professional judgment

Never turn off `autovacuum` hoping to save I/O: disabling it turns steady lightweight housekeeping into severe table bloat and eventually a hard write outage from transaction ID wraparound. Whenever `autovacuum` falls behind, tune per-table thresholds and hunt down the real culprit—almost always long-running `idle in transaction` sessions (enforce `idle_in_transaction_session_timeout` aggressively on BI and ad-hoc roles).

Finally, enforce migration safety automatically in CI/CD with a **SQL migration linter** (such as Squawk or custom checks) that blocks pull requests containing `CREATE INDEX` without `CONCURRENTLY`, `ADD CONSTRAINT` without `NOT VALID`, breaking `RENAME COLUMN`, or any DDL missing `lock_timeout`. Production reliability lasts only when automated checks guard every merge.

## Checklist

- [ ] Configured `idle_in_transaction_session_timeout` plus alerts on `age(relfrozenxid)` and dead-tuple ratio.
- [ ] Tuned per-table `autovacuum_vacuum_scale_factor` on massive hot tables (never disabled `autovacuum`).
- [ ] Every DDL migration sets `SET lock_timeout = '2s'` with controlled retry logic.
- [ ] `CHECK` and `FOREIGN KEY` constraints on large tables deploy in two phases (`NOT VALID` → `VALIDATE CONSTRAINT`).
- [ ] Data backfills run in bounded batches, and breaking column changes follow **Expand and Contract**.

:::callout[Key takeaway]{type="key"}
At scale in PostgreSQL, zero-downtime uptime comes from three disciplines: **keep `autovacuum` healthy**, shield every DDL with **`lock_timeout` + `NOT VALID`**, and ship breaking schema changes via **Expand and Contract**.
:::
