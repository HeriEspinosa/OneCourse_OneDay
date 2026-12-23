---
title: HTTP methods and idempotency
slug: http-methods-and-idempotency
objective: Choose the right HTTP method for each operation based on whether it is safe and idempotent, following RFC 9110.
minutes: 50
---

## The real-world situation

A store's orders API has routes like `POST /createOrder` and `GET /deleteOrder?id=42`. Last month, a messaging app's link preview opened a delete link and removed real orders, and during network outages some customers retried a payment and were charged twice. You are asked to redesign the operations so each one uses the right method and retries cause no harm.

## The concept

**One request, one verb.** All communication on the web is an HTTP **request** and its **response**. The request says *what* it wants to do, the **method**, on *which* resource, the **URL**:

```http
GET /orders/42 HTTP/1.1
Host: api.store.com
Accept: application/json
```

In a REST API, the URL names **resources** with nouns (`/orders`, `/orders/42`), and the method states the **action**. That is why `POST /createOrder` or `GET /deleteOrder?id=42` are signs of poor design: the verb is already in the method.

**Safe and idempotent.** The current specification of HTTP semantics, **RFC 9110** (2022), defines two properties:

- **Safe:** the method does not intend to change anything on the server. It can be repeated, cached, or prefetched without worry.
- **Idempotent:** repeating the same request once or ten times leaves the server in the same state. It matters because networks fail: if a response does not arrive, the client can retry without duplicating effects.

| Method | Typical use | Safe | Idempotent |
|---|---|---|---|
| `GET` | Read a resource or a collection | Yes | Yes |
| `HEAD` | Like GET, but headers only | Yes | Yes |
| `OPTIONS` | Ask what is allowed; used by CORS | Yes | Yes |
| `POST` | Create within a collection or run an action | No | **No** |
| `PUT` | Replace the whole resource at that URL | No | Yes |
| `PATCH` | Modify part of a resource | No | Not guaranteed |
| `DELETE` | Delete the resource | No | Yes |

`DELETE /orders/42` twice: the first deletes, and the second finds it no longer exists. The **response** may change (204 then 404), but the server's **state** is the same: that is why it is idempotent.

**PUT versus PATCH.** PUT **replaces** the whole resource: a field you do not send disappears or goes back to its default. PATCH modifies only what you send. With **JSON Merge Patch** (RFC 7396, type `application/merge-patch+json`), missing fields are left alone, and `null` removes a field.

**Actions that are not CRUD.** Cancelling an order changes its state: it is modeled as `PATCH /orders/42` with the new status or as a `POST` to an action subresource, such as `/orders/42/cancellation`. Never with GET.

**POST and dangerous retries.** If a `POST /payments` is sent, the server charges, and the response is lost, an automatic retry **charges twice**. Payment APIs solve this with the `Idempotency-Key` header: the client generates a unique id per operation, and the server returns the stored response for a duplicate. It is a widespread practice, and the IETF is working on standardizing it.

**GET never modifies.** Browsers, email antivirus scanners, search engines, and link previews follow GET links on their own. Actions with side effects go through POST, PUT, PATCH, or DELETE.

## Worked example

**Step 1. Resources.** The routes become `POST /orders`, `GET /orders`, `GET /orders/{id}`, `PATCH /orders/{id}`, and `DELETE /orders/{id}`.

**Step 2. Safe deletion.** The delete link disappears. The interface sends a `DELETE` after a confirmation, and crawlers can no longer delete anything.

**Step 3. Partial edits.** Changing the delivery address uses `PATCH` with Merge Patch, so the whole order does not have to be resent.

**Step 4. Idempotent payments.** `POST /payments` requires an `Idempotency-Key`. The server keeps each key's response for 24 hours and returns the same thing on a retry.

**Step 5. Automatic retries.** The client retries GET, PUT, and DELETE without fear, and POST only with an idempotency key. Duplicate charges disappear.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Verbs in the URL | `/createOrder`, `/getOrders` | Nouns and the right method |
| GET with side effects | Links that delete or unsubscribe | POST, PATCH, or DELETE |
| PUT for partial changes | Fields deleted by accident | PATCH with Merge Patch |
| Retrying POST without protection | Duplicate charges or orders | `Idempotency-Key` |
| POST for everything | No caching or semantics | Each operation with its own method |
| Assuming PATCH is idempotent | Repeated increments | Design or protect it explicitly |

## Professional judgment

- **The method is a contract.** Clients, proxies, and caches make decisions based on it.
- **Design for the real network.** Responses get lost; retries must be safe.
- **Protect whatever is not safe.** Idempotency keys for POST and confirmation for deletions.
- **Consistency before creativity.** Following RFC 9110 makes your API understandable without reading the docs.

## Checklist

- [ ] URLs name resources, and the method states the action.
- [ ] No GET modifies data.
- [ ] PUT replaces, and PATCH modifies partially.
- [ ] Business actions use PATCH or a subresource with POST.
- [ ] Critical POSTs accept an `Idempotency-Key`.
- [ ] Clients only retry idempotent operations automatically.

:::callout[Key idea]{type="key"}
Every HTTP method promises something: GET and HEAD change nothing, PUT and DELETE can be repeated without extra effects, and POST cannot. Choosing the method well and protecting POSTs with idempotency keys makes your API predictable and safe against network failures.
:::
