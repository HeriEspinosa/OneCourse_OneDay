---
title: Data with EF Core without extra queries
slug: data-with-ef-core
objective: Design the data access of an API with EF Core using projections, keyset pagination and concurrency control.
minutes: 50
---

## A real situation

The order list takes 40 ms on your machine and 6 seconds in production. The log shows 201 queries for a page of 200 orders. The team gets a bigger machine and nothing improves. On top of that, two people in the warehouse edit the same order at once and the changes of one of them vanish without notice. EF Core did exactly what the code asked for: nobody looked at the SQL it generated.

## The concept

**The `DbContext` is a short unit of work.** It represents a conversation with the database: it loads entities, remembers their original values and, when you call `SaveChangesAsync`, sends the changes in a transaction. `AddDbContext` creates one per request, which is the right thing. It does not support two operations at once and must never be a singleton.

**The query runs when you materialize it.** `Where`, `Select` and `OrderBy` build SQL; `ToListAsync` or `FirstOrDefaultAsync` send it. Anything you filter after materializing happens in your server's memory.

**Project what you are going to return.** A `Select` into a DTO asks only for those columns, resolves relationships in the same query and leaves no tracked entities. For a read API it is almost always the best option.

**The N+1 problem.** One query brings N orders and then, for each of them, another one brings its lines: N+1 trips to the database. It appears when loading relationships inside a loop. Avoid it with a projection or with `Include`. Careful: without `Include` or lazy loading, the collection arrives **empty**, without any error.

**Tracking.** Queried entities are watched to detect changes. If you are only going to read whole entities, `AsNoTracking()` saves memory. In exchange, modifying one of them and saving does nothing: `SaveChanges` returns 0.

**Pagination.** `Skip(100_000).Take(20)` forces the database to walk a hundred thousand rows. Keyset pagination asks for "the next 20 after the last one I saw" and, with an index, costs the same on any page. Always set a maximum size.

**Optimistic concurrency.** A version column marked as a token is added to the `WHERE` of every update. If someone else saved first, no row is updated and EF Core throws `DbUpdateConcurrencyException`.

## Worked example

**Step 1. Measure.** Turn on SQL logging in development with the `Information` level for `Microsoft.EntityFrameworkCore.Database.Command`. Count the queries in one request: there should be one or two, not hundreds.

**Step 2. Replace the loop with a projection.**

```csharp
var orders = await db.Orders
    .Where(o => o.CustomerId == customerId && o.Id > after)
    .OrderBy(o => o.Id)
    .Take(Math.Clamp(size, 1, 100))
    .Select(o => new OrderSummary(o.Id, o.Status, o.Lines.Sum(l => l.Quantity)))
    .ToListAsync(ct);
```

A single query replaces the 201. `after` is the last `Id` the client received, and `Math.Clamp` prevents anyone from asking for a million rows.

**Step 3. Protect simultaneous edits.**

```csharp
public class Order
{
    public int Id { get; set; }
    public required string Status { get; set; }
    [ConcurrencyCheck] public int Version { get; set; }
}
```

```csharp
order.Status = request.Status;
order.Version++;
try
{
    await db.SaveChangesAsync(ct);
}
catch (DbUpdateConcurrencyException)
{
    return TypedResults.Conflict();
}
```

The second person receives `409`, reloads the order and decides with the current data. In HTTP, the version can travel as an `ETag` and come back in `If-Match`; if it does not match, the response is `412`.

**Step 4. Update many rows without loading them.**

```csharp
await db.Orders
    .Where(o => o.Status == "draft" && o.CreatedAt < limit)
    .ExecuteUpdateAsync(s => s.SetProperty(o => o.Status, "expired"), ct);
```

It is a single `UPDATE`. It does not go through tracking, so any entities you had already loaded are unaware of it.

**Step 5. Version the schema.** `dotnet ef migrations add AddOrderVersion` generates the change as code. Review the SQL before applying it in production, and apply it during deployment, not when each instance starts.

:::callout[Try it on your machine]{type="tip"}
Create a project with the `Microsoft.EntityFrameworkCore.Sqlite` package, store 200 orders with lines and count the queries of the loop and of the projection with `LogTo(Console.WriteLine)`. Then reproduce the conflict with two `DbContext` instances open at once.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Querying inside a loop | Many identical queries in the log | Projection or `Include` |
| `ToListAsync()` before filtering | High memory use, slower every month | Filter before materializing |
| Unbounded lists | The response grows every month | `Take` with a maximum |
| Joining values into SQL | SQL injection | LINQ, or `FromSql` with interpolation |
| Ignoring simultaneous edits | Changes that vanish | A concurrency token and `409` |

## Professional judgment

EF Core is a good default in .NET: typing, migrations and safe parameters. When a query needs hand-written SQL, write it with `FromSql` or Dapper in the same project, without giving up the rest. Do not wrap the `DbContext` in a generic repository that only repeats its methods; create named queries when they add meaning. And test against the same engine you use in production, because each one translates and compares differently.

## Checklist

- [ ] I know how many queries each endpoint makes.
- [ ] Reads project into a DTO.
- [ ] Every list has an order, a limit and pagination.
- [ ] Simultaneous edits are detected and respond `409` or `412`.
- [ ] Migrations are reviewed and applied during deployment.

:::callout[Key idea]{type="key"}
EF Core translates what you write: project in a single query, always limit the result and use a version so that nobody overwrites someone else's changes.
:::
