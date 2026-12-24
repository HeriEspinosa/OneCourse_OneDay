---
title: Interfaces and pattern matching
slug: interfaces-and-pattern-matching
objective: Model variants with records and apply business rules with switch expressions and property, relational and list patterns.
minutes: 50
---

## A real situation

The payments module calculates fees with a chain of `if` statements: it checks `type == "card"`, then a brand, then whether it is foreign, and each condition depends on the previous one. Finance asks for bank transfers to be added. The change works, but nobody updates the monthly report, which has its own chain of `if` statements, and transfers show up without a fee for two months. The compiler could not warn anyone, because all it saw was text.

## The concept

C# offers two ways to make behavior depend on the type.

**1. Interfaces: an open set of implementations.** An interface declares what can be done, and each class decides how:

```csharp
interface INotifier { Task SendAsync(string to, string message); }

sealed class Checkout(INotifier notifier)
{
    public Task ConfirmAsync(string email) =>
        notifier.SendAsync(email, "Order confirmed");
}
```

`Checkout` does not know whether the notice goes out by email or SMS. In production it receives a real implementation; in tests, a fake one that stores the messages in a list. Adding a new channel does not require touching `Checkout`.

**2. Pattern matching: a closed set of variants.** When the variants are known data and what changes is the rules, declare them as records and decide with a `switch` expression. It is evaluated **top to bottom** and the first matching pattern wins:

| Pattern | Example | Matches when |
|---|---|---|
| Type | `Card card` | the value is a `Card` |
| Property | `Card { Foreign: true }` | the property also matches |
| Relational | `< 18`, `>= 18 and < 65` | the number is in the range |
| List | `["card", var brand]` | there are exactly those elements |
| With `when` | `Transfer when cents >= 100_000` | the condition also holds |
| Discard | `_` | any other value |

`x is not null` and `x is string s` are the same patterns used inside an `if`.

**Exhaustiveness.** If a case is missing, the compiler warns with CS8509 and, if that value arrives at runtime, `SwitchExpressionException` is thrown. With C# 15 (.NET 11) you can declare the hierarchy as `closed record Payment`: it can only be derived from within the same assembly, the compiler knows every variant and the `_` is not needed. In earlier versions, use an `abstract record` with a final case that throws an exception.

**Order matters.** Put the most specific cases first. If a general case comes earlier, the following ones are unreachable, and the compiler rejects them with error CS8510.

## Worked example

**Step 1. Declare the variants.** Each one carries only its own data:

```csharp
closed record Payment;
sealed record Card(string Brand, bool Foreign) : Payment;
sealed record Transfer(string Iban) : Payment;
sealed record Cash : Payment;
```

A transfer with a card brand can no longer be represented.

**Step 2. Convert the text at the edge.** List patterns describe the exact shape of the input:

```csharp
Payment? Parse(string text) => text.Split(':') switch
{
    ["card", var brand] => new Card(brand, Foreign: false),
    ["card", var brand, "foreign"] => new Card(brand, Foreign: true),
    ["transfer", { Length: 24 } iban] => new Transfer(iban),
    ["cash"] => new Cash(),
    _ => null,
};
```

`cash:1` has two elements, so it does not match `["cash"]` and is rejected. There is no need to check lengths by hand.

**Step 3. Write the rules as a table.**

```csharp
long FeeCents(Payment payment, long cents) => payment switch
{
    Card { Brand: "amex" } => cents * 3 / 100,
    Card { Foreign: true } => cents * 2 / 100,
    Card => cents * 1 / 100,
    Transfer when cents >= 100_000 => 0,
    Transfer => 50,
    Cash => 0,
};
```

For €100, a foreign `amex` pays €3, because its rule comes first. Anyone in Finance can review this table.

**Step 4. Add a variant and let the compiler guide you.** When you declare `sealed record Wallet(string Provider) : Payment;`, every `switch` that does not cover it produces a CS8509 warning: the fee calculation and the forgotten report too.

:::callout[Try it on your machine]{type="tip"}
Add `<WarningsAsErrors>CS8509</WarningsAsErrors>` to your `.csproj` so an uncovered case stops the build. `closed` needs the .NET 11 SDK; check yours with `dotnet --version`.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| A `_` that returns a "reasonable" value | New variants slip through silently | Cover each case or throw an exception |
| A general case before the specific one | Error CS8510 | Order from specific to general |
| Limits with `<` where `<=` belongs | Fails exactly at 20 g or 500 g | Test the limit and the next value |
| An interface with one implementation and no tests that need it | Navigating layers that add nothing | Use the class directly |
| A variant as text plus optional properties | Impossible combinations in the data | One record per variant |

## Professional judgment

Ask yourself **what is going to grow**. If implementations will grow (email providers, stores, gateways), use an interface: adding one does not touch existing code. If operations over a stable set of variants will grow (calculate, validate, report), use records and pattern matching. Keep interfaces small and define them by what their consumer needs. And if a `switch` expression goes beyond ten cases or so, extract the calculations into named methods.

## Checklist

- [ ] I know whether implementations or operations are going to grow.
- [ ] Each variant is a record with only its own data.
- [ ] Cases go from most specific to most general.
- [ ] No `_` hides new variants.
- [ ] I have tested every limit and the next value.

:::callout[Key idea]{type="key"}
An interface when implementations grow; records and `switch` when rules grow. With closed variants, the compiler points to every place you forgot to update.
:::
