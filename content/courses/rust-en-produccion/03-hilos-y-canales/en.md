---
title: Threads, channels and shared data
slug: threads-and-channels
objective: Implement work shared across threads in Rust with thread::scope, channels and local maps, without races or needless locks.
minutes: 50
---

## A real situation

The nightly log summary processes 200 million lines in a single thread and already takes five hours. The machine has 16 cores and 15 are idle. A teammate parallelized it with a global counter protected by a `Mutex`, and it went up to seven hours. The program was correct, without a single data race, because Rust would not have let it compile. But correct does not mean fast.

## The concept

**The compiler reviews concurrency.** Two traits make it possible:

- `Send`: the value can be **moved** to another thread.
- `Sync`: the value can be **shared** by reference between threads.

They are derived automatically. `Rc` is not `Send`, because its counter is not atomic, and `RefCell` is not `Sync`. Using them across threads produces a compile error, not a failure once a month.

**`thread::spawn` and `thread::scope`.** A thread started with `spawn` can outlive the function that created it, so it only accepts owned data (`move`) or data shared with `Arc`. With `scope`, all the threads finish before leaving the block and can therefore **borrow** local data without copying or wrapping it.

**Three ways to share work, from simplest to most complex:**

1. **Split and merge.** Each thread receives a chunk, computes its partial result and they are combined at the end. Nothing is shared, and it is almost always the fastest option.
2. **Channels.** `mpsc::channel` carries messages from several producers to one consumer. Sending a value transfers its ownership. `sync_channel(n)` limits the queue: if the consumer is slow, the producer waits instead of filling up memory.
3. **Shared state.** `Arc<Mutex<T>>` or `RwLock`. Sometimes necessary, but every lock is a point where threads queue up.

**The `Mutex` contains the data.** To reach it you must call `lock()`, so you cannot forget. The lock is released when the guard leaves its scope. If a thread panics while holding the lock, the `Mutex` becomes **poisoned**, and the following `lock()` calls return an error.

**Atomics** (`AtomicU64`) are enough for a counter or a flag.

## Worked example

**Step 1. First write the sequential version for one chunk.**

```rust
fn total_ms(samples: &[u64]) -> u64 {
    samples.iter().sum()
}
```

**Step 2. Share the work with `scope`.**

```rust
use std::thread;

fn parallel_total(samples: &[u64], workers: usize) -> u64 {
    let chunk_size = samples.len().div_ceil(workers.max(1)).max(1);
    thread::scope(|scope| {
        let handles: Vec<_> = samples
            .chunks(chunk_size)
            .map(|chunk| scope.spawn(move || total_ms(chunk)))
            .collect();
        handles.into_iter().map(|h| h.join().expect("a thread panicked")).sum()
    })
}
```

Three important details. `div_ceil` rounds up, so the remainder is not lost. `.max(1)` avoids `chunks(0)`, which panics. And the `collect` starts **all** the threads before waiting for the first one: without it, lazy iterators would start one, wait for it and start the next, that is, serial work.

**Step 3. Use a channel when data arrives little by little.**

```rust
use std::sync::mpsc;

fn longest_line(lines: impl Iterator<Item = String> + Send) -> usize {
    let (sender, receiver) = mpsc::sync_channel::<String>(1000);
    thread::scope(|scope| {
        scope.spawn(move || {
            for line in lines {
                if sender.send(line).is_err() {
                    break; // the receiver no longer exists
                }
            }
        }); // `sender` is dropped here and the receiver knows there is no more
        receiver.iter().map(|line| line.len()).max().unwrap_or(0)
    })
}
```

The receiver's loop ends when **all** the senders are dropped. Forgetting a live one is the typical cause of a program that never finishes.

**Step 4. Measure.** The useful number of threads for computation is `thread::available_parallelism()`. More threads than cores add context switches, not speed. And with little data, starting threads costs more than the work.

:::callout[Try it on your machine]{type="tip"}
Compare three versions with `cargo run --release` over ten million numbers: sequential, a `Mutex` per element, and split and merge. Then try `rayon`: `samples.par_iter().sum::<u64>()` shares the work in one line.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| A `Mutex` taken per element | More threads, slower | Accumulate locally and merge at the end |
| Waiting for each thread as it starts | No time improvement | `collect` the handles before `join` |
| A sender that stays alive | The receiver never finishes | Move or drop every sender |
| Two locks in different orders | The program stands still | A fixed order or a single lock |
| An unbounded channel | Memory grows if the consumer is slow | `sync_channel(n)` |

## Professional judgment

Use threads for **computation** and async for many network waits. For in-memory data, `rayon` solves most cases with less code than hand-made threads. Keep shared state for what is truly shared, and hold the lock for as short a time as possible, with no slow operations inside. Before parallelizing, measure and optimize the sequential version: sometimes it is enough to stop allocating memory on every iteration.

## Checklist

- [ ] I have measured the sequential version in `--release` mode.
- [ ] Each thread works with its own accumulator.
- [ ] The split covers every element, including the remainder.
- [ ] Channels have a limit and every sender is dropped.
- [ ] No lock is held during a slow operation.

:::callout[Key idea]{type="key"}
Rust prevents races, not queues: split the data, accumulate in each thread and merge at the end. Share state only when there is no other way.
:::
