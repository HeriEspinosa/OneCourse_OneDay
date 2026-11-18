---
title: HTTP methods and idempotency
slug: http-methods-and-idempotency
objective: Choose the right HTTP method for each operation based on whether it is safe and idempotent, following RFC 9110.
minutes: 40
---

## One request, one verb

All communication on the web is an HTTP **request** and its **response**. The request says *what* it wants to do (the **method**) on *which* resource (the **URL**):

```http
GET /orders/42 HTTP/1.1
Host: api.shop.com
Accept: application/json
```

In a REST API, the URL names **resources** (nouns: `/orders`, `/orders/42`) and the method states the **action**. That is why `POST /createOrder` or `GET /deleteOrder?id=42` are signs of poor design: the verb is already in the method.

## Safe and idempotent: the two key properties

The current specification of HTTP semantics, **RFC 9110** (2022), defines two properties:

- **Safe:** the method is not meant to change anything on the server. It can be repeated, cached or prefetched without fear.
- **Idempotent:** repeating the same request **once or ten times** leaves the server in the same state. It matters because networks fail: if a response does not arrive, the client can retry without duplicating effects.

| Method | Typical use | Safe | Idempotent |
|---|---|---|---|
| `GET` | Read a resource or a collection | Yes | Yes |
| `HEAD` | Like GET, headers only | Yes | Yes |
| `POST` | Create inside a collection, run an action | No | **No** |
| `PUT` | Replace the whole resource at that URL | No | Yes |
| `PATCH` | Modify part of a resource | No | Not guaranteed |
| `DELETE` | Remove the resource | No | Yes |

`DELETE /orders/42` twice: the first deletes and the second finds it no longer exists. The **response** may change (204 then 404), but the server **state** is the same: that is why it is idempotent.

## POST and dangerous retries

If a `POST /payments` is sent, the server charges and the response is lost, an automatic retry **charges twice**. Payment APIs solve this with an `Idempotency-Key` header: the client generates a unique identifier per operation and the server ignores duplicates. It is a widespread practice (Stripe, for example) and the IETF is working on standardizing it.

:::callout[GET never modifies]{type="warning"}
A `GET /unsubscribe?user=7` link that unsubscribes someone is dangerous: browsers, email antivirus scanners and search engines follow GET links on their own. Actions with effects go through POST, PUT, PATCH or DELETE.
:::

In the practice you will decide which method fits each operation and predict what happens when requests are repeated.
