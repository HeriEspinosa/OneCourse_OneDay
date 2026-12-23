---
title: SQL injection and parameterized queries
slug: sql-injection
objective: Build dynamic SQL queries with positional parameters ($1, $2…) so that no user data is ever executed as code.
minutes: 50
---

## The real-world situation

During an external audit of an online store, someone typed `x' OR '1'='1` into the product search and got the full customer list with their emails. The search built the SQL query by pasting in the user's text. The team has one week to fix it before the next deployment and wants to make sure no other form in the application has the same problem.

## The concept

**The oldest attack that still works.** **Injection**, A05 in the OWASP Top 10:2025, happens when data a user types ends up **interpreted as code**. The classic example is concatenating text to build a query:

```js
// ✗ NEVER
const sql = "SELECT * FROM users WHERE email = '" + email + "' AND password_hash = '" + hash + "'";
```

If someone types `' OR '1'='1' --` as the email, the query becomes:

```sql
SELECT * FROM users WHERE email = '' OR '1'='1' --' AND password_hash = '…'
```

`'1'='1'` is always true, and `--` comments out the rest: the attacker gets in without a password. With the same technique you can read whole tables, modify data or, in some setups, run commands on the server.

**The fix: separate code and data.** A **parameterized query** sends the SQL structure and the values **separately**. The database parses the query first and then receives the values as pure data, which are never interpreted as SQL:

```js
// ✓ PostgreSQL (node-postgres): $1, $2… are placeholders
await client.query(
  'SELECT id, name FROM users WHERE email = $1 AND active = $2',
  [email, true],
);
```

Whatever `email` contains, it will always be text compared against the column. ORMs and query builders, such as Prisma, Drizzle, or Knex, parameterize for you, **except** in their raw SQL functions when you pass them concatenated text. In Prisma, `$queryRaw` with a tagged template is safe, while `$queryRawUnsafe` with concatenated text is not.

**Dynamic queries without concatenating values.** In a search with optional filters you do concatenate, but **only fixed fragments you wrote**, never values. Each active filter adds a condition with its placeholder and stores its value in the list:

```js
const where = [];
const values = [];
if (filters.category) {
  values.push(filters.category);
  where.push(`category = $${values.length}`);
}
```

**What cannot be parameterized.** Column names, table names, and the sort direction do not accept placeholders. If they come from the user, they are compared against an **allowlist**, such as `['price', 'name']`, and any other value is rejected.

**Beyond SQL.** The same idea applies to other injections: system commands (pass arguments as a list, not as text for the shell), NoSQL queries (do not accept objects with operators such as `$ne` from the request), or templates. The rule is always the same: data travels separately from code.

**Additional layers.** Input validation with a schema rejects absurd formats before they reach the database, and the application's database user has only the permissions it needs. If something fails, the damage stays limited.

## Worked example

**Step 1. Reproduce.** In a test environment, `x' OR '1'='1` in the search returns every product, and with `UNION SELECT` the customers' emails show up.

**Step 2. Rewrite.** The search builds the query with `$1`, `$2`… placeholders and a list of values, as you will do in the practice.

**Step 3. Safe sorting.** The sort parameter is compared against `['price', 'name', 'id']`; any other value falls back to `id`.

**Step 4. Sweep.** A code search for concatenations inside `query` calls and for `$queryRawUnsafe` finds three more cases, which get fixed.

**Step 5. Prevent.** A static analysis rule in CI flags any raw SQL with concatenation, and the application's database user loses the permissions it does not use.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Concatenating values into SQL | `+` or templates inside the query | Positional parameters |
| "Escaping" quotes by hand | Home-made cleaning functions | Parameterization |
| Unsafe raw SQL in the ORM | `$queryRawUnsafe` with user text | Tagged templates or the builder |
| Sort column from the request | `ORDER BY ${sort}` | An allowlist |
| Request objects in NoSQL queries | Operators such as `$ne` accepted | Validate types with a schema |
| A database user with every permission | An injection can drop tables | Least privilege |

## Professional judgment

- **Separating code and data is non-negotiable.** No exceptions for "it is an internal field".
- **Distrust raw SQL.** Every use must be justified and reviewed.
- **Validate and limit.** Schemas and least privilege do not replace parameterization, but they reduce the damage.
- **Automate detection.** Static analysis rules find concatenations that slip through code review.

## Checklist

- [ ] Every query uses parameters or an ORM without concatenated raw SQL.
- [ ] Column names and sort order are validated with allowlists.
- [ ] Inputs are validated with a schema before the query.
- [ ] The database user has least privilege.
- [ ] There are tests that try to inject SQL into every filter.
- [ ] Static analysis flags raw SQL with concatenation.

:::callout[Key idea]{type="key"}
Injection happens when data turns into code. Parameterized queries prevent it by sending the structure and the values separately; whatever cannot be parameterized is validated with allowlists, and least privilege limits the damage if something fails.
:::
