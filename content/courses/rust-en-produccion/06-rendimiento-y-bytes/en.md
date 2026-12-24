---
title: Measured performance and zero-copy reading
slug: performance-and-bytes
objective: Implement a binary data reader in Rust that borrows slices, measures first and never panics on corrupt input.
minutes: 50
---

## A real situation

The warehouse has 3,000 sensors sending binary frames. The current reader turns each message into a `Vec`, then into a `String` and then into another struct: at 50,000 messages per second, 40% of the CPU goes into allocating and copying memory. Worse still, when a frame arrives cut short, `bytes[4]` panics and the connection with every sensor is lost. Someone proposes `unsafe` to go faster. There are better options.

## The concept

**Measure in `--release` mode.** The development build can be dozens of times slower and says nothing useful. Three tools:

- `cargo bench` with `criterion`: compares two versions with statistics.
- A profiler, such as `samply` or `cargo flamegraph`: shows where the time goes.
- An allocation counter, such as `dhat`: shows how many times you ask for memory.

**What usually costs is allocating memory,** not computing. Common signs: `clone()` and `to_string()` inside a loop, intermediate `collect()` calls and `format!` used to compare. Alternatives: borrow with `&str` and `&[u8]`, reuse a `Vec` with `clear()` and ask for the capacity in one go with `Vec::with_capacity`.

**Read without copying.** A type with a lifetime can **point** inside the original buffer:

```rust
struct Frame<'a> {
    kind: u8,
    payload: &'a [u8],
}
```

`'a` promises that the frame does not outlive the buffer. The compiler checks it.

**Bounds are always checked.** `bytes[i]` panics if `i` is out of range. With external data, use methods that return an `Option`: `get(i)`, `split_at_checked(n)`, `split_first_chunk::<4>()`. Together with `?`, the code ends up shorter than with indexes.

**Byte order is declared.** A 16-bit integer on the network usually travels in big-endian: `u16::from_be_bytes([high, low])`. Using the wrong variant turns a 4 into a 1024.

**External text is not a `&str` until you check it.** `std::str::from_utf8` validates and borrows, without copying.

**`unsafe` does not turn checks off, it puts you in charge of them.** It allows, among other things, following pointers and calling C. If you get it wrong, the result is undefined behavior, not a panic. In application code it is rarely needed.

## Worked example

The format is simple: type (1 byte), length (2 bytes) and data.

**Step 1. Separate one frame without indexes.**

```rust
fn split_frame(bytes: &[u8]) -> Option<(Frame<'_>, &[u8])> {
    let (&[kind, high, low], rest) = bytes.split_first_chunk::<3>()?;
    let length = usize::from(u16::from_be_bytes([high, low]));
    let (payload, rest) = rest.split_at_checked(length)?;
    Some((Frame { kind, payload }, rest))
}
```

If bytes are missing at any point, it returns `None`. There is no way to leave the buffer, even if the length says 65,535.

**Step 2. Tell "incomplete" from "corrupt".** In TCP, a message can arrive in two reads. `None` means "wait for more data", not "error": keep what you have and try again after the next read. Set a maximum size, or a malicious client will be able to make you wait forever.

**Step 3. Offer an iterator.**

```rust
struct Frames<'a> {
    rest: &'a [u8],
}

impl<'a> Iterator for Frames<'a> {
    type Item = Frame<'a>;

    fn next(&mut self) -> Option<Frame<'a>> {
        let (frame, rest) = split_frame(self.rest)?;
        self.rest = rest;
        Some(frame)
    }
}

let loud = Frames { rest: &buffer }.filter(|f| f.kind == 2).count();
```

It walks the whole buffer without a single memory allocation. Whoever needs to keep a frame makes the copy, and only of that one.

**Step 4. Compare and decide.**

```rust
fn bench_frames(c: &mut Criterion) {
    let buffer = sample_buffer(10_000);
    c.bench_function("borrowed frames", |b| {
        b.iter(|| Frames { rest: black_box(&buffer) }.count())
    });
}
```

`black_box` prevents the optimizer from removing work whose result is not used.

**Step 5. Tune the profile last.** In `Cargo.toml`, `lto = "thin"` and `codegen-units = 1` inside `[profile.release]` usually give a moderate improvement in exchange for slower builds. It is the last thing to do, not the first.

:::callout[Try it on your machine]{type="tip"}
Write the version with copies and the borrowed one, and compare them with `criterion`. Then run `cargo fuzz` on `split_frame` for a minute: with direct indexes it will find a panic within seconds; with this version, it will not.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Measuring without `--release` | Absurd figures | `cargo bench` or `cargo run --release` |
| `bytes[i]` on external data | A panic with a short frame | `get`, `split_at_checked` |
| `to_vec()` or `to_string()` out of habit | Many allocations in the profile | Borrow, and copy only when storing |
| Trusting the received length | Gigabytes allocated | A maximum before allocating |
| `unsafe` to save one check | Failures that cannot be reproduced | Iterators and `chunks_exact`, which already avoid it |

## Professional judgment

Optimize what the profile points at and stop when it is enough. A type with a lifetime is faster, but also harder to store and to move between tasks: use it on the hot path and convert to owned types at the edge. For complex formats, `nom` or `winnow` avoid hand-made mistakes. If you need `unsafe`, isolate it in a small function, document with `// SAFETY:` why it is correct and run Miri on it. And keep the measurements next to the change.

## Checklist

- [ ] I have measured before and after, in `--release` mode.
- [ ] The hot path does not allocate memory per message.
- [ ] No external input is read with direct indexes.
- [ ] Received lengths have a maximum.
- [ ] There is no `unsafe` without a measured and documented reason.

:::callout[Key idea]{type="key"}
First measure, then stop copying. Borrowing slices and using methods that return `Option` gives you a fast reader that no input can bring down.
:::
