---
title: Cargo, modules and tests
slug: cargo-modules-and-tests
objective: Organize a Rust project with Cargo modules and workspaces and verify it with tests, Clippy and a dependency audit.
minutes: 50
---

## A real situation

The bookings service started as a 300-line `main.rs`. Today it has 6,000, compiles in four minutes and nobody knows which function can call which. Testing the price calculation requires starting the database. Last week a dependency with a known vulnerability reached production, and nobody noticed until a customer reported it. The code is correct; what is missing is a project that can be maintained.

## The concept

**A Cargo package can have one library and several executables.** Put the logic in `src/lib.rs` and leave `src/main.rs` for starting up: read the configuration, build the pieces and call them. Whatever is in the library can be tested and reused.

**Modules control visibility.** `mod pricing;` looks for `src/pricing.rs` or `src/pricing/mod.rs`. Everything is **private by default**:

- `pub` makes it visible to whoever uses the module.
- `pub(crate)` limits it to your package.
- The fields of a public struct are still private unless they have `pub`. That lets a constructor guarantee that the value is valid.

**A workspace groups several packages** that share `Cargo.lock` and the `target` folder. Splitting packages speeds up compilation, because only what changes and what depends on it is recompiled, and it forces dependencies to go in a single direction.

**Three places for tests:**

| Kind | Where | What it sees |
|---|---|---|
| Unit | `#[cfg(test)] mod tests` in the same file | Private items too |
| Integration | The `tests/` folder | Only the public API |
| Documentation | Code blocks in `///` comments | Only the public API |

`cargo test` runs all three. Documentation tests keep the examples from going stale.

**The tools are part of the project:**

- `cargo fmt --check`: a single style, without debates.
- `cargo clippy -- -D warnings`: hundreds of checks for errors and bad habits.
- `cargo audit`: compares `Cargo.lock` with the RustSec security advisory database.

**`Cargo.lock` pins the exact versions.** In `Cargo.toml`, `serde = "1.0"` accepts any compatible version of the 1 series. The lock file is what makes your build and the production one the same: commit it to the repository.

## Worked example

**Step 1. Separate logic and startup.**

```text
bookings/
├── Cargo.toml          # [workspace] members = ["crates/*"]
└── crates/
    ├── domain/         # business rules, no network or database
    ├── storage/        # depends on domain
    └── api/            # depends on domain and storage
```

`domain` knows nobody. Its tests take milliseconds.

**Step 2. Protect a rule with visibility.**

```rust
/// Discount percentage, always between 0 and 100.
///
/// ```
/// use domain::Discount;
/// assert!(Discount::new(20).is_some());
/// assert!(Discount::new(120).is_none());
/// ```
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Discount(u8);

impl Discount {
    pub fn new(percent: u8) -> Option<Self> {
        (percent <= 100).then_some(Self(percent))
    }

    pub fn apply(self, cents: u64) -> u64 {
        cents - cents * u64::from(self.0) / 100
    }
}
```

The field is private: outside the module, the only way to have a `Discount` is `new`, so a 120% discount cannot exist. The example in the comment runs as a test.

**Step 3. Test the limit, not just the normal case.**

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn applies_the_limits() {
        for (percent, expected) in [(0, 999), (50, 500), (100, 0)] {
            let discount = Discount::new(percent).expect("valid percentage");
            assert_eq!(discount.apply(999), expected, "with {percent}%");
        }
    }
}
```

`#[cfg(test)]` keeps the module out of the final build.

**Step 4. Automate the front door.** Continuous integration runs, in this order, `fmt`, `clippy`, `test --workspace` and `audit`. If one fails, nothing is merged. Use `--locked` so that nobody builds with versions other than the ones in the lock file.

:::callout[Try it on your machine]{type="tip"}
Create a library with `cargo new --lib domain`, copy `Discount` and run `cargo test`: you will see one unit test and one documentation test. Change the example in the comment so that it fails and check that Cargo detects it.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| All the logic in `main.rs` | It cannot be tested without starting up | Move it to `lib.rs` |
| `pub` on everything | Any change breaks something | Private by default, `pub(crate)` if needed |
| Not committing `Cargo.lock` in an application | It builds today and not tomorrow | Include it in the repository |
| `unwrap()` in production code | Panics with odd input | `?` and typed errors |
| Silencing Clippy with a global `allow` | Useful warnings lost | `#[expect(…, reason = "…")]` on the spot |

## Professional judgment

Do not start with ten packages. A single package with clear modules works until compilation gets annoying or two teams work on it. Split by **dependency direction**, with the domain at the center, not by file type. Add a dependency when it really saves work, and first look at its maintenance and how many others it drags in with `cargo tree`. Pin the project's Rust version in `rust-toolchain.toml`.

## Checklist

- [ ] `main.rs` only configures and starts.
- [ ] Fields that protect a rule are private.
- [ ] There are unit tests, integration tests and examples that run.
- [ ] Continuous integration blocks if `clippy` or `audit` fail.
- [ ] `Cargo.lock` is in the repository and builds use `--locked`.

:::callout[Key idea]{type="key"}
A good Rust project makes mistakes hard: privacy protects the rules, tests live next to the code and Cargo rejects whatever does not comply.
:::
