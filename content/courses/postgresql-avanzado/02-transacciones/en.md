---
title: Transactions and concurrency
slug: transactions-and-concurrency
objective: Solve lost updates and overselling with transactions, atomic updates and row locks.
minutes: 50
---

## ACID in one sentence each

A **transaction** groups several statements into a unit that is applied entirely or not at all:

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;   -- or ROLLBACK if something fails
```

- **Atomicity:** all or nothing.
- **Consistency:** constraints (`CHECK`, foreign keys) hold when it finishes.
- **Isolation:** concurrent transactions do not see each other's half-done changes.
- **Durability:** what is committed survives a server crash.

## The costliest bug: the lost update

There is **1** ticket left for a concert. Two people buy at the same time and the application does:

1. `SELECT stock FROM events WHERE id = 7` → both read `1`.
2. The application computes `1 - 1 = 0` in its code.
3. `UPDATE events SET stock = 0 WHERE id = 7` → both write `0`.

Result: **two tickets sold** with only one available. PostgreSQL's default isolation level, *Read Committed*, does not prevent it, because each statement sees committed data, but the read and the write are separate.

## Three correct solutions

1. **Conditional atomic update** (the simplest):
   ```sql
   UPDATE events SET stock = stock - 1 WHERE id = 7 AND stock > 0 RETURNING stock;
   ```
   If it returns no rows, it sold out. The database resolves the race.
2. **Row lock:** `SELECT … FOR UPDATE` inside the transaction locks the row until `COMMIT`; the second purchase waits and reads the new value.
3. **`SERIALIZABLE` isolation:** PostgreSQL detects the conflict and aborts one of the transactions with a serialization error; the application must **retry**.

## House rules

- Keep transactions **short**: never wait for an external HTTP call or a person's answer with a transaction open.
- Lock rows **always in the same order** (for example, by `id`) to avoid *deadlocks*. If one happens, PostgreSQL aborts a transaction and you must retry.
- Use **constraints** as the last safety net: `CHECK (stock >= 0)` prevents negative stock even if the logic fails.

:::callout[The application is not a concurrency boundary]{type="warning"}
Checking in code and writing afterwards always leaves a window for the race. The database provides the guarantees: atomic statements, locks and constraints.
:::
