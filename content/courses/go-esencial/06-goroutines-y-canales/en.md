---
title: Goroutines, channels and worker pools
slug: goroutines-and-channels
objective: Implement a worker pool with goroutines, channels and sync.WaitGroup that processes tasks in parallel and keeps input order.
minutes: 50
---

## A real situation

Every night the catalog service generates thumbnails for 200,000 images, one after another: it takes 5 hours and sometimes does not finish before the store opens. A first attempt started one goroutine per image. The machine ran out of memory, the storage provider started returning 429 errors and the final report came out in the wrong order. You need **controlled concurrency**: a fixed number of workers, results in the original order and a clean way to wait until everything is done.

## The concept

**A goroutine is a function that runs concurrently.** You start one with `go f()` and it is very cheap: it begins with a few KB of stack and the runtime spreads thousands of them across OS threads. But "cheap" does not mean "free". Every goroutine doing real work consumes memory, connections or API quota.

**A channel connects goroutines** and synchronizes them:

```go
jobs := make(chan Job)            // unbuffered: a send waits for a receiver
results := make(chan Result, 100) // buffered: a send only waits when it is full
```

Three rules about channels:

1. **Close the channel from the sending side**, once no more values will come. Sending on a closed channel panics.
2. `for v := range ch` receives until the channel is closed. It is the natural way for a worker to consume tasks.
3. If every goroutine ends up blocked waiting, the runtime aborts with `fatal error: all goroutines are asleep - deadlock!`.

**`sync.WaitGroup` waits for a group of goroutines.** The classic pattern is `wg.Add(1)`, `go func() { defer wg.Done(); … }()` and finally `wg.Wait()`. Since Go 1.25 there is `wg.Go(func() { … })`, which does the `Add` and the `Done` for you.

**Data races.** If two goroutines access the same variable and at least one writes without synchronization, there is a **data race** and the result is unpredictable. You avoid it in three ways:

- **communicating over channels** (a single goroutine owns the data);
- **protecting with a `sync.Mutex`**;
- **having each goroutine write to different positions** of a slice allocated up front.

The Go motto: "do not communicate by sharing memory; share memory by communicating".

**`select` and cancellation.** `select` waits on several channels at once. Combined with `context.Context`, it lets you give up on a task when a deadline passes or the user cancels the request:

```go
select {
case res := <-results:
	use(res)
case <-ctx.Done():
	return ctx.Err() // context.DeadlineExceeded or context.Canceled
}
```

## Worked example

**Step 1. The worker pool.** A fixed number of goroutines read tasks from a channel:

```go
type task struct {
	index int
	path  string
}

func thumbnails(paths []string, workers int) []string {
	out := make([]string, len(paths)) // one position per task: no races
	tasks := make(chan task)

	var wg sync.WaitGroup
	for range workers {
		wg.Go(func() {
			for t := range tasks {
				out[t.index] = resize(t.path)
			}
		})
	}
	for i, p := range paths {
		tasks <- task{index: i, path: p}
	}
	close(tasks) // the producer closes: workers leave their range loop
	wg.Wait()
	return out
}
```

**Step 2. Why order is kept.** Each task carries its `index` and each worker writes to `out[index]`. Tasks finish in any order, but every result lands in its place. Since each position is written by a single goroutine, there is no data race. If each worker did `out = append(out, …)`, the order would depend on which task finished first, and there would also be a race on `out`.

**Step 3. Pool size.** For CPU work, start with `runtime.NumCPU()` workers. For network work, the external service sets the limit: size the pool to its quota and, if needed, add a rate limiter such as `golang.org/x/time/rate`.

**Step 4. Deadline and cancellation.** In production a `ctx` is passed to every `resize`. If the nightly window runs out, `ctx.Done()` stops the workers cleanly instead of killing the process.

:::callout[Try it on your machine]{type="tip"}
Run your tests with `go test -race ./...`: the race detector instruments the binary and reports every unsynchronized concurrent access. Try the version that calls `append` from the workers and you will see the `WARNING: DATA RACE` report. Do it on your own computer, because the detector multiplies memory and CPU usage.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| One goroutine per item, with no limit | Memory spikes, 429 errors from the provider | A pool with a fixed number of workers |
| `append` to a shared slice from goroutines | `go test -race`, results out of order or lost | Write by index, a mutex or a results channel |
| Closing the channel from the receiver | `panic: send on closed channel` | The sender closes, and only when it is done |
| Forgetting `wg.Wait()` | Incomplete or empty results | Wait before reading the results |
| Goroutines that never end | Memory and goroutine counts growing in `pprof` | A `context` with a deadline, and exit on `ctx.Done()` |

## Professional judgment

Add concurrency when there are **independent waits** (network, disk) or divisible CPU work, and always with a **limit**. Measure before and after: with very short tasks, coordination can cost more than you gain. For every goroutine you start, you must be able to answer two questions: **who stops it** and **who waits for it to finish**. To coordinate tasks that can fail, the `golang.org/x/sync/errgroup` package combines a `WaitGroup` with cancellation on the first error.

## Checklist

- [ ] The number of goroutines is bounded by a pool.
- [ ] Every channel is closed by its sender.
- [ ] No data is written from several goroutines without synchronization.
- [ ] I wait for every goroutine before using its results.
- [ ] Long tasks receive a `context` and honor cancellation.

:::callout[Key idea]{type="key"}
Controlled concurrency: a fixed number of workers reading from a channel, results written by index to keep the order, and a WaitGroup to know when everything is done.
:::
