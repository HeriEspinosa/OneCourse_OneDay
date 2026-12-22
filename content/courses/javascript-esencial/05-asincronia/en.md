---
title: Asynchrony with fetch, async/await, and Promise.all
slug: asynchrony
objective: Execute HTTP requests with fetch, async/await, and Promise.all while handling errors and timeouts.
minutes: 55
---

## Real-world situation

When a customer opens the main screen of a financial web app, the UI needs three independent endpoints: account profile (250 ms), recent invoices (350 ms), and active alerts (200 ms). The current code awaits all three sequentially—burning 800 ms for no reason—forgets to check `res.ok` when the API returns `404` or `500`, and sets no timeout at all: if the alerts microservice hangs, the loading spinner spins forever until the user closes the tab.

Understanding how JavaScript schedules asynchronous work, runs promises concurrently, and aborts hung requests with `AbortSignal.timeout` separates a sluggish prototype from a resilient production application.

## The concept

JavaScript executes on a **single main thread** orchestrated by the **Event Loop**. To keep the UI responsive during network or disk I/O, slow operations immediately return a **`Promise`** that transitions from *pending* to either *fulfilled* (value) or *rejected* (error).

The Event Loop drains queues in a strict priority order:

1. **Synchronous code** currently on the call stack.
2. **Microtask queue:** promise continuations (`.then`, code resuming after `await`). The engine drains **every** microtask before moving on.
3. **Macrotask queue:** timers (`setTimeout`) and UI events. That is why a resolved promise always runs before `setTimeout(..., 0)`.

Four production rules govern `async/await` and `fetch`:

- **Every `async` function always returns a `Promise`:** even `return 42` arrives wrapped in a fulfilled promise that callers must await.
- **`fetch` only rejects on network failures or aborts:** an HTTP `404` or `500` is still a valid server response, so `fetch` **resolves**. Checking `if (!res.ok)` (status 200–299) before calling `await res.json()` is mandatory.
- **True concurrency via `Promise.all` and `Promise.allSettled`:** writing `await a(); await b();` serializes independent calls (`a + b` ms). Calling `await Promise.all([a(), b()])` launches both immediately so total latency approaches `max(a, b)`. When partial failures should not blank out the whole screen, use `Promise.allSettled`.
- **Bounded waiting with `AbortSignal.timeout(ms)`:** automatically aborts a hung request after `ms` milliseconds, preventing zombie connections and endless spinners.

## Worked example

Here is how you fetch profile and invoice data concurrently with HTTP status validation, a 5-second timeout, and clean fallback messaging:

```js
async function fetchJson(url, timeoutMs = 5000) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} requesting ${url}`);
  }

  return res.json();
}

async function loadDashboard(accountId) {
  try {
    // Both requests fire concurrently: latency ≈ max(t1, t2)
    const [profile, invoices] = await Promise.all([
      fetchJson(`/api/accounts/${accountId}`),
      fetchJson(`/api/accounts/${accountId}/invoices`),
    ]);

    return { ok: true, profile, invoices };
  } catch (error) {
    return {
      ok: false,
      message: error.name === 'TimeoutError'
        ? 'The server took too long to respond.'
        : 'Unable to load the dashboard right now.',
    };
  }
}
```

Notice three production safeguards at work:

1. `fetchJson` checks `!res.ok` before calling `res.json()`, preventing confusing JSON parse errors when an upstream proxy returns an HTML 502 page.
2. `AbortSignal.timeout(timeoutMs)` (standard in modern browsers and Node.js 18+) cancels hung sockets cleanly and throws a `TimeoutError`.
3. `Promise.all` runs both calls simultaneously; if a third non-critical widget (like recommendations) were added, `Promise.allSettled` would let the core dashboard render even if that secondary call failed.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Skipping `if (!res.ok)` after `fetch` | A 404 or 500 enters the success path and blows up in `res.json()` with `SyntaxError` | Always check `if (!res.ok) throw new Error(res.status)` before reading the body |
| Chaining sequential `await` calls on independent endpoints (waterfall) | Browser Network tab shows request 2 waiting for request 1 to complete | Launch independent calls together with `Promise.all` or `Promise.allSettled` |
| Writing `array.forEach(async (id) => { await save(id); })` | Code after `forEach` runs before saves finish and rejections go unhandled | Use `for...of` with `await` (sequential) or `await Promise.all(ids.map(save))` (parallel) |
| Forgetting `await` on an `async` function call | Variables hold `Promise { <pending> }` and surrounding `try/catch` misses rejections | Always `await` the call or return the promise directly to the caller |
| Calling `fetch` with no timeout or `AbortController` | A stalled downstream API leaves users staring at an infinite spinner | Pass `signal: AbortSignal.timeout(ms)` in the `fetch` options |

## Professional judgment

Choose the promise combinator that matches your product's failure policy:

- **`Promise.all`:** fail-fast all-or-nothing (if any required endpoint fails, abort and surface an error).
- **`Promise.allSettled`:** graceful degradation (render the three dashboard panels that succeeded while flagging only the one that failed).
- **`Promise.race`:** first-to-settle wins (useful for racing mirrors or custom cancellation signals).

If you ever need to query 500 IDs, **never** fire `Promise.all(ids.map(fetchItem))` unbounded—you will exhaust browser sockets or trigger `429 Too Many Requests` rate limits. Batch calls with bounded concurrency (5–10 in flight) or request a bulk endpoint from the backend.

## Checklist

- [ ] Every `fetch` call verifies `res.ok` before parsing the response body with `res.json()`.
- [ ] Independent HTTP requests run concurrently via `Promise.all` or `Promise.allSettled` instead of sequential waterfalls.
- [ ] `forEach(async ...)` is never used; loops use `for...of` (serial) or `Promise.all(items.map(...))` (parallel).
- [ ] External network requests enforce a deadline via `AbortSignal.timeout` and handle errors in `try/catch`.
- [ ] You can trace Event Loop execution order: synchronous code → microtasks (promises) → macrotasks (`setTimeout`).

:::callout[Key takeaway]{type="key"}
`fetch` does not reject on HTTP `4xx/5xx`, `forEach` does not await promises, and back-to-back `await` calls add up latency—always check `res.ok`, parallelize with `Promise.all`, and enforce `AbortSignal.timeout`.
:::
