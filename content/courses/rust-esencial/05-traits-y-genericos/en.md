---
title: Traits and generics
slug: traits-and-generics
objective: Choose between generics with trait bounds, impl Trait and dyn Trait and write the bounds that make a reusable API compile.
minutes: 50
---

## A real situation

The notification service sends alerts by email, SMS and Slack. Each channel has its own function (`send_email`, `send_sms`, `send_slack`) with retry logic copied three times. Product has already asked for a fourth channel, and every retry fix has to be made three times. You are asked for a shared abstraction **without losing performance** that also lets each customer's channels be configured at runtime.

## The concept

A **trait** is a behavior contract: a set of methods that a type commits to implement. It resembles an interface, but it can ship **default methods** and can be implemented for types that already exist.

```rust
trait Notifier {
    fn name(&self) -> &str;
    fn send(&self, to: &str, msg: &str) -> Result<(), String>;

    /// Default method: every channel inherits it.
    fn send_all(&self, to: &[&str], msg: &str) -> usize {
        to.iter().filter(|t| self.send(t, msg).is_ok()).count()
    }
}

struct Email { from: String }

impl Notifier for Email {
    fn name(&self) -> &str { "email" }
    fn send(&self, to: &str, _msg: &str) -> Result<(), String> {
        if to.contains('@') { Ok(()) } else { Err(format!("invalid address: {to}")) }
    }
}
```

**Generics with trait bounds.** A generic function works with any type that meets a contract. The **bound** states which one:

```rust
fn alert<N: Notifier>(channel: &N, on_call: &str) -> Result<(), String> {
    channel.send(on_call, "CPU > 90%")
}
```

If you need several capabilities, add them with `+`: `T: Display + Clone`. When the list grows, a `where` clause keeps the signature readable. The compiler generates a specialized copy of the function for each concrete type (**monomorphization**). Calls are direct and can even be inlined: dispatch is **static** and costs nothing at runtime.

**`impl Trait`.** It is a short way of writing generics. In a parameter, `fn alert(channel: &impl Notifier, …)` is the same as the `<N: Notifier>` version. In return position, `fn make() -> impl Notifier` returns **one concrete type** that the caller does not need to know. It is the usual pattern for returning iterators and closures.

**`dyn Trait`.** When you need to **mix different types** in the same collection, or pick the type at runtime, you use a **trait object**: `Box<dyn Notifier>` or `&dyn Notifier`. The call goes through a method table (a **vtable**) and dispatch is **dynamic**: it costs one indirection per call, in exchange for flexibility.

```rust
let channels: Vec<Box<dyn Notifier>> = vec![
    Box::new(Email { from: "alerts@acme.io".into() }),
    // Box::new(Sms { … }), Box::new(Slack { … }), depending on the customer's settings
];
```

Not every trait can be used with `dyn`. If it has generic methods, or returns `Self`, it is not *dyn compatible* (formerly *object safe*) and the compiler reports `E0038`.

**Derivable traits.** `#[derive(Debug, Clone, PartialEq)]` implements standard traits automatically. Many standard library functions require them as bounds: sorting needs `Ord`, and using a type as a `HashMap` key needs `Hash` and `Eq`.

## Worked example

**Step 1. The minimal bound.** You want a function that returns the largest element of a slice:

```rust
fn largest<T: PartialOrd + Copy>(items: &[T]) -> Option<T> {
    let mut best = *items.first()?;
    for &item in items {
        if item > best { best = item; }
    }
    Some(best)
}
```

Without `PartialOrd`, the compiler rejects `item > best` with `E0369`. Without `Copy`, it rejects `*items.first()?` because it cannot move the value out of a borrow. Every bound exists because a specific line needs it.

**Step 2. Pick the dispatch.** For the on-call alert, which always uses the same channel, the generic `alert<N: Notifier>` is right. For each customer's list of channels, configured at runtime, `Vec<Box<dyn Notifier>>` is right.

**Step 3. Remove the duplication.** The retry logic moves into a default method of the trait. The three channels inherit it, and the fourth one only implements `name` and `send`.

:::callout[Try it on your machine]{type="tip"}
Build with `cargo build --release` one version using generics and another using `dyn`, and compare binary sizes and the time of a 10-million-call loop. The difference is usually small. Measuring it on your own computer teaches you when it really matters.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Generic missing the required bound | `E0369` or `E0599: method not found` | Add exactly the trait the line requires |
| `dyn` everywhere "just in case" | `Box<dyn …>` where there is always one type | Generics or `impl Trait` |
| Trait with generic methods used as `dyn` | `E0038` | Split out the generic methods or use generics in the caller |
| Bounds on the struct instead of the `impl` | Bounds repeated on every use of the type | Put bounds on the `impl` blocks and functions that need them |
| Implementing a foreign trait for a foreign type | `E0117: only traits defined in the current crate…` | A wrapper type of your own (the *newtype* pattern) |

## Professional judgment

Start with **generics or `impl Trait`**: they are faster and the compiler catches more mistakes. Move to **`dyn`** when you need heterogeneous collections, plugins loaded from configuration, or smaller binaries and faster builds in very generic code. Keep traits small and focused: a twenty-method trait is hard to implement and is almost never *dyn compatible*.

Ask for the minimum in bounds: `&[T]` with `T: PartialOrd` is more reusable than demanding `Ord + Clone + Debug` "just in case". Every extra bound is a type that can no longer use your API.

## Checklist

- [ ] My traits are small and have default methods when the logic is shared.
- [ ] Every bound on a generic function is required by at least one line of the body.
- [ ] I use `impl Trait` to return iterators and closures.
- [ ] I use `dyn Trait` only to mix types or pick them at runtime.
- [ ] I can read `E0038`, `E0369` and `E0599` and tell which bound or design they ask for.

:::callout[Key idea]{type="key"}
A trait is a contract: with generics the compiler specializes code for each type, and with dyn you decide at runtime; ask only for the bounds your code really uses.
:::
