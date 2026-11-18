---
title: SQL injection and parameterized queries
slug: sql-injection
objective: Build dynamic SQL queries with positional parameters ($1, $2…) so that no user data is ever executed as code.
minutes: 50
---

## The oldest attack that still works

**Injection** (A05 in the OWASP Top 10:2025) happens when data typed by a user ends up **interpreted as code**. The classic example is concatenating text to build a query:

```js
// ✗ NEVER
const sql = "SELECT * FROM users WHERE email = '" + email + "' AND password_hash = '" + hash + "'";
```

If someone types `' OR '1'='1' --` as the email, the query becomes:

```sql
SELECT * FROM users WHERE email = '' OR '1'='1' --' AND password_hash = '…'
```

`'1'='1'` is always true and `--` comments out the rest: the attacker gets in without a password. With the same technique one can read entire tables, modify data or, in some configurations, run commands on the server.

## The fix: separate code and data

A **parameterized query** sends the SQL structure and the values **separately**. The database compiles the query first and then receives the values as pure data, which are never interpreted as SQL:

```js
// ✓ PostgreSQL (node-postgres): $1, $2… are placeholders
await client.query(
  'SELECT id, name FROM users WHERE email = $1 AND active = $2',
  [email, true],
);
```

Whatever `email` contains, it will always be text compared with the column. ORMs and query builders (Prisma, Drizzle, Knex…) parameterize for you, **except** in their raw SQL functions when you hand them concatenated text.

## Dynamic queries without concatenating values

In a search with optional filters you do concatenate, but **only fixed fragments written by you**, never values. Each active filter adds a condition with its placeholder and pushes its value to the list:

```js
const where = [];
const values = [];
if (filters.category) {
  values.push(filters.category);
  where.push(`category = $${values.length}`);
}
```

Column names or sort direction cannot be parameterized: if they come from the user, check them against an **allowlist** (`['price', 'name']`).

:::callout[Escaping is not enough]{type="warning"}
"Cleaning" quotes by hand fails with encodings, double quotes, backslashes and cases you did not imagine. The primary defense is parameterization; input validation and least privilege for the database user are extra layers.
:::

In the practice you will build a shop's product search. The tests will try to inject SQL into every filter.
