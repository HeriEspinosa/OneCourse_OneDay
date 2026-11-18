---
title: Status codes
slug: status-codes
objective: Write an API handler that answers each request with the correct status code (200, 201, 204, 404, 405, 422).
minutes: 50
---

## The code says what happened

Every HTTP response starts with a three-digit **status code**. The first digit is the family:

- **2xx — success:** the request was understood and fulfilled.
- **3xx — redirection:** the resource is elsewhere or has not changed.
- **4xx — client error:** the request has a problem; repeating it unchanged will not help.
- **5xx — server error:** the request was valid, but the server failed.

Clients, proxies and monitoring tools decide what to do **by looking at the code**, not at the body text. Answering `200` with `{ "error": "not found" }` breaks retries, caches and alerts.

## The ones you will use every day

| Code | Meaning | When |
|---|---|---|
| `200 OK` | Success with content | GET that returns data |
| `201 Created` | Resource created | POST that creates; includes `Location` with the new URL |
| `204 No Content` | Success with no body | DELETE done |
| `304 Not Modified` | Your cached copy is still valid | Conditional GET with `ETag` |
| `400 Bad Request` | Malformed request | Invalid JSON, parameter of the wrong type |
| `401 Unauthorized` | We do not know who you are | Missing or expired token |
| `403 Forbidden` | We know who you are, but you can't | No permission on that resource |
| `404 Not Found` | It does not exist | Unknown id or path |
| `405 Method Not Allowed` | The resource exists, the method does not | `PUT` where only GET is allowed; includes `Allow` |
| `409 Conflict` | Clashes with the current state | Email already registered, outdated version |
| `422 Unprocessable Content` | Understood, but the data is not valid | Negative price, empty name |
| `429 Too Many Requests` | Rate limit exceeded | Includes `Retry-After` |
| `500` / `503` | Internal failure / service unavailable | Unhandled exception, maintenance |

:::callout[401 versus 403]{type="key"}
`401` means **not authenticated** ("sign in"). `403` means **not authorized** ("I know who you are and you lack permission"). Mixing them up makes the client ask for a password when the problem is permissions.
:::

## 400 or 422

RFC 9110 defines `422` for well-formed requests whose **content** cannot be processed. Many APIs use `400` for every validation error; what matters is being **consistent** and explaining the error in the body.

In the practice you will write the handler of an in-memory `/products` resource. It will be tested with random requests: disallowed methods, ids that do not exist, unknown paths and invalid data.
