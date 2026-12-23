---
title: Designing an API that breaks nobody
slug: designing-an-api
objective: Choose REST API designs for resources, errors, pagination and versions that do not break existing clients.
minutes: 50
---

## The real-world situation

Tomorrow three partners start integrating a store's orders API. The draft mixes verbs into URLs, answers errors with `200`, returns every order without pagination, and says nothing about how it will evolve. Whatever gets approved today will be hard to change: every partner will write code against this design. It is up to you to review it as a contract, because that is what it is.

## The concept

**An API is a contract.** When another application integrates your API, every URL, field, and status code becomes a **promise**. Breaking it forces everyone to change their code, sometimes without warning. Designing well from the start is far cheaper than fixing it later.

**Resources with predictable names:**

- Plural nouns for collections: `/orders`, `/customers/7/orders`.
- The method expresses the action; the URL, the resource.
- Filters and sorting in the query: `GET /orders?status=paid&sort=-created_at`.
- A consistent field format (`created_at` everywhere) and dates in **ISO 8601** with a time zone: `2026-11-18T10:30:00Z`.
- Amounts with their currency, for example `{ "value": "19.90", "currency": "EUR" }`, never a bare number nobody knows how to interpret.

**Errors people can understand.** **RFC 9457** (Problem Details for HTTP APIs, 2023) defines a standard format with the `application/problem+json` content type:

```json
{
  "type": "https://api.store.com/errors/out-of-stock",
  "title": "Product out of stock",
  "status": 409,
  "detail": "Only 2 units of product 31 are left.",
  "instance": "/orders/8812"
}
```

You can add your own fields, such as the list of per-field errors in a validation. Never return stack traces or internal database messages.

**Pagination.** Returning a whole collection without a limit takes down the server the day it grows:

- **Offset** (`?limit=50&offset=100`): simple and lets you jump to a page, but it gets slow with large offsets and can repeat or skip rows if data is inserted between pages.
- **Cursor** (`?limit=50&after=eyJpZCI6ODgxMn0`): the server returns an opaque cursor to the next page. It is stable and efficient with millions of rows, and it is what most large public APIs use.

Either way, set a default limit and a maximum.

**Retries and limits.** A professional design accepts `Idempotency-Key` on creations and documents per-client rate limits, with `429` and `Retry-After` when they are exceeded.

**Evolving without breaking.** **Adding** an optional field or a new endpoint is compatible. **Removing or renaming** a field, changing its type, or making something optional required **breaks** clients. To retire something, mark it as deprecated, send the `Deprecation` (RFC 9745) and `Sunset` (RFC 8594) headers with the removal date, notify clients, and remove it in a **major version**, for example `/v2/…`, keeping the previous one for an announced period.

**Be conservative in what you send.** Clients should ignore fields they do not know, and servers should not depend on clients sending new fields. That way both can evolve independently.

## Worked example

**Step 1. Resources.** `POST /createOrder` and friends become `POST /orders`, `GET /orders`, and `GET /orders/{id}`.

**Step 2. Errors.** Every error response uses problem+json with the right status code; validations return `422` with the list of invalid fields.

**Step 3. Pagination.** `GET /orders` uses a cursor, with 50 items by default and 200 at most.

**Step 4. Robustness.** `POST /orders` accepts an `Idempotency-Key`, and each partner has a documented limit of 100 requests per second.

**Step 5. Evolution.** When the business asks for an `amount` field with currency, it is added next to `total`, which is marked as deprecated with a removal date. No partner breaks.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Verbs in URLs | `/getOrders`, `/createOrder` | Resources and HTTP methods |
| Inconsistent formats | `createdAt`, `date`, and `created_at` mixed | One convention for the whole API |
| Errors with `200` | Clients that do not detect failures | The right code and problem+json |
| Unlimited collections | Responses that get slower and slower | Pagination with a maximum limit |
| Renaming fields on the fly | Partners broken in production | Add, deprecate, and remove |
| Dates without a time zone | Orders with the wrong times | ISO 8601 with a zone |

## Professional judgment

- **Design for the client.** An API is judged by how easy it is to integrate.
- **Public is forever.** Every published field will have someone who depends on it.
- **Evolve by adding.** Major versions are the last resort, not the usual tool.
- **Write the contract before the code.** A reviewed OpenAPI document prevents most of these mistakes.

## Checklist

- [ ] URLs are resources with predictable names.
- [ ] Fields and dates follow a single convention.
- [ ] Errors use problem+json with the right code.
- [ ] Collections are paginated with a maximum limit.
- [ ] Creations accept idempotency keys, and limits are documented.
- [ ] There is a process to deprecate and remove things on a date.

:::callout[Key idea]{type="key"}
A public API is a contract: predictable resources, standard errors, pagination from day one, and evolution by adding rather than modifying. Whatever is retired is announced with a date and removed only in a major version.
:::
