---
title: Structs, enums and match
slug: structs-and-enums
objective: Model order states with structs and data-carrying enums and apply their transitions with exhaustive match.
minutes: 50
---

## A real situation

In the subscription service of a SaaS platform, each customer's state is stored as text (`"trial"`, `"active"`, `"past_due"`) next to five optional fields: trial end date, plan, renewal date, number of payment retries… Every month an impossible case shows up: `"active"` customers without a plan, or `"trial"` customers with payment retries. Support loses hours fixing them by hand. You are asked for a model in which **those states cannot be represented**.

## The concept

Rust gives you two tools to model data, and they combine:

- A **struct** groups fields that **all exist together** ("and"): a customer has an id **and** an email **and** a subscription.
- An **enum** represents **a choice between variants** ("or"): the subscription is on trial **or** active **or** past due. Each variant can carry **its own data**.

```rust
struct Customer {
    id: u64,
    email: String,
    subscription: Subscription,
}

enum Subscription {
    Trial { ends_on: String },
    Active { plan: Plan, renews_on: String },
    PastDue { plan: Plan, retries: u8 },
    Cancelled,
}

enum Plan { Basic, Pro }
```

Now an active customer **always** has a plan and a renewal date, and a trial customer **never** has retries. The impossible state can no longer be written. This idea is known as **making illegal states unrepresentable**.

**Exhaustive `match`.** You use an enum by matching on it, and `match` forces you to cover **every** variant:

```rust
fn monthly_fee(s: &Subscription) -> u32 {
    match s {
        Subscription::Trial { .. } | Subscription::Cancelled => 0,
        Subscription::Active { plan, .. } | Subscription::PastDue { plan, .. } => match plan {
            Plan::Basic => 19,
            Plan::Pro => 49,
        },
    }
}
```

If someone adds a `Paused` variant tomorrow, the compiler flags **every `match`** that does not handle it (`E0004: non-exhaustive patterns`). It is a free to-do list for the change. The `_` wildcard turns that protection off: use it only when "everything else" truly gets the same treatment.

**Methods.** An `impl` block adds behavior to structs and enums. `&self` borrows the value, `&mut self` changes it and `self` consumes it. The last one is handy for state transitions, which turn one state into the next.

**`Option` is an enum.** `Option<T>` is simply `Some(T)` or `None`, and `Result<T, E>` is `Ok(T)` or `Err(E)`. Everything you learn with `match` applies to them. For a single case there are shortcuts: `if let Some(x) = value { … }` and `let Some(x) = value else { return …; };`.

## Worked example

**Step 1. Transitions as a function.** A transition takes the current state and an event and returns the next state, or `None` if it is not allowed:

```rust
enum Event { PaymentOk { plan: Plan, next: String }, PaymentFailed, Cancel }

fn next(current: Subscription, event: Event) -> Option<Subscription> {
    use Subscription::*;
    match (current, event) {
        (Trial { .. }, Event::PaymentOk { plan, next }) => Some(Active { plan, renews_on: next }),
        (Active { plan, .. }, Event::PaymentFailed) => Some(PastDue { plan, retries: 1 }),
        (PastDue { plan, retries }, Event::PaymentFailed) if retries < 3 => {
            Some(PastDue { plan, retries: retries + 1 })
        }
        (PastDue { .. }, Event::PaymentFailed) => Some(Cancelled),
        (PastDue { plan, .. }, Event::PaymentOk { next, .. }) => Some(Active { plan, renews_on: next }),
        (Cancelled, _) => None,
        (_, Event::Cancel) => Some(Cancelled),
        _ => None,
    }
}
```

**Step 2. Read the `match` as a table.** Each arm is a row "state + event → next state". The `if retries < 3` guard decides between retrying and cancelling. Order matters: the first arm that fits wins. That is why `(Cancelled, _)` comes before `(_, Event::Cancel)`.

**Step 3. Data travels with the variant.** Going from `PastDue` to `Active` keeps the `plan` it already carried. There is no global `plan` field that someone could forget to update.

**Step 4. Apply a sequence.** Apply each event with `fold` or a loop. On the first `None`, stop and record which event arrived in which state: that record is what support needs to investigate.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| State as a `String` or integer | Text comparisons and "impossible" rows in the database | One enum with a variant per state |
| Struct with many `Option`s that depend on the state | Field combinations that make no sense | Move that data into the variant that uses it |
| Overusing `_` in `match` | A new variant causes no compile errors | List the variants explicitly |
| Guards with side effects or too long | Unreadable arms | Extract the condition into a named method |
| Cloning the state on every transition | `.clone()` inside transition functions | Take `self` by value and build the next state |

## Professional judgment

Model with enums everything that has **mutually exclusive states**: orders, payments, connections, deployment stages. Use structs for whatever always exists together. Do not turn open-ended data into an enum, such as a country name or a tag list that grows every week: that is what a validated `String` is for.

Keep in mind the cost of public enums: adding a variant breaks the `match` of everyone using them. Libraries mark such enums `#[non_exhaustive]` to force users to keep a `_` arm. Inside your own service, exhaustiveness is exactly what you want.

## Checklist

- [ ] Every mutually exclusive state is an enum variant, not a string.
- [ ] Data that only exists in one state travels inside that variant.
- [ ] My `match` expressions on my own enums list the variants instead of using `_`.
- [ ] Transitions return `Option` or `Result` instead of panicking.
- [ ] I can use `if let` and `let … else` for single-pattern cases.

:::callout[Key idea]{type="key"}
Use structs for what exists together and enums for what is a choice: with exhaustive match, impossible states can no longer be written.
:::
