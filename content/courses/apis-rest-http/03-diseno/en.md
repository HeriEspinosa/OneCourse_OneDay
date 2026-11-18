---
title: Designing an API that breaks nobody
slug: designing-an-api
objective: Choose REST API designs for resources, errors, pagination and versions that do not break existing clients.
minutes: 45
---

## An API is a contract

When another application —a mobile app, a partner, another team— integrates your API, every URL, field and status code becomes a **promise**. Breaking it forces everyone to change their code, sometimes without warning. Designing well from the start is far cheaper than fixing later.

## Resources with predictable names

- Plural nouns for collections: `/orders`, `/customers/7/orders`.
- The method expresses the action; the URL, the resource.
- Filters and sorting in the query: `GET /orders?status=paid&sort=-created_at`.
- Consistent field naming (`created_at` everywhere, not `createdAt` in some places and `date` in others) and dates in **ISO 8601** with a time zone: `2026-11-18T10:30:00Z`.

## Errors people understand

**RFC 9457** (*Problem Details for HTTP APIs*, 2023) defines a standard error format with the content type `application/problem+json`:

```json
{
  "type": "https://api.shop.com/errors/out-of-stock",
  "title": "Product out of stock",
  "status": 409,
  "detail": "Only 2 units of product 31 are left.",
  "instance": "/orders/8812"
}
```

You can add your own fields (for example, a list of per-field errors). Never return stack traces or internal database messages: they help an attacker.

## Pagination

Returning a whole collection with no limit brings the server down the day it grows. Two strategies:

- **Offset** (`?limit=50&offset=100`): simple, lets you jump to a page, but gets slow with large offsets and may repeat or skip rows if data is inserted between pages.
- **Cursor** (`?limit=50&after=eyJpZCI6ODgxMn0`): the server returns an opaque cursor to the next page. Stable and efficient with millions of rows; it is what most large public APIs use.

## Evolve without breaking

**Adding** an optional field or a new endpoint is compatible. **Removing or renaming** a field, changing its type or making something optional required **breaks** clients. For incompatible changes you publish a **new version** (`/v2/…` or a version header), keep the previous one for an announced period and communicate the retirement; RFC 8594 defines the `Sunset` header to state the date.

:::callout[Be conservative in what you send]{type="tip"}
Clients should ignore fields they do not know and servers should not depend on clients sending new fields. That way both can evolve separately.
:::

In the practice you will review the design of a shop's orders API before its partners start using it.
