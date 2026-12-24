---
title: LINQ and deferred execution
slug: linq
objective: Transform and aggregate data with LINQ (Where, DistinctBy, GroupBy, ToDictionary) while controlling deferred execution and operator order.
minutes: 50
---

## A real situation

The support dashboard shows how many tickets each agent closes. The code is three nested loops with helper lists, and nobody dares to touch it. A teammate rewrites it with LINQ in six lines, but two new problems appear: the numbers do not add up, because repeated tickets count twice, and the dashboard takes ten seconds, because the same query runs four times against the database. LINQ is clear once you know **when** it runs and **in what order**.

## The concept

**LINQ is a chain of operators over a sequence.** Each operator takes a sequence and returns another one, or a result:

- **Filter and transform:** `Where`, `Select`, `OfType<T>` (keeps the elements of that type and discards nulls).
- **Remove duplicates:** `Distinct`, `DistinctBy(x => x.Id)`. They keep the first occurrence.
- **Group:** `GroupBy(x => x.Agent)` returns groups with a key (`Key`) and their elements.
- **Sort:** `OrderBy`, `OrderByDescending` and, to break ties, `ThenBy`.
- **Finish:** `Sum`, `Count`, `Average`, `First`, `Any`, `ToList`, `ToDictionary`.

**Deferred execution.** `Where`, `Select` and `GroupBy` do nothing when you call them: they describe the work. The query runs when it is **enumerated**, with `foreach` or a finishing operator, and it runs again every time:

```csharp
var minutes = new List<int> { 10, 20 };
var longOnes = minutes.Where(m => m > 15); // has not run yet
minutes.Add(30);
Console.WriteLine(longOnes.Count()); // 2: it also sees the 30
```

If you are going to use the result more than once, store it with `ToList()`.

**The order of the operators changes the result.** `DistinctBy(id)` followed by `Where(closed)` means "keep the first line of each ticket and see whether it is closed". The other way round it means "among the closed lines, keep one per ticket". Those are two different business questions.

**Empty sequences.** `Sum` returns 0, but `Max`, `Average` and `First` throw `InvalidOperationException` (*Sequence contains no elements*). Use `FirstOrDefault`, or `DefaultIfEmpty(0).Max()`, when empty is a normal case.

**With Entity Framework, the query is SQL.** On an `IQueryable`, `Where` is translated to SQL and filters in the database. If you call `ToList()` before `Where`, you bring the whole table into memory and filter afterwards.

## Worked example

**Step 1. Start from typed data.** Each line of the report is already a record:

```csharp
record Ticket(string Id, string Agent, DateOnly ClosedOn, int Minutes, string Status);
```

**Step 2. Write the chain in the order of the question.** "For each ticket, its first line; of those, the closed ones; per agent, how many and how long they take on average":

```csharp
var report = tickets
    .DistinctBy(t => t.Id)
    .Where(t => t.Status == "closed")
    .GroupBy(t => t.Agent)
    .Select(g => new
    {
        Agent = g.Key,
        Closed = g.Count(),
        AvgMinutes = g.Average(t => t.Minutes),
    })
    .OrderByDescending(r => r.Closed)
    .ThenBy(r => r.Agent)
    .ToList();
```

Each line answers one part of the sentence. `Average` is safe here because a group is never empty. `ThenBy` makes two tied agents always come out in the same order.

**Step 3. Materialize only once.** The final `ToList()` fixes the result. The dashboard can count, display and export `report` without repeating the query.

**Step 4. Use the operator that already exists.** If you only need to count by key, `tickets.CountBy(t => t.Agent)` (since .NET 9) replaces `GroupBy` plus `Count` without keeping the groups in memory.

:::callout[Try it on your machine]{type="tip"}
Put a `Console.WriteLine` inside a `Where` and enumerate the query twice: you will see it run twice. If you use Entity Framework, turn on SQL logging and compare the query with `ToList()` before and after the `Where`.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Enumerating the same query several times | The database receives repeated queries | `ToList()` once and reuse it |
| Filtering before removing duplicates without thinking | Totals that do not match the source | Order the operators by the business rule |
| `ToList()` before `Where` with EF | High memory use and slow queries | Filter on the `IQueryable` |
| `First` or `Max` on something that may be empty | `InvalidOperationException` | `FirstOrDefault` or `DefaultIfEmpty` |
| `Count() > 0` to know whether there is anything | It walks everything or counts too much | `Any()` |

## Professional judgment

A LINQ chain should read like the business question. If it goes beyond seven or eight operators, give an intermediate step a name. Avoid side effects inside `Select` or `Where`: with deferred execution, you do not know how many times they will happen. A `foreach` is still better when you must stop halfway, accumulate several results at once or debug step by step. And in very hot code, measure before replacing LINQ with loops.

## Checklist

- [ ] I know on which line each query really runs.
- [ ] The order of the operators matches the business rule.
- [ ] I materialize with `ToList()` whatever I use more than once.
- [ ] I have decided what happens with an empty sequence.
- [ ] I break sorting ties with `ThenBy`.

:::callout[Key idea]{type="key"}
A LINQ query is a description that runs every time you enumerate it. Order the operators like the business question and materialize only once.
:::
