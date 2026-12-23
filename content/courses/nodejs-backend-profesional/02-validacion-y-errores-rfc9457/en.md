---
title: Boundary validation with Zod 4 and RFC 9457 errors
slug: boundary-validation-and-rfc9457-errors
objective: Validate external inputs at the API boundary with strict schemas and build RFC 9457 Problem Details responses.
minutes: 50
---

## The real-world situation

Tomás maintains the orders API of an online store that sells in Mexico, the United States and Spain. A security audit finds two serious problems in the same week. First, the `POST /v1/orders` endpoint copies `req.body` straight into the database model, so a malicious client who added `"discount": 99` to the JSON got a discount no business rule had authorized. Second, errors follow no format at all. Some routes return `200` with `{ ok: false }`, others `500` with the full PostgreSQL trace, and others plain text.

The mobile team complains that it cannot show clear messages to users because every error has a different shape, and the security team demands that no response reveal table names. Tomás needs a strict input boundary and a single error contract that clients, gateways and monitoring dashboards understand without proprietary documentation.

## The concept

Even if you write the backend in TypeScript, and even if you run it directly with native *type stripping*, stable since Node.js 25.2 and available in Node.js 26 LTS, types disappear at runtime. Everything that enters through HTTP (`req.body`, `req.query`, `req.params`, headers, webhooks and queue messages) is `unknown` until a validator checks it. The **parse, don't validate** principle means turning that untrusted input into a typed, normalized object right at the entry layer, before it touches use cases or the database.

**Zod 4** is today's reference validator in the TypeScript ecosystem. It rewrote its core with notable performance gains, unified the error format, added native JSON Schema export through `z.toJSONSchema()` for OpenAPI documentation, and offers `zod/mini` for clients and *edge* functions where every kilobyte counts. Version 4.5 (August 2026) added schema compilation for hot paths, and 4.6 added property validation on class instances and `z.iban()`.

For undeclared keys, Zod 4 offers three policies you must choose explicitly:

| Policy | Behavior | When to use it |
|---|---|---|
| `z.object(...)` (default) | Removes unknown keys (*strip*) | Flexible payloads or older clients |
| `z.strictObject(...)` | Rejects any extra key with an error | Public contracts, payments and permissions |
| `z.looseObject(...)` | Keeps unknown keys | Forwarding opaque metadata or signed webhooks |

In controllers, prefer `safeParse()` over `parse()`: invalid client input is an expected flow, not a server exception.

The second half of the contract is the error. **RFC 9457** (*Problem Details for HTTP APIs*) replaces RFC 7807 and defines the `application/problem+json` type with these members:

| Member | Role | Example |
|---|---|---|
| `type` | Stable URI for the error category (`about:blank` by default) | `https://api.example.com/problems/validation-error` |
| `title` | Short summary that never changes for that `type` | `Validation failed` |
| `status` | HTTP code, identical to the response code | `422` |
| `detail` | Explanation of this specific occurrence | `2 validation issue(s) found` |
| `instance` | URI of the occurrence (path or identifier) | `/v1/orders` |
| Extensions | Domain-specific fields | `errors: [{ field, code }]` |

The choice of status code is part of the contract: `400 Bad Request` for malformed JSON or a wrong root type, and `422 Unprocessable Content` for valid JSON that breaks schema rules.

## Worked example

Tomás defines the order schema with a strict policy and built-in normalization:

```ts
import { z } from 'zod';

const createOrderSchema = z.strictObject({
  customerEmail: z.email().trim().toLowerCase(),
  currency: z.enum(['USD', 'EUR', 'MXN']),
  amountCents: z.int().min(100).max(10_000_000),
});

const parsed = createOrderSchema.safeParse(req.body);
if (!parsed.success) {
  return problem(res, 422, 'validation-error', parsed.error.issues);
}
await orders.create(parsed.data);
```

Now the attacker's payload, `{ customerEmail: "ana@shop.mx", currency: "MXN", amountCents: 50, discount: 99 }`, never reaches the use case. The response is a `422` with `Content-Type: application/problem+json`, `detail: "2 validation issue(s) found"` and two entries in `errors`: `amountCents` with code `invalid_amount` (50 is below the minimum of 100) and `discount` with code `unrecognized_key`.

For unexpected errors, Tomás adds a global handler that always answers `500` with `type: "about:blank"`, `title: "Internal Server Error"` and a generic `detail`, while logging the full exception in structured logs with the request's `traceparent`. The mobile team maps each `type` to a localized message in Spanish and English, and monitoring dashboards group errors by `type` instead of free text. Within two weeks, support tickets about "unknown error" drop by 60%.

## Common mistakes and anti-patterns

| Anti-pattern | Risk | Professional alternative |
|---|---|---|
| Copying `req.body` into the database model | Mass assignment (API3:2023 in OWASP API Security) | Strict schema and explicit field mapping |
| Trusting TypeScript types for external data | Types do not exist at runtime | Validate with Zod at the boundary |
| Answering `200` with `{ ok: false }` | Proxies, monitoring and SDKs miss the failure | Correct HTTP code + `application/problem+json` |
| Returning `err.stack` or SQL errors in a `500` | Reveals tables, paths and versions (OWASP A10:2025) | Generic `detail`, trace only in logs |
| Using `parse()` and letting the exception bubble up | Client errors end up as `500` | `safeParse()` and a controlled `422` |
| Changing the `title` text on every occurrence | Breaks grouping and translation in clients | Fixed `title` per `type`; variable data goes in `detail` |

## Professional judgment

The input boundary is the one place where validation is mandatory; inside the domain you work with objects that are already trustworthy. This simplifies the inner layers and concentrates security in a single auditable point. Choose the key policy by risk: `strictObject` for anything touching money, permissions or identities; `object` when you must tolerate older clients; `looseObject` only to forward data you do not interpret.

Treat RFC 9457 `type` values as part of your public API: document them, version them and never change them without notice, because clients build logic on top of them. Generate OpenAPI documentation from the same Zod schemas so the contract and the validation never drift apart.

Finally, always separate what the client sees from what the team sees. The client gets enough information to fix the request; the team gets the full trace, correlated with `requestId` or `traceparent`. That separation is the difference between a useful error and an information leak.

## Checklist

- [ ] Every external input goes through a runtime schema before the domain.
- [ ] I use `strictObject` for payment, permission and identity contracts.
- [ ] I distinguish `400` from `422` and answer with `application/problem+json`.
- [ ] `5xx` errors never expose traces or internal details.
- [ ] Every error `type` is documented and has a stable `title`.

:::callout[Key idea]{type="key"}
Parse at the boundary and answer in a standard format: a strict schema turns untrusted data into reliable objects, and RFC 9457 turns every failure into a contract that clients and monitoring understand without revealing anything internal.
:::
