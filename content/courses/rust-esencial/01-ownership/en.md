---
title: Ownership and moves
slug: ownership
objective: Predict which values are moved, copied or dropped in a Rust program and fix error E0382 without needless clones.
minutes: 50
---

## A real situation

Your team is porting to Rust the service that ingests logs from 300 microservices. In Python it used 2 GB of RAM and suffered garbage collector pauses at peak hours. The first Rust version does not compile: the compiler reports `error[E0382]: borrow of moved value` ten times in the code that hands each batch of lines to the parser and the archiver. A teammate suggests "adding `.clone()` until it compiles". Before you accept, you need to know what that error protects you from and how to fix it without duplicating megabytes of text on every batch.

## The concept

Rust manages memory **without a garbage collector and without manual `free`**. It does so with three **ownership** rules that the compiler checks before anything runs:

1. Every value has **a single owner**: the variable that holds it.
2. There can be **only one owner at a time**.
3. When the owner goes out of scope, the value is **dropped** automatically.

**Moving.** Assigning a heap-backed value (`String`, `Vec<T>`, `Box<T>`…) to another variable, or passing it to a function, **transfers ownership**. The original variable can no longer be used:

```rust
let batch = vec![String::from("GET /health 200")];
let archived = batch;        // ownership moves to `archived`
println!("{}", batch.len()); // error[E0382]: borrow of moved value: `batch`
```

The vector's contents are not copied: only three stack words are (pointer, length and capacity), and the compiler "retires" `batch`. If both variables could free the same buffer you would get a **double free**, one of the most dangerous memory bugs in C and C++. Rule 2 makes it impossible.

**Copying.** Small types that live entirely on the stack implement the `Copy` trait: integers, `f64`, `bool`, `char`, and tuples or arrays made only of them. Assigning them duplicates the value and the original variable stays valid:

```rust
let status = 200;
let other = status;           // 4-byte copy
println!("{status} {other}"); // compiles
```

**Cloning.** `.clone()` makes an **explicit deep copy**: it allocates new memory and duplicates the contents. It is legitimate when you really need two independent pieces of data, but it costs time and memory proportional to the size.

**Dropping.** When the owner's scope ends, Rust calls `drop` in reverse declaration order. The same mechanism (RAII) closes files, sockets and locks without `finally` or `defer`.

**Functions.** Passing a `Vec<String>` to `fn archive(batch: Vec<String>)` moves it into the function: when the function returns, it drops the value unless it hands it back. That is why the usual pattern is to **borrow** (`&batch`), the topic of the next concept, instead of moving.

A useful mental model: **ownership is a contract about who cleans up**. On every line each value has exactly one variable responsible for freeing it, and the compiler rejects any line that breaks the contract.

## Worked example

**Step 1. The code that does not compile.**

```rust
fn parse(lines: Vec<String>) -> usize { lines.len() }
fn archive(lines: Vec<String>) { /* writes to disk */ }

let batch = read_batch();   // Vec<String> with 50,000 lines
let parsed = parse(batch);  // `batch` moves into parse
archive(batch);             // error[E0382]: use of moved value
```

**Step 2. Read the whole diagnostic.** The compiler points at three places: where `batch` was created, where it moved (`parse(batch)`) and where it was used afterwards. It also suggests: `consider cloning the value`. That suggestion compiles, but it duplicates 50,000 strings on every batch.

**Step 3. Ask who needs ownership.** `parse` only **reads** the lines: it does not need to own them. `archive` does consume them, to write and then free them. The right signature for `parse` is `fn parse(lines: &[String]) -> usize`.

**Step 4. Fix it without cloning.**

```rust
let parsed = parse(&batch); // borrow: `batch` is still the owner
archive(batch);             // now it moves, and this is its last use
```

**Step 5. Check the cost.** The `.clone()` version allocated the whole batch again. The borrowing version allocates nothing extra: the batch is traversed once and freed inside `archive`.

:::callout[Try it on your machine]{type="tip"}
With Rust 1.85 or later (2024 edition), run `cargo new ingest && cd ingest`, paste the step 1 code into `src/main.rs` and run `cargo build`. Read the full error, then run `rustc --explain E0382`. Apply the step 4 fix and check that `cargo build` finishes without errors.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Cloning to "silence" the compiler | `.clone()` inside loops or on large collections | Change the signature to take `&T` or `&[T]` |
| Moving inside a loop | `E0382` on the second iteration | Iterate with `for item in &items` or move outside the loop |
| Assuming `let b = a` copies a `String` | `a` is no longer available | Tell `Copy` types apart from types that move |
| Passing by value to read-only functions | Functions taking `String` or `Vec<T>` without consuming them | Take `&str` or `&[T]` |
| Moving a field out of a borrowed struct | `E0507: cannot move out of … which is behind a … reference` | Use `std::mem::take`, a deliberate `.clone()` or hand ownership back |

## Professional judgment

**Move** when the function consumes the data (stores it, sends it to another thread or turns it into something else). **Borrow** when it only reads it or changes it temporarily. **Clone** only when you truly need two independent copies, for example to keep a snapshot before mutating.

A `.clone()` of a 20-byte `String` on a cold path does not matter. The same `.clone()` of a 50,000-line `Vec` per request is a memory problem. When you review Rust code, do not ban `.clone()`: ask what is cloned, how much it weighs and how many times per second it runs.

For read-only data shared by several owners there are `Rc<T>` (single thread) and `Arc<T>` (multiple threads): they clone a counter, not the contents.

## Checklist

- [ ] For each variable, I can tell whether its type is `Copy` or moves.
- [ ] I read the three spots that `E0382` marks: creation, move and later use.
- [ ] Functions that only read take `&T`, `&str` or `&[T]`.
- [ ] Every `.clone()` I keep has a reason I can defend in a review.
- [ ] I know on which line each resource (file, socket, buffer) is released.

:::callout[Key idea]{type="key"}
In Rust every value has a single owner that drops it when its scope ends: move to transfer responsibility, borrow to read, and clone only when you really need two pieces of data.
:::
