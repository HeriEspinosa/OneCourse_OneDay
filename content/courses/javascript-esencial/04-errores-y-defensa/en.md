---
title: Defensive error handling and input validation
slug: error-handling
objective: Validate untrusted inputs and handle runtime exceptions with try/catch returning safe fallback results.
minutes: 50
---

## Real-world situation

You operate the webhook ingestion service for an e-commerce platform receiving events from three payment providers. Late on a Friday afternoon, one provider ships a regression and starts sending truncated non-JSON bodies alongside payloads where `amount` arrives as a string (`"19.99"`) or a negative number (`-5`).

Your consumer called `JSON.parse(body)` outside any `try/catch` block and blindly trusted `data.amount` to be a positive number. A single malformed payload threw an uncaught `SyntaxError`, crashing the worker process and stalling the order queue for forty minutes. The professional standard is to treat every external boundary as **untrusted** by pairing scoped exception handling with explicit contract validation.

## The concept

In JavaScript, an uncaught **exception** (`Error`, `SyntaxError`, `TypeError`, `RangeError`) aborts execution immediately and unwinds the call stack until a `try / catch` block intercepts it—or crashes the runtime if nothing catches it.

Defensive error handling in production code rests on four core practices:

1. **Scope `try / catch / finally` tightly:** operations like `JSON.parse`, `new URL(...)`, or I/O calls can throw at runtime. Wrap only the throwing operation inside `try`, handle recovery in `catch (error)`, and reserve `finally` for cleanup (clearing a loading flag or releasing a handle).
2. **Separate syntax errors from contract errors:** a failing `JSON.parse` indicates broken syntax (`INVALID_JSON`), whereas a successful `JSON.parse('null')` or `JSON.parse('{"id":""}')` still violates your domain rules (`INVALID_PAYLOAD`).
3. **Validate types, nullability, and domain bounds at the boundary:** explicitly verify `typeof data === 'object' && data !== null && !Array.isArray(data)`, confirm required strings exist and are non-blank (`typeof data.id === 'string' && data.id.trim().length > 0`), and verify numbers are finite and within bounds (`typeof data.amount === 'number' && Number.isFinite(data.amount) && data.amount > 0`).
4. **Return structured results or throw contextual `Error` objects:** for parsers and boundary validators, returning `{ ok: true, ... }` or `{ ok: false, error: 'CODE' }` makes failure handling explicit so callers cannot accidentally forget a `try/catch`. Whenever you do throw, always construct an `Error` instance (`throw new Error('...', { cause: err })`)—never throw a bare string.

## Worked example

Here is a defensive parser for raw JSON order payloads arriving from an external webhook:

```js
/**
 * Parses and validates a raw JSON order payload without ever throwing.
 * Returns { ok: true, id, amount } or { ok: false, error }.
 */
function parseOrderPayload(rawJson) {
  if (typeof rawJson !== 'string') {
    return { ok: false, error: 'INVALID_JSON' };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'INVALID_JSON' };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ok: false, error: 'INVALID_PAYLOAD' };
  }

  const { id, amount } = parsed;
  const validId = typeof id === 'string' && id.trim().length > 0;
  const validAmount =
    typeof amount === 'number' && Number.isFinite(amount) && amount > 0;

  if (!validId || !validAmount) {
    return { ok: false, error: 'INVALID_PAYLOAD' };
  }

  return { ok: true, id: id.trim(), amount };
}

parseOrderPayload('{"id":"ORD-1","amount":45.5}');
// { ok: true, id: 'ORD-1', amount: 45.5 }

parseOrderPayload('{bad json');
// { ok: false, error: 'INVALID_JSON' }

parseOrderPayload('{"id":"   ","amount":20}');
// { ok: false, error: 'INVALID_PAYLOAD' }

parseOrderPayload('null');
// { ok: false, error: 'INVALID_PAYLOAD' }
```

Notice why every guard matters: in JavaScript, `typeof null === 'object'` and `typeof [] === 'object'`, so skipping `parsed === null` or `Array.isArray(parsed)` would crash on destructuring when `'null'` arrives. Likewise, `Number.isFinite(amount)` filters out `NaN` and `Infinity`, both of which pass `typeof amount === 'number'`. Returning trimmed strings (`id.trim()`) also prevents subtle downstream lookup bugs where `" ORD-1 "` fails to match `"ORD-1"` in your database.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Writing an empty `catch (e) {}` block that swallows failures | Bugs vanish silently while application state drifts out of sync | Log the error, return a structured `{ ok: false, error }` result, or rethrow with context |
| Checking only `typeof x === 'object'` | Receiving `JSON.parse('null')` throws a `TypeError` on the very next line | Always check `typeof x === 'object' && x !== null && !Array.isArray(x)` |
| Wrapping 80 lines in one massive `try/catch` | An unrelated `TypeError` in your own logic gets misreported as invalid JSON | Scope `try` strictly around the operation expected to throw |
| Throwing raw strings (`throw 'failed'`) instead of `new Error('failed')` | Stack traces and error class metadata vanish in monitoring tools | Always throw `Error` instances (using `{ cause }` when wrapping lower-level exceptions) |
| Relying on `typeof n === 'number'` without `Number.isFinite(n)` | `NaN` or `Infinity` passes validation and corrupts downstream totals | Always guard numeric inputs with `typeof n === 'number' && Number.isFinite(n)` |

## Professional judgment

Validate untrusted data **once at system boundaries**—HTTP handlers, webhooks, form submissions, `localStorage`, and environment variables. Once a payload crosses that boundary validated and normalized, internal business functions stay crisp and do not need redundant `if (!x)` clutter everywhere.

Prefer **structured result objects (`{ ok, data / error }`)** for expected input or business failures (malformed JSON, expired coupon, insufficient balance), and reserve **`throw new Error(...)`** for truly exceptional failures or violated invariants (unreachable database, missing startup secrets). When wrapping caught errors in Node.js or browsers, attach `{ cause: originalError }` (ES2022+) so production logs preserve the full failure chain.

## Checklist

- [ ] `JSON.parse` and other throwing calls are isolated in a narrow `try/catch` with no silent error swallowing.
- [ ] Parsed values are checked against `null` and `Array.isArray` before accessing object fields.
- [ ] Required strings check `.trim().length > 0` and numeric fields check `Number.isFinite(...)` plus domain bounds.
- [ ] Syntax failures (`INVALID_JSON`) are clearly separated from schema/domain failures (`INVALID_PAYLOAD`).
- [ ] Unexpected failures propagate genuine `Error` instances (with `{ cause }` when rewrapped), never raw strings.

:::callout[Key takeaway]{type="key"}
Never trust data crossing your application boundary: isolate parsing with a tight `try/catch`, validate structure and types explicitly, and return safe failure results without crashing the runtime.
:::
