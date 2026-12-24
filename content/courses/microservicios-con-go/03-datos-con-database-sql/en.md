---
title: Data with database/sql and transactions
slug: data-with-database-sql
objective: Design data access in Go with database/sql using context, transactions and a well-sized connection pool.
minutes: 50
---

## A real situation

The wallet service responds well in the morning and freezes at noon: no errors, no CPU, it simply does not answer. At the same time, accounting finds two transfers where the money left one account and never reached the other. The code works in the tests. Two things are missing: understanding how Go shares out connections and what a transaction promises.

## The concept

**`*sql.DB` is not a connection, it is a pool.** You create one at startup and share it among all goroutines. `sql.Open` does not connect: to check at startup, call `PingContext`.

**The pool is configurable.** By default there is no maximum of open connections, so a spike can exhaust those of the database:

- `SetMaxOpenConns`: the ceiling. Split it among all the instances of the service.
- `SetMaxIdleConns`: how many are kept ready. The default is only 2, so under load they are opened and closed nonstop.
- `SetConnMaxLifetime`: renews them, useful after a server change.

**A connection that is not returned blocks the others.** `QueryContext` holds one until you close `rows`. If the pool reaches its ceiling, the next query **waits silently** until its context expires. It is the most common cause of a "frozen" service.

**Always use the context variants.** `QueryContext`, `QueryRowContext` and `ExecContext` cancel the wait, and the query, if the client leaves.

**A transaction groups changes: all or nothing.** It is opened with `BeginTx`, and every operation goes through `tx`, not `db`. `defer tx.Rollback()` covers any exit with an error; after a successful `Commit` it does nothing.

**Two transactions can block each other.** If one modifies account 1 and then 2, and another does it the other way round, each waits for the other. PostgreSQL detects it and cancels one with an error. You avoid it by always touching rows in the same order, for example by id, and by repeating the whole transaction if it still happens.

**`NULL` does not fit in a normal type.** Reading a `NULL` into a `string` returns an error. Use `sql.Null[string]` or a pointer.

**"No rows" is a known error:** `sql.ErrNoRows`, which only `QueryRow` returns. Check it with `errors.Is` and translate it into an error of your domain.

## Worked example

**Step 1. Prepare the pool.**

```go
db, err := sql.Open("pgx", os.Getenv("DATABASE_URL"))
if err != nil {
	return err
}
db.SetMaxOpenConns(20)
db.SetMaxIdleConns(20)
db.SetConnMaxLifetime(30 * time.Minute)
```

With 4 instances and a database that supports 100 connections, 20 per instance leaves room for jobs and administration.

**Step 2. A function that guarantees the transaction is closed.**

```go
func inTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if err := fn(tx); err != nil {
		return err
	}
	return tx.Commit()
}
```

**Step 3. The transfer, with the rule inside the `UPDATE`.**

```go
var ErrInsufficientFunds = errors.New("insufficient funds")

func transfer(ctx context.Context, db *sql.DB, from, to, cents int64) error {
	return inTx(ctx, db, func(tx *sql.Tx) error {
		res, err := tx.ExecContext(ctx,
			`UPDATE accounts SET cents = cents - $1 WHERE id = $2 AND cents >= $1`, cents, from)
		if err != nil {
			return fmt.Errorf("withdraw: %w", err)
		}
		if n, err := res.RowsAffected(); err != nil || n != 1 {
			return errors.Join(ErrInsufficientFunds, err)
		}
		_, err = tx.ExecContext(ctx,
			`UPDATE accounts SET cents = cents + $1 WHERE id = $2`, cents, to)
		return err
	})
}
```

The balance is not read in order to decide later: between the read and the write, another request could spend it. The condition `cents >= $1` lets the database decide, and zero affected rows means there was not enough balance.

**Step 4. Walk through results without leaks.**

```go
rows, err := db.QueryContext(ctx, `SELECT id, cents FROM accounts WHERE owner = $1`, owner)
if err != nil {
	return nil, err
}
defer rows.Close()
for rows.Next() {
	var a Account
	if err := rows.Scan(&a.ID, &a.Cents); err != nil {
		return nil, err
	}
	accounts = append(accounts, a)
}
return accounts, rows.Err()
```

`rows.Err()` tells "it finished" from "it was cut halfway". Without that check, an incomplete list looks correct.

:::callout[Try it on your machine]{type="tip"}
Set `SetMaxOpenConns(1)`, open a transaction without closing it and run another query with a 50 ms context: you will see `context deadline exceeded`. It is your frozen service, reproduced in ten lines. Watch `db.Stats().WaitCount` in production.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Forgetting `rows.Close()` | The service freezes under load | `defer rows.Close()` after checking the error |
| Using `db` inside a transaction | Changes that are not undone | Every operation with `tx` |
| Reading, deciding and writing separately | Negative balances under concurrency | A condition in the `UPDATE` or a row lock |
| Building SQL with `fmt.Sprintf` | SQL injection | `$1`, `$2` parameters |
| Opening one `sql.DB` per request | Exhausted connections | One for the whole process |

## Professional judgment

`database/sql` plus hand-written SQL is a very common choice in Go. For PostgreSQL, the `pgx` driver is the most used one, and `sqlc` generates typed code from your queries without hiding them. Keep transactions short and do not make HTTP calls inside them: they hold a connection and locks while you wait for a third party. Size the pool with measurements, because more connections do not always mean more speed.

## Checklist

- [ ] There is a single `*sql.DB`, with a maximum of connections.
- [ ] Every query receives the request's context.
- [ ] I close `rows` and check `rows.Err()`.
- [ ] Changes that belong together use the same `tx`.
- [ ] Balance or stock rules live in the `UPDATE` itself.

:::callout[Key idea]{type="key"}
`sql.DB` is a shared pool: limit its size, return every connection and always pass the context. And whatever must happen together goes in a single transaction.
:::
