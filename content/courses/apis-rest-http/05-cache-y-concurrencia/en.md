---
title: HTTP caching and concurrency control
slug: http-caching-and-concurrency
objective: Apply Cache-Control, ETags and conditional requests to cache responses and avoid lost updates.
minutes: 50
---

## The real-world situation

The store's catalog has 8,000 products, and the mobile app downloads all of it, 6 MB, every time it opens, even when nothing has changed. Meanwhile, in the admin dashboard, two people edit the same product at the same time: whoever saves second unknowingly overwrites the first person's changes. You are asked to reduce the transfer and prevent lost edits, using what HTTP itself already offers.

## The concept

**Cache-Control: who can store it and for how long.** The response's `Cache-Control` header tells browsers, CDNs, and proxies what they may do:

| Directive | Meaning |
|---|---|
| `max-age=300` | Can be reused for 300 seconds without asking |
| `s-maxage=600` | The same, but only for shared caches such as a CDN |
| `no-cache` | Can be stored, but must be revalidated before each use |
| `no-store` | Not stored anywhere: for sensitive data |
| `private` | Only the user's browser cache, never a shared one |
| `stale-while-revalidate=60` | The old copy can be served while revalidating in the background |

Personal data, such as a user's profile or orders, carries `private` or `no-store`: it must never end up in a shared cache.

**ETag: the fingerprint of a version.** The server sends an `ETag` header in the response, an identifier of the resource's version, such as `"v3"` or a hash of the content. A **strong** ETag (`"v3"`) guarantees the content is identical byte for byte; a **weak** one (`W/"v3"`) indicates it is equivalent even though details such as compression may vary.

**Conditional GET: do not download what has not changed.** The client keeps the ETag and sends `If-None-Match: "v3"` on the next request. If the resource is unchanged, the server responds **`304 Not Modified`** with no body; if it changed, it responds `200` with the new version and its ETag. This comparison is **weak**: equivalent versions are enough.

**Optimistic concurrency: do not overwrite other people's changes.** To modify, the client sends the ETag it had in `If-Match`. The server only applies the change if the resource is still at that version, using **strong** comparison; if someone changed it first, it responds **`412 Precondition Failed`**, and the client must reload and decide. If the API requires preconditions and the client sends no `If-Match`, it responds **`428 Precondition Required`** (RFC 6585). This prevents the **lost update** problem without locking resources.

**The rules live in RFC 9110 and RFC 9111.** The first defines conditional requests and the 304 and 412 codes; the second, how HTTP caches work. In your practice you will implement the precondition evaluation a server performs.

## Worked example

**Step 1. Catalog with an ETag.** `GET /catalog` returns an ETag computed from the last modification, with `Cache-Control: max-age=300, stale-while-revalidate=600`.

**Step 2. Mobile app.** The app sends `If-None-Match` with the last ETag. 95% of app launches get a `304`, and the average transfer drops from 6 MB to under 1 KB.

**Step 3. CDN.** Public product pages are served from the CDN with `s-maxage`; the profile and orders carry `private, no-store`.

**Step 4. Safe editing.** The dashboard keeps the ETag when it opens the product and sends it in `If-Match` when saving. If someone else saved first, the API responds `412`, and the dashboard shows "This product changed; review the changes before saving".

**Step 5. Mandatory precondition.** `PUT`, `PATCH`, and `DELETE` on products require `If-Match`; without it, the API responds `428`. Lost edits disappear.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| No ETag and no caching | Repeated full downloads | ETag and conditional GET |
| Personal data in a shared cache | Users seeing other people's data | `private` or `no-store` |
| Last write wins | Lost edits | `If-Match` and `412` |
| Weak comparison on writes | Changes applied over another version | Strong comparison with `If-Match` |
| Long `max-age` on changing content | Users with stale data | Short `max-age` or `no-cache` |
| An ETag that changes on every response | Never getting a 304 | A stable ETag per version |

## Professional judgment

- **The fastest response is the one you do not send.** A 304 saves network, battery, and server.
- **Classify before caching.** Public, private, or sensitive decides the directives.
- **Optimistic before locking.** Preconditions avoid conflicts without locking anyone out.
- **Explain the conflict to the user.** A well-handled 412 is a conversation, not a cryptic error.

## Checklist

- [ ] Every response declares its `Cache-Control` policy.
- [ ] Personal data is never stored in shared caches.
- [ ] Resources return a stable ETag per version.
- [ ] Clients use `If-None-Match` and take advantage of the 304.
- [ ] Writes use `If-Match` and handle the 412.
- [ ] The API responds 428 when a mandatory precondition is missing.

:::callout[Key idea]{type="key"}
HTTP already solves two classic problems: `Cache-Control` and ETags with `If-None-Match` avoid downloading what has not changed, and `If-Match` with `412` keeps one change from overwriting another. Weak comparison for reading, strong for writing.
:::
