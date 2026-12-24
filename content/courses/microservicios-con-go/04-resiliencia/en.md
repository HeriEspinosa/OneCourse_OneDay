---
title: 'Resilience: time limits, retries and circuit breakers'
slug: resilience
objective: Implement time limits, retries and a circuit breaker in Go so that a failing dependency does not drag the service down.
minutes: 50
---

## A real situation

The payments provider starts responding in 40 seconds. Your orders service calls it with `http.Get`, which has no time limit. In five minutes there are 9,000 goroutines waiting, memory runs out and the process dies. When it restarts, every client retries at once and it goes down again. The provider recovers after ten minutes; your service takes an hour. The fault was someone else's, but the outage was yours.

## The concept

Four defenses, best put in place in this order.

**1. Time limit: the first and the most important.** `http.DefaultClient` has none. Create your own client with a `Timeout` and also use a context per call. Decide the value from how long it normally takes: if 99% respond within 300 ms, one second is reasonable, and 30 is not.

**2. Retries: few, spaced out and only if safe.** They help with brief failures: a dropped connection, a `503`, a `429`. Rules:

- A small maximum: two or three attempts in total.
- An **exponential** wait with a **random** part, so that clients do not all come back at the same instant.
- Only **idempotent** operations. Repeating a charging `POST` can charge twice, unless you send an idempotency key.
- Never a `400` or a `404`: the response will be the same.

**3. Circuit breaker: stop insisting.** It counts consecutive failures. On reaching a threshold it **opens** and rejects calls instantly, without spending resources or punishing a provider that is trying to get back up. After a wait, it lets one probe call through (**half-open**): if it works, the circuit closes; if not, it waits again.

**4. A concurrency limit per dependency.** If only 50 goroutines can be calling the payments provider, the rest of the service keeps working. In Go, a channel with capacity is enough.

**And finally, a decent answer.** With the circuit open, decide what you offer: a cached figure, a disabled feature or a clear `503`.

## Worked example

**Step 1. A client with limits, shared by the whole process.**

```go
var client = &http.Client{Timeout: 2 * time.Second}

func getRate(ctx context.Context, url string) ([]byte, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, &StatusError{Code: resp.StatusCode}
	}
	return io.ReadAll(io.LimitReader(resp.Body, 1<<20))
}
```

A `500` is **not** an `err` in Go: you have to look at `StatusCode`. Closing the body lets the connection be reused.

**Step 2. Decide what is transient in a single place.**

```go
type StatusError struct{ Code int }

func (e *StatusError) Error() string { return "status " + strconv.Itoa(e.Code) }

func isTransient(err error) bool {
	if status, ok := errors.AsType[*StatusError](err); ok {
		return status.Code == http.StatusTooManyRequests || status.Code >= 500
	}
	return !errors.Is(err, context.Canceled)
}
```

**Step 3. Retry without ignoring the context.**

```go
func retry[T any](ctx context.Context, attempts int, fn func(context.Context) (T, error)) (T, error) {
	var zero T
	for attempt := 1; ; attempt++ {
		value, err := fn(ctx)
		if err == nil {
			return value, nil
		}
		if attempt >= attempts || !isTransient(err) {
			return zero, err
		}
		base := 100 * time.Millisecond << (attempt - 1)
		select {
		case <-time.After(base/2 + rand.N(base/2)):
		case <-ctx.Done():
			return zero, ctx.Err()
		}
	}
}
```

The `select` is what tells a polite wait from a `time.Sleep`: if the client leaves, the retry is abandoned. `rand.N` comes from `math/rand/v2`.

**Step 4. Calculate the worst case.** Three attempts of 2 seconds plus the waits add up to about 6.3 seconds. If your own client only waits 5, the retries are useless. Set a total limit with `context.WithTimeout` around `retry`.

**Step 5. Surround everything with the circuit breaker.** First ask whether the call may go out; then report the result. The one in the exercise receives the time as a parameter, which is why it can be tested without waiting.

:::callout[Try it on your machine]{type="tip"}
Create an `httptest.NewServer` that takes 5 seconds and call it with `http.Get` and with your client. In production, consider `sony/gobreaker` for the circuit breaker, and avoid several layers retrying at once: three layers with three attempts make 27 calls.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `http.Get` in production | Goroutines that keep growing | An `http.Client` with `Timeout` |
| Retrying without a random wait | Traffic spikes every few seconds | Exponential wait with randomness |
| Retrying a charge | Duplicate charges | An idempotency key |
| Not closing `resp.Body` | New connections on every call | `defer resp.Body.Close()` |
| Counting a `404` as a circuit failure | It opens with a healthy provider | Count only transient errors |

## Professional judgment

Always start with time limits: without them, nothing else kicks in. Add retries if you have evidence of brief failures. The circuit breaker is worth it when the dependency is slow to fail, receives a lot of traffic and you have something useful to offer instead. Log every state change of the circuit as an event, because it is often the first sign of someone else's outage. And rehearse the outage before it happens.

## Checklist

- [ ] Every external call has a time limit that suits its normal latency.
- [ ] I retry only transient failures of idempotent operations.
- [ ] Waits grow, include randomness and respect the context.
- [ ] The total worst case fits in my caller's time limit.
- [ ] I have decided what the service answers with the circuit open.

:::callout[Key idea]{type="key"}
Dependencies fail: limit how long you wait, retry little and with randomness, and stop calling when insisting makes things worse.
:::
