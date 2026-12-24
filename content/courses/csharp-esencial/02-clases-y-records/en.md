---
title: Classes, records and structs
slug: classes-and-records
objective: Decide between class, record and struct based on the equality, mutability and copy cost each domain type needs.
minutes: 50
---

## A real situation

In the store, a customer saves the same address twice and the system misses the duplicate: `addressA == addressB` returns `false` even though every field matches. To fix it, someone turns **every** class into a record. The following week, two different orders with the same data are treated as one, and a list of lines shows up modified in an order nobody touched. Syntax was not the problem: nobody decided what "being equal" means for each type.

## The concept

**`class`: identity.** Two objects are equal only if they are **the same object**. This fits entities that change over time, such as an order or a user: they remain the same even when their data changes.

**`record`: value.** Two records are equal if they have the same type and **all their members** are equal:

```csharp
record Address(string Street, string City, string PostalCode);

var a = new Address("Mayor 1", "Madrid", "28013");
var b = new Address("Mayor 1", "Madrid", "28013");
Console.WriteLine(a == b); // True
```

The compiler generates equality, `GetHashCode`, a readable `ToString` and copying with `with`. Positional properties are `init`: they are assigned when the object is created and do not change afterwards. To get a variant, you create another one: `a with { Street = "Sol 3" }`.

**The copy made by `with` is shallow.** If a record contains a `List<string>`, the original and the copy share the same list. Besides, `List<T>` is compared by reference, so two records whose lists have the same content are **not** equal.

**`struct`: a value that gets copied.** Every assignment and every argument passed copies all the fields. That avoids heap allocations when the type is small, but a mutable struct is full of surprises:

```csharp
var points = new List<Point> { new() { X = 1 } };
points[0].X = 5; // error CS1612: points[0] returns a copy
```

Declare structs as `readonly struct` or `readonly record struct`. Careful: in a `record struct` without `readonly`, the positional properties **can** be modified. And `default(Money)` always exists, without going through the constructor, with numbers set to zero and strings set to null.

**Safe construction.** `required` forces callers to set a property when creating the object (if missing, error CS9035), and `init` prevents changing it later (CS8852).

**Primary constructors.** In `class PriceService(decimal rate)`, `rate` is a parameter available throughout the class, not a public property. In a `record`, by contrast, each parameter generates a property.

## Worked example

**Step 1. Ask what equality means for each type.** Two addresses with the same data are the same one: `record`. Two orders with the same data are different orders: `class`. An amount is a small value that is copied a lot: `readonly record struct`.

```csharp
readonly record struct Money(long Cents, string Currency);
record OrderLine(string Sku, int Quantity);
```

**Step 2. The entity protects its state.**

```csharp
sealed class Order
{
    private readonly List<OrderLine> _lines = [];

    public required string Id { get; init; }
    public required Address ShipTo { get; set; }
    public IReadOnlyList<OrderLine> Lines => _lines;

    public void AddLine(string sku, int quantity)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(quantity);
        _lines.Add(new OrderLine(sku, quantity));
    }
}
```

`Lines` is exposed as read-only: the only way to add a line is `AddLine`, which validates the quantity. With `public List<OrderLine> Lines { get; set; }`, any part of the code could bypass that rule.

**Step 3. Detect the duplicate without writing comparisons.** Because `Address` is a record, it works directly in a `HashSet`:

```csharp
var unique = new HashSet<Address> { a, b };
Console.WriteLine(unique.Count); // 1
```

**Step 4. Change the address of a single order.** `order.ShipTo = order.ShipTo with { Street = "Sol 3" };` creates a new address. Any other orders that shared the previous one are unaffected.

:::callout[Try it on your machine]{type="tip"}
Copy the `Address`, `Money` and `Order` types into a file and run it with `dotnet run`. Trigger errors CS1612, CS8852 and CS9035 on purpose and read the full message: recognizing them will save you time at work.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Turning entities into records | Two different entities come out "equal" | `class` with an `Id` |
| A record holding a `List<T>` | Failed equality and shared lists after `with` | Immutable collection or custom equality |
| Mutable struct | CS1612 or changes that get lost | `readonly struct` and creating new values |
| Exposing `List<T>` with a `set` | Rules bypassed from outside | Private list and `IReadOnlyList<T>` |
| Mutable `HashSet` key | The item "disappears" from the set | Use only immutable types as keys |

## Professional judgment

Start with `class` for anything that has identity and a life cycle, and with `record` for anything defined only by its data: addresses, events, DTOs, results. Reserve `struct` for values that are small (the .NET guidelines suggest under 16 bytes), immutable and very numerous, and measure before choosing it for performance. Mark classes as `sealed` unless you designed them for inheritance. And when in doubt, ask the business: "if two of them have the same data, are they the same one?".

## Checklist

- [ ] I can say what equality means for each type I create.
- [ ] My entities are classes with identity; my values are records.
- [ ] My structs are `readonly` and small.
- [ ] No mutable lists are exposed or shared after a `with`.
- [ ] Mandatory data is `required` or goes in the constructor.

:::callout[Key idea]{type="key"}
Choose the type by its equality: `class` if it matters who it is, `record` if only its content matters, and `readonly struct` if it is also small and copied a lot.
:::
