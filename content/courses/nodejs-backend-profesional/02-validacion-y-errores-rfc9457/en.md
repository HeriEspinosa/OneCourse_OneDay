---
title: Boundary validation with Zod 4 and RFC 9457 errors
slug: boundary-validation-and-rfc9457-errors
objective: Validate external inputs at the API boundary with strict schemas and build RFC 9457 Problem Details responses.
minutes: 50
---

## Parse at the boundary: TypeScript vanishes at runtime

Even when you author a backend in TypeScript —including native *type-stripping* execution on Node.js 24 and 26— type annotations disappear at runtime. Every external input arriving over HTTP (`req.body`, `req.query`, `req.params`, headers, and webhooks) is `unknown` until a runtime parser checks it.

Following **parse, don't validate** means turning untrusted input into a typed, normalized object right at the API edge before it reaches use cases or the database. Strict schemas stop unexpected field injection (*mass assignment*, OWASP A05) and prevent malformed values from triggering unhandled failures deep inside the service (OWASP A10:2025).

## Zod 4 in production services

**Zod 4** rewrote its core validation engine (up to 14× faster on strings), added built-in `.toJSONSchema()` for OpenAPI generation without third-party bridges, shipped `@zod/mini` (~1.9 KB gzipped) for edge and client bundles, unified error configuration, and introduced `z.compile()` (4.5+) for hot paths.

At an HTTP boundary, choose deliberately among three unknown-key policies:

| Zod 4 policy | Behavior | When to use |
|---|---|---|
| `z.object(...)` (default) | Strips unknown keys silently | Flexible payloads or legacy clients |
| `z.strictObject(...)` | Rejects any undeclared key with an error | Strict public contracts and financial endpoints |
| `z.looseObject(...)` | Preserves unknown keys | Forwarding opaque metadata or signed webhooks |

Prefer `safeParse()` over `parse()` in controllers: invalid client input is an expected branch, not an exceptional server crash.

```ts
import { z } from 'zod';

const createOrderSchema = z.strictObject({
  customerEmail: z.email().trim().toLowerCase(),
  currency: z.enum(['USD', 'EUR', 'MXN']),
  amountCents: z.int().min(100).max(10_000_000),
});

const parsed = createOrderSchema.safeParse(rawBody);
```

## Standardized errors with RFC 9457

**RFC 9457** (*Problem Details for HTTP APIs*) obsoletes RFC 7807 and standardizes the `application/problem+json` media type so clients, SDKs, and API gateways handle failures consistently without ad-hoc schemas.

| Member | Role in RFC 9457 | Example |
|---|---|---|
| `type` | Stable URI identifying the problem class (`"about:blank"` default) | `https://api.example.com/problems/validation-error` |
| `title` | Short, fixed summary for that `type` | `Validation failed` |
| `status` | Numeric HTTP status code matching the response status | `422` |
| `detail` | Human-readable explanation for this specific occurrence | `2 validation issue(s) found` |
| `instance` | URI identifying the specific occurrence (path or request ref) | `/v1/orders` |
| Extensions | Domain-specific members allowed by the spec | `errors: [{ field, code }]` |

## Common antipatterns versus a production contract

- `✗` Returning `200 OK` with `{ ok: false, error: "bad input" }`: proxies, alerts, and HTTP clients remain blind to failures.
- `✗` Exposing `err.stack` or raw SQL errors in a `500` response: leaks table names, file paths, and dependency versions.
- `✓` Separating `400 Bad Request` (malformed JSON or wrong root type) from `422 Unprocessable Content` (valid JSON violating schema rules), always with `Content-Type: application/problem+json`.

:::callout[Never leak internal details in 5xx responses]{type="warning"}
On an unexpected `500` error, return a generic `detail` to the caller and record the full exception only in structured logs correlated via `requestId` or `traceparent`. Mishandling exceptional conditions is A10 in OWASP Top 10:2025.
:::
