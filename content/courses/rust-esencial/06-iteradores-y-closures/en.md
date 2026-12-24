---
title: Iterators and closures
slug: iterators-and-closures
objective: Transform and aggregate collections with iterator chains and closures (filter, map, fold) without manual loops or needless copies.
minutes: 50
---

## A real situation

Every Monday finance asks for the three countries with the highest revenue of the week, counting only paid orders and converting each currency to euros. The current script is an 80-line loop with indexes, three helper vectors and one `clone()` per order. A change to the "paid" rule broke the report twice this quarter. You are asked to rewrite it so that it **reads like the business rule** and does not waste memory.

## The concept

An **iterator** is any type that implements the `Iterator` trait, whose only required method is `next()`. Each call returns `Some(item)`, or `None` when it is done. On top of that method, the standard library builds dozens of composable operations.

**Three ways to walk a collection:**

| Method | Yields | The collection… |
|---|---|---|
| `iter()` | `&T` | stays available (borrow) |
| `iter_mut()` | `&mut T` | can be changed in place |
| `into_iter()` | `T` | is consumed (move) |

**Adapters and consumers.** **Adapters** (`map`, `filter`, `filter_map`, `enumerate`, `zip`, `take_while`, `flat_map`…) turn one iterator into another. They are **lazy**: they do nothing until a **consumer** (`collect`, `sum`, `count`, `fold`, `max_by`, `for`) asks for items. That is why a chain of five adapters walks the data **only once**, item by item, with no intermediate vectors. And the compiler optimizes it down to code equivalent to a hand-written loop: it is a **zero-cost abstraction**.

**Closures.** A closure is an anonymous function that can **capture** variables from its environment: `|p| p.amount > min` uses `min` without taking it as a parameter. Depending on how it uses what it captures, it implements one of three traits:

- `Fn`: only reads what it captures. It can be called many times.
- `FnMut`: changes what it captures, such as a counter.
- `FnOnce`: consumes what it captures. It can be called only once.

`move |x| …` forces the closure to take **ownership** of what it captures. You need it when the closure is sent to another thread or outlives the function that creates it.

**`collect` is generic.** The same `collect()` builds a `Vec`, a `HashMap`, a `String` or even a `Result<Vec<T>, E>` that stops at the first error. You state the target type with an annotation: `let ids: Vec<u32> = …collect();`.

## Worked example

**Step 1. The data.**

```rust
struct Order { country: String, currency: String, amount: f64, paid: bool }

let rates = std::collections::HashMap::from([("EUR", 1.0), ("USD", 0.92), ("MXN", 0.05)]);
```

**Step 2. Aggregate with `fold` into a `HashMap`.**

```rust
use std::collections::HashMap;

fn revenue_by_country(orders: &[Order], rates: &HashMap<&str, f64>) -> HashMap<String, f64> {
    orders
        .iter()
        .filter(|o| o.paid)
        .filter_map(|o| rates.get(o.currency.as_str()).map(|rate| (o, o.amount * rate)))
        .fold(HashMap::new(), |mut acc, (o, eur)| {
            *acc.entry(o.country.clone()).or_insert(0.0) += eur;
            acc
        })
}
```

Each line is a rule: paid orders only, known currencies only (orders in an unknown currency are skipped instead of panicking), and euros added up per country. `entry(…).or_insert(0.0)` creates the accumulator the first time. Only the country name is cloned when it is inserted, not the whole order.

**Step 3. The top 3.**

```rust
fn top3(totals: HashMap<String, f64>) -> Vec<(String, f64)> {
    let mut ranked: Vec<(String, f64)> = totals.into_iter().collect();
    ranked.sort_by(|a, b| b.1.total_cmp(&a.1));
    ranked.into_iter().take(3).collect()
}
```

`into_iter()` consumes the map because it is no longer needed. `total_cmp` sorts `f64` values with a total order (`f64` is not `Ord` because of `NaN`), and `take(3)` stops without walking the rest.

**Step 4. Compare.** The 80-line loop becomes two 10-line functions, with no indexes and no clone per order. Changing the "paid" rule means changing one closure.

:::callout[Try it on your machine]{type="tip"}
For collections with millions of items, add `rayon` with `cargo add rayon` and change `iter()` to `par_iter()`. The same chain is spread across all cores. Time it with and without parallelism on your own computer: the platform's practice environments limit CPU and threads.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Forgetting the consumer | `unused_must_use` warning: "iterators are lazy and do nothing unless consumed" | End with `collect`, `sum`, `for_each` or a `for` loop |
| Intermediate `collect()` calls | Several temporary `Vec`s in the same function | Chain the adapters and collect once |
| `into_iter()` when you still need the collection | `E0382` further down | `iter()` to borrow |
| Sorting `f64` with `sort()` | Does not compile: `f64` is not `Ord` | `sort_by(f64::total_cmp)` |
| Closures that mutate outside state inside `map` | Side effects that are hard to follow | `fold` or an explicit `for` loop when there is state |

## Professional judgment

Use iterator chains when the process is **filter, transform and aggregate**: they read like the specification and the compiler optimizes them. Use a `for` loop when there is **complex control flow** (several `break` and `continue`, `?` in the middle, or side effects). A clear loop beats a fifteen-adapter chain. Prefer `iter()` while you do not need ownership, and `into_iter()` when the collection is not used again: that avoids clones.

One performance detail: the standard library `HashMap` guarantees no order at all. If the result must come out sorted, sort it at the end or use a `BTreeMap`.

## Checklist

- [ ] I choose between `iter`, `iter_mut` and `into_iter` depending on whether I need to borrow, modify or consume.
- [ ] Each chain ends in a single consumer, with no intermediate `collect`.
- [ ] I know what each closure captures and whether it needs `move`.
- [ ] I sort floats with `total_cmp`.
- [ ] I use a `for` loop when the control flow is complex.

:::callout[Key idea]{type="key"}
Iterators are lazy and zero-cost: chain filter, map and fold so the code reads like the business rule, and walk the data only once.
:::
