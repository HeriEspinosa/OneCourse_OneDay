---
title: Status codes
slug: status-codes
objective: Write an API handler that answers each request with the correct status code (200, 201, 204, 404, 405, 422).
minutes: 50
---

## The real-world situation

A store's products API answers `200` to everything. When a product is not created because the price is missing, it returns `200` with `{ "ok": false }`, and the mobile app shows "Saved". The monitoring system sees no errors, the CDN cache stores error responses as if they were valid, and automatic retries do not know when to repeat. You are asked to make every response say, through its code, what really happened.

## The concept

**The code says what happened.** Every HTTP response starts with a three-digit **status code**. The first digit is the family:

- **2xx, success:** the request was understood and fulfilled.
- **3xx, redirection:** the resource is elsewhere or has not changed.
- **4xx, client error:** the request has a problem; repeating it as is will not help.
- **5xx, server error:** the request was valid, but the server failed; retrying later may work.

Clients, proxies, caches, and monitoring tools decide what to do **by looking at the code**, not the body text. Responding `200` with `{ "error": "not found" }` breaks retries, caches, and alerts.

**The ones you will use every day:**

| Code | Meaning | When |
|---|---|---|
| `200 OK` | Success with content | A GET that returns data |
| `201 Created` | Resource created | A POST that creates; includes `Location` with the new URL |
| `204 No Content` | Success with no body | A completed DELETE |
| `304 Not Modified` | Your cached copy is still valid | A conditional GET with an `ETag` |
| `400 Bad Request` | Malformed request | Invalid JSON, wrong type |
| `401 Unauthorized` | We do not know who you are | Missing or expired token |
| `403 Forbidden` | We know who you are, but you cannot | No permission on that resource |
| `404 Not Found` | It does not exist | Unknown id or route |
| `405 Method Not Allowed` | The resource exists, the method does not | Includes the `Allow` header |
| `409 Conflict` | Clashes with the current state | Email already registered |
| `422 Unprocessable Content` | Understood, but the data is invalid | Negative price, empty name |
| `429 Too Many Requests` | Rate limit exceeded | Includes `Retry-After` |
| `500` / `503` | Internal failure or service unavailable | Unhandled exception, maintenance |

**401 versus 403.** `401` means **unauthenticated**: "identify yourself", and it comes with the `WWW-Authenticate` header. `403` means **unauthorized**: "I know who you are, and you do not have permission". Mixing them up makes the client ask for a password when the problem is permissions. When revealing that a resource exists would leak information, respond `404` instead of `403`.

**400 or 422.** RFC 9110 defines `422` for well-formed requests whose **content** cannot be processed. Many APIs use `400` for every validation error; what matters is being **consistent** and explaining the error in the body, ideally with the standard `application/problem+json` format.

**4xx or 5xx, a decision with consequences.** 4xx errors are the client's fault and should not page anyone on call; 5xx errors are the server's fault and should. If a failed validation responds 500, the on-call team gets false alerts and stops paying attention to them.

## Worked example

**Step 1. Inventory.** The `/products` handler's paths are reviewed: list, create, read, delete, unsupported methods, and unknown routes.

**Step 2. Successes.** Listing and reading respond `200`; creating responds `201` with the new product; deleting responds `204` with no body.

**Step 3. Client errors.** A non-existent id or an unknown route gives `404`; a `PUT` where it is not supported gives `405`; a negative price or empty name gives `422`.

**Step 4. Server errors.** Unhandled exceptions respond `500` with a generic message and no stack trace.

**Step 5. Result.** The app shows the real error to the user, monitoring detects 5xx errors instantly, and the CDN stops storing errors as valid responses.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `200` for everything | Errors invisible to monitoring | The code that fits each case |
| `500` for validations | False on-call alerts | `400` or `422` |
| Mixing up 401 and 403 | Password prompts for missing permissions | 401 without identity, 403 without permission |
| `201` without `Location` | The client does not know where the new resource is | A header with the new URL |
| `405` without `Allow` | The client does not know which methods to use | A header with the allowed methods |
| `204` with a body | Clients that fail when reading it | An empty body |

## Professional judgment

- **The code is for machines; the body, for people.** Both must say the same thing.
- **Tell client fault from server fault.** Alerts and retries depend on it.
- **Be consistent.** Choose 400 or 422 for validations and apply it across the API.
- **Test every path.** Errors are part of the contract too and deserve tests.

## Checklist

- [ ] Every response uses a code from the right family.
- [ ] Creations respond 201 with `Location`.
- [ ] Deletions respond 204 with no body.
- [ ] Validation errors use 400 or 422 consistently.
- [ ] 401 and 403 are used according to identity and permission.
- [ ] 5xx errors expose no internal details.

:::callout[Key idea]{type="key"}
The status code is the first thing clients, caches, and monitoring read: 2xx for success, 4xx when the problem is the request, and 5xx when the server fails. Choosing it well makes retries, alerts, and caches work without anyone reading the body.
:::
