---
title: Types, collections and missing values
slug: types-and-collections
objective: Choose the right C# collection (List, Dictionary, HashSet) and handle missing values with nullable reference types and TryParse.
minutes: 50
---

## A real situation

Your API locks a user out after five failed sign-in attempts. An audit finds that the lock can be bypassed by typing `Ana`, `ana` or `ANA`: the counter treats each variant as a different user. That same week, the service crashes with a `NullReferenceException` because a client does not send the `User-Agent` header, and a price of `1.5` is stored as `15` on the server configured in Spanish. Three different failures with one root cause: not knowing what each type guarantees.

## The concept

**Value types and reference types.** `int`, `long`, `bool`, `decimal` and every `struct` are **value** types: assigning them copies the data. Classes, `List<T>` and arrays are **reference** types: assigning them copies the reference, and both variables point to the same object.

```csharp
var original = new List<string> { "ana" };
var alias = original;          // same list
List<string> copy = [.. original];  // new list
alias.Add("luis");             // original.Count == 2, copy.Count == 1
```

**Nullable reference types.** With `<Nullable>enable</Nullable>`, on by default in new projects, `string` means "should never be null" and `string?` means "may be missing". The compiler warns you when you use a nullable value without checking it: *CS8602, Dereference of a possibly null reference*. These are compile-time warnings, not runtime checks: external JSON can still leave a null in a property declared as `string`.

- `header ?? "unknown"` provides a fallback when the value is null.
- `header?.Length` returns null instead of failing.
- `header!` only silences the warning. It checks nothing.

**Three collections cover almost everything:**

- **`List<T>`** keeps items in order and gives access by position. Searching by value walks the whole list.
- **`Dictionary<TKey, TValue>`** finds a value by its key in constant time on average.
- **`HashSet<T>`** answers "have I seen this before?". `Add` returns `false` if the item was already there.

**The comparer is part of the dictionary.** By default, text keys are case-sensitive. With `new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)`, `Ana` and `ana` are the same key, and the dictionary keeps the spelling used when the key was first inserted.

**Reading a key that may be missing.** `dict["x"]` throws `KeyNotFoundException` if the key does not exist. Use `TryGetValue` when you need to tell "not there" from "it is zero", and `GetValueOrDefault` when the default value works for you.

**`TryParse` instead of `Parse` for external data.** `Parse` throws on invalid input; `TryParse` returns `false`. Either way, state the culture: `decimal.Parse("1.5")` returns **15** on a server with the `es-ES` culture, because the dot separates thousands there. For data exchanged between systems, always use `CultureInfo.InvariantCulture`.

## Worked example

**Step 1. The right counter.** The comparer is chosen once, when the dictionary is created:

```csharp
var attempts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);

void RegisterFailure(string user) =>
    attempts[user] = attempts.GetValueOrDefault(user) + 1;

bool IsBlocked(string user) =>
    attempts.TryGetValue(user, out var count) && count >= 5;
```

After five failures with `Ana`, `ana`, `ANA`, `aNa` and `anA`, the dictionary holds a single key (`Ana`) with value 5, and `IsBlocked("ana")` returns `true`.

**Step 2. The header that may be missing.** The type says so, and the compiler makes you decide:

```csharp
string? header = request.Headers.UserAgent;
var agent = header ?? "unknown";
```

**Step 3. The price that arrives as text.**

```csharp
if (!decimal.TryParse(text, NumberStyles.Number, CultureInfo.InvariantCulture, out var price))
    return Results.BadRequest("Invalid price");
```

`1.5` is always one and a half, wherever the server runs, and invalid text produces a 400 instead of a 500.

**Step 4. Watch out for concurrency.** `Dictionary` does not support simultaneous writes. In an API that serves several requests at once, this counter would need `ConcurrentDictionary` or, with several instances, a shared store such as Redis.

:::callout[Try it on your machine]{type="tip"}
Save the code in `demo.cs` and run it with `dotnet run demo.cs`: since .NET 10 you do not need to create a project. In your own projects, add `<WarningsAsErrors>nullable</WarningsAsErrors>` to the `.csproj` so a possible null stops the build.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Reading a key that may be missing with `dict[key]` | `KeyNotFoundException` in production | `TryGetValue` or `GetValueOrDefault` |
| `Parse` without a culture on external data | Inflated amounts depending on the server (`19.99` → `1999`) | `TryParse` with `InvariantCulture` |
| Silencing warnings with `!` | `NullReferenceException` far from its origin | Check for null or use `??` |
| Believing `var copy = list` makes a copy | Changes that show up in two places | `[.. list]` or `new List<T>(list)` |
| Normalizing keys with `ToLower()` | Different results under the Turkish culture | `OrdinalIgnoreCase` comparer |

## Professional judgment

Choose the collection by the **question you ask most often**: by position, `List`; by key, `Dictionary`; "is it there?", `HashSet`. Use `long` or `decimal` for amounts that can grow, and `decimal` for money, never `double`. Validate nulls and formats at the edge of the system, where data comes in, so the inside works with non-nullable types. And treat every `!` in the code as debt that needs a justification.

## Checklist

- [ ] I know which variables share an object and which have their own copy.
- [ ] I choose the text comparer when creating the dictionary.
- [ ] I read optional keys with `TryGetValue` or `GetValueOrDefault`.
- [ ] I convert external data with `TryParse` and `InvariantCulture`.
- [ ] I do not use `!` to hide null warnings.

:::callout[Key idea]{type="key"}
Every C# type makes a promise: the collection, its comparer and the `?` decide which keys are equal and what may be missing. Choose them at the edge and the rest of the code stops guessing.
:::
