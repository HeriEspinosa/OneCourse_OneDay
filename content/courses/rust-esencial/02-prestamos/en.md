---
title: Borrowing, references and slices
slug: borrowing
objective: Implement functions that walk borrowed data with references and slices (&str, &[T]) following the borrow checker rules.
minutes: 50
---

## A real situation

The ingestion service compiles now, but the profiler shows that 40% of CPU time goes into allocating memory: every log line is turned into several new `String`s (method, path, status code) only to filter them and throw most of them away. Your lead asks you to make the analysis work **on the original text**, without copying it. That takes borrows and slices, and knowing why the compiler sometimes rejects them.

## The concept

A **borrow** (`&T`) is a reference to a value owned by someone else. It lets you use the data without moving or copying it; when the borrow ends, the owner is untouched.

There are two kinds of borrow and one rule that the compiler always checks, the **borrow checker**:

- `&T` (shared): read-only. There can be **many at once**.
- `&mut T` (exclusive): allows changes. There can be **only one**, and while it exists there can be no `&T` to the same value.

In short: **many readers or a single writer, never both at the same time**. This rule removes, at compile time, the data races and invalidated iterators that show up in production in other languages.

Also, **a reference can never outlive its owner**. If the compiler cannot prove it, it rejects the code.

**Slices.** A slice is a borrow of a **contiguous part** of a collection:

- `&str` is a slice of UTF-8 text: it can point to a `String`, a literal or a piece of another `&str`.
- `&[T]` is a slice of elements: it can point to a `Vec<T>`, an array or a piece of them.

A slice is two words (pointer and length) and creating one copies nothing. That is why functions that only read text take `&str` rather than `&String`: they accept any source thanks to **deref coercion**, which turns `&String` into `&str` automatically.

**Lifetimes.** When a function returns a reference, the compiler needs to know **which argument** it comes from to guarantee it does not outlive its owner. In simple cases it works this out by itself (**elision**): with a single reference parameter, the output borrows from it. With several, you annotate it:

```rust
fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}
```

`'a` does not change how long anything lives: it only declares the relationship "the output lives at most as long as the inputs".

## Worked example

**Step 1. The copying version.**

```rust
struct Request { method: String, path: String, status: u16 }

fn parse(line: &str) -> Option<Request> {
    let mut parts = line.split_whitespace();
    Some(Request {
        method: parts.next()?.to_string(), // allocates
        path: parts.next()?.to_string(),   // allocates
        status: parts.next()?.parse().ok()?,
    })
}
```

Every line allocates two `String`s even if it is thrown away afterwards.

**Step 2. The borrowing version.** The struct stores slices of the original text and declares its lifetime:

```rust
struct Request<'a> { method: &'a str, path: &'a str, status: u16 }

fn parse(line: &str) -> Option<Request<'_>> {
    let mut parts = line.split_whitespace();
    Some(Request {
        method: parts.next()?,
        path: parts.next()?,
        status: parts.next()?.parse().ok()?,
    })
}
```

`split_whitespace` yields `&str` values that point inside `line`: there is no allocation at all.

**Step 3. Filter with borrows.**

```rust
fn errors<'a>(lines: &'a [String]) -> Vec<Request<'a>> {
    lines.iter().filter_map(|l| parse(l)).filter(|r| r.status >= 500).collect()
}
```

Only the result `Vec` is allocated, and its elements are references into `lines`.

**Step 4. What the compiler prevents.** If you try to return a `Request` built from a local `String`, you get `E0515: cannot return value referencing local variable`: the text would die when the function returns. And if you call `lines.push(...)` while keeping the result of `errors(&lines)`, you get `E0502`: you cannot take an exclusive borrow while shared ones are alive. That `push` could reallocate the vector and leave every reference dangling.

:::callout[Try it on your machine]{type="tip"}
Measure the difference with `cargo bench` or, more simply, with `std::time::Instant`: generate 1,000,000 lines, process them with the step 1 version and the step 3 version, and compare time and peak memory (`/usr/bin/time -v` on Linux). This experiment belongs on your own computer, not in a resource-limited practice environment.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Taking `&String` or `&Vec<T>` | Signatures that reject literals and sub-slices | Take `&str` or `&[T]` |
| Returning a reference to a local | `E0515` or `E0106: missing lifetime specifier` | Return an owned value (`String`) or borrow from the argument |
| Changing a collection while iterating it | `E0502` or `E0499` | Collect the changes and apply them afterwards, or use `retain` |
| Slicing text by bytes carelessly | Panic `byte index is not a char boundary` | Use `split`, `char_indices` or other UTF-8-aware methods |
| Sprinkling `'a` everywhere | Unreadable signatures | Rely on elision and annotate only when the compiler asks |

## Professional judgment

Borrow by default in parameters: `&str`, `&[T]` and `&T` make functions cheaper and easier to reuse. Return owned values when the result must outlive the input, for example when you store it in a cache or send it to another thread. Structs holding references (`Request<'a>`) are ideal for processing a batch and dropping it, but their lifetime spreads to everything that contains them. If a type is going to live long, it usually pays to make it own its data.

When the borrow checker rejects your code, do not treat it as an obstacle. It almost always points at a real bug: data that could change or disappear while someone is reading it.

## Checklist

- [ ] My read-only functions take `&str` or `&[T]`, not `&String` or `&Vec<T>`.
- [ ] I can state the rule: many `&T` or a single `&mut T`.
- [ ] When I return a reference, I know which argument it comes from.
- [ ] I do not change a collection while borrows of it are alive.
- [ ] I slice text with methods that respect UTF-8.

:::callout[Key idea]{type="key"}
A borrow lets you use someone else's data without copying it: many readers or a single writer, and never for longer than the owner lives.
:::
