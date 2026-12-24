---
title: Errors with Result and the ? operator
slug: errors-with-result
objective: Handle errors with Result and the ? operator to validate input records and report the exact reason for each rejection.
minutes: 50
---

## A real situation

At 3 a.m. on a Sunday the notification service restarts in a loop. The cause: someone wrote `TIMEOUT_MS=30s` in the configuration and the code did `value.parse::<u64>().unwrap()`. The panic killed the process without saying which variable failed or why. The on-call engineer needed 40 minutes to find it. The postmortem asks for a rule: **input data never causes a panic**. Errors are returned, propagated and reported with an exact reason.

## The concept

Rust separates two kinds of failure:

- **Unrecoverable errors** (`panic!`): a program bug, a broken invariant. The thread stops. `unwrap()` and `expect()` panic when there is no value.
- **Recoverable errors** (`Result<T, E>`): expected situations, such as a missing file, a badly written number or a network outage. They are **values** that the function returns, and the caller decides what to do.

`Result` is an enum: `Ok(T)` with the value or `Err(E)` with the error. The compiler makes you look at it before using the value. Also, ignoring a `Result` triggers the `unused_must_use` warning.

**The `?` operator.** Writing `let n = text.parse::<u64>()?;` means: if it is `Ok`, give me the value; if it is `Err`, **return it right now** from this function. It replaces the repetitive `match` block and keeps the happy path visible:

```rust
fn port(raw: &str) -> Result<u16, std::num::ParseIntError> {
    let port = raw.trim().parse::<u16>()?;
    Ok(port)
}
```

`?` only works inside functions that return `Result` (or `Option`). Before returning the error, it converts it with the `From` trait. That way a low-level error becomes your domain error.

**Domain errors as an enum.** Instead of returning strings, define an enum with **one reason per variant**. The caller can react to each one, and messages are produced in a single place:

```rust
#[derive(Debug)]
enum ConfigError {
    Missing(&'static str),
    NotANumber { key: &'static str, value: String },
    OutOfRange { key: &'static str, min: u64, max: u64 },
}
```

**Everyday tools.**

- `map_err` translates one error into another.
- `ok_or` turns an `Option` into a `Result`.
- `and_then` chains steps that can fail.
- `impl std::fmt::Display` gives your error a readable message.

In applications, the `anyhow` crate simplifies propagation. In libraries, `thiserror` generates `Display` and `From`. Both are optional: the core mechanism is `Result` and `?`.

## Worked example

**Step 1. Validate each field with a small function that returns `Result`.**

```rust
fn read_u64(key: &'static str, raw: Option<&str>, min: u64, max: u64) -> Result<u64, ConfigError> {
    let raw = raw.ok_or(ConfigError::Missing(key))?;
    let value: u64 = raw.trim().parse().map_err(|_| ConfigError::NotANumber {
        key,
        value: raw.to_string(),
    })?;
    if !(min..=max).contains(&value) {
        return Err(ConfigError::OutOfRange { key, min, max });
    }
    Ok(value)
}
```

**Step 2. Compose with `?`.** The top-level function reads like the list of requirements:

```rust
struct Config { port: u64, timeout_ms: u64 }

fn load(vars: &std::collections::HashMap<&str, &str>) -> Result<Config, ConfigError> {
    let port = read_u64("PORT", vars.get("PORT").copied(), 1, 65_535)?;
    let timeout_ms = read_u64("TIMEOUT_MS", vars.get("TIMEOUT_MS").copied(), 100, 60_000)?;
    Ok(Config { port, timeout_ms })
}
```

**Step 3. Decide at the edge.** Only `main`, or the request handler, decides what to do with the error: log it, return a 400 or exit with a non-zero code. With `TIMEOUT_MS=30s`, the log will say `NotANumber { key: "TIMEOUT_MS", value: "30s" }` instead of an anonymous panic.

**Step 4. Validate in bulk without stopping.** When you process many records, do not stop the batch at the first error. Apply the validation to each record, turn each `Result` into a report line and let the batch continue.

:::callout[Try it on your machine]{type="tip"}
In a `cargo new` project, add `thiserror` with `cargo add thiserror` and rewrite `ConfigError` with `#[derive(thiserror::Error)]` and `#[error("…")]` messages. Compare how much code it saves against the manual `impl Display`. The platform exercises use the standard library only.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `unwrap()` on input data | Production panics with generic messages | Return `Result` and propagate with `?` |
| Errors as `String` | Text comparisons to decide what to do | An enum with one variant per reason |
| `?` that loses context | Logs saying "invalid digit" without the field | `map_err` to add the key or the value |
| Stopping the batch at the first error | One bad record blocks thousands of good ones | Validate record by record and report each one |
| `expect` with vague messages | `expect("error")` | Messages that explain the broken invariant, or better, a `Result` |

## Professional judgment

Use `panic!`, `unwrap` or `expect` only for **program invariants**: an index your own code guarantees, or a constant `Regex` that cannot fail. They are fine in tests too. Everything that comes from outside (files, network, users, other teams) is validated and returned as a `Result`.

Design errors for whoever receives them. An enum lets them decide (retry, reject or alert), and a clear `Display` lets them diagnose. Validate as soon as data enters your system: from then on you work with types that already guarantee validity, such as a port `u16` instead of a string.

## Checklist

- [ ] No input data goes through `unwrap()` or `expect()`.
- [ ] My domain errors are an enum with one variant per reason.
- [ ] I use `?` to propagate and `map_err` to add context.
- [ ] Only the edge (`main` or the handler) decides how to report the error.
- [ ] One invalid record does not stop the processing of the others.

:::callout[Key idea]{type="key"}
Nothing coming from outside should ever panic: return a Result with a precise reason, propagate it with ? and decide what to do with it only at the edge of the system.
:::
