---
title: Asynchrony with promises and async/await
slug: asynchrony-promises-async-await
objective: Predict the execution order of asynchronous code and handle fetch errors with async/await and try/catch.
minutes: 45
---

## Why asynchrony exists

Requesting data from an API, reading a file or waiting for a timer takes time. JavaScript has **a single thread**: if it sat there waiting, the page would freeze. That is why those operations are **asynchronous**: they start, JavaScript carries on with everything else and, when they finish, it runs whatever you left pending.

```js
console.log('1. request the data');
setTimeout(() => console.log('3. it arrived'), 0);
console.log('2. keep working');
```

Even though the timer is `0` ms, it prints **1, 2, 3**: pending work waits until the code currently running finishes. And pending work has priorities: continuations of already-settled promises (`.then`, whatever follows an `await`) run **before** timers.

## The promise: a value that will arrive

A **promise** (`Promise`) represents a future result. It is **pending** and ends up **fulfilled** (with a value) or **rejected** (with an error). `fetch` returns a promise of the HTTP response.

## `async` / `await`: code that reads top to bottom

Inside an `async` function, `await` pauses **that function** (not the page) until the promise settles:

```js
async function loadOrders() {
  const res = await fetch('/api/orders');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}
```

An `async` function **always returns a promise**: whoever calls it must also use `await` (or `.then`).

## Errors: `try` / `catch`

If a promise is rejected, `await` throws the error and you catch it like any other:

```js
try {
  const orders = await loadOrders();
  show(orders);
} catch (error) {
  showNotice('We could not load your orders. Try again in a few seconds.');
}
```

:::callout[fetch does not fail on a 404]{type="warning"}
`fetch` only rejects the promise when **there was no response** (no network, DNS, CORS). A `404` or a `500` arrive as a normal response: always check `res.ok` (true for status codes 200–299).
:::

## Several requests at once

Two `await`s in a row wait **one after the other**. If the requests do not depend on each other, start them together:

```js
const [customer, orders] = await Promise.all([
  fetch('/api/customer').then((r) => r.json()),
  fetch('/api/orders').then((r) => r.json()),
]);
```

`Promise.all` takes as long as the slowest one and **rejects as soon as one fails**. If you want every result even when some fail, use `Promise.allSettled`.

:::callout[Typical mistakes]{type="warning"}
- Forgetting `await`: you get a `Promise` instead of the data.
- Using `await` inside `forEach`: it does not wait. Use `for...of` or `Promise.all` with `map`.
- Not catching errors: a rejection without `catch` shows up as "Uncaught (in promise)".
:::

In the practice you will predict the execution order and choose the right way to handle requests and errors. Questions change on every attempt.
