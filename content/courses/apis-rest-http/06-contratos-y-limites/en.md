---
title: OpenAPI contracts, rate limits and webhooks
slug: contracts-rate-limits-and-webhooks
objective: Apply OpenAPI contracts, breaking change detection, rate limits and secure webhooks to a partner API.
minutes: 50
---

## The real-world situation

The orders API now has 30 partners. The documentation is an outdated PDF, a change published last month broke two integrations without anyone noticing in testing, one partner saturates the API every night, and the "order shipped" webhooks arrive duplicated or get lost. The platform team asks you to turn the API into a reliable product for third parties.

## The concept

**Contract first.** An **OpenAPI** document describes the API: routes, parameters, request and response schemas, errors, and authentication. The latest version of the specification, **OpenAPI 3.2**, was published in September 2025 and is compatible with 3.1. Working **contract first** means writing and reviewing that document before the code and using it as the single source for:

- The **documentation**, generated and always up to date, with examples and a sandbox.
- The **clients** or SDKs, generated for the partners' languages.
- **Validating** requests and responses on the server.

**Detect breaking changes in CI.** A contract diff tool compares the new OpenAPI against the published one and **blocks the merge** if it detects breaking changes: a removed or renamed field, a changed type, a parameter that becomes required, or a response code that disappears. Adding optional fields or new endpoints is compatible. **Contract tests** complete the picture by checking that the implementation does what the document promises.

**Rate limits.** They protect the API from abuse and from the partners' own mistakes:

- They are defined **per client** and documented; some expensive endpoints have their own limits.
- The **token bucket** algorithm allows short bursts without exceeding the average.
- When exceeded, the API responds **`429 Too Many Requests`** with **`Retry-After`** and a problem+json body. The IETF is standardizing the `RateLimit` and `RateLimit-Policy` headers to report the remaining quota; they are still a draft today.
- Clients retry with **exponential backoff and randomness** (jitter), so they do not all come back at once.

**Reliable, secure webhooks.** A webhook is a request that **your API sends** to the partner when something happens. For it to work well:

1. The sender **signs** the body with HMAC and a shared secret, and includes a signed **timestamp**.
2. The receiver **verifies** the signature in constant time and rejects old events, for example older than five minutes, to prevent malicious replays.
3. The receiver **responds 2xx as soon as it queues** the event and processes it later; if it is slow, the sender will retry.
4. Each event carries an **id**, and the receiver processes it **only once**, because the sender retries on any failure.

## Worked example

**Step 1. Contract.** The OpenAPI 3.2 document for the current API is written, reviewed with two partners, and becomes the source for the documentation and the SDKs.

**Step 2. CI gate.** Every Pull Request compares the contract with the published one. In the first week it blocks a field rename that would have broken six partners.

**Step 3. Limits.** Each partner gets a bucket of 100 requests per second with bursts of 300, and the nightly sync moves to a batch export endpoint.

**Step 4. Webhooks.** Events are signed with HMAC-SHA256 and a timestamp, carry a unique id, and are retried with exponential backoff for 24 hours.

**Step 5. Result.** Integration incidents drop by 80%, and partners stop receiving duplicate events.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Hand-written documentation | Differences from the real behavior | Generate it from the contract |
| Undetected breaking changes | Partners broken after a deployment | Contract diffing in CI |
| No rate limits | One client degrades everyone | Per-client limits with 429 |
| Retries without jitter | Stampedes after every outage | Randomized exponential backoff |
| Unsigned webhooks | Forged events | HMAC with a timestamp |
| Processing webhooks twice | Duplicate shipments or charges | Event id and idempotency |

## Professional judgment

- **Treat the API as a product.** Partners are customers, and their experience matters.
- **Automate the promises.** What the contract says is checked on every change.
- **Limits protect everyone.** Including the partner that exceeds them, who also suffers when the API is down.
- **Design webhooks to fail.** Signatures, retries, and idempotency, from the very first event.

## Checklist

- [ ] There is a reviewed OpenAPI contract as the single source.
- [ ] CI blocks breaking changes.
- [ ] Documentation and SDKs are generated from the contract.
- [ ] There are per-client limits with 429 and Retry-After.
- [ ] Webhooks are signed with a timestamp and carry an id.
- [ ] Receivers respond quickly and process each event once.

:::callout[Key idea]{type="key"}
A partner API needs an OpenAPI contract as the single source, a CI gate against breaking changes, fair rate limits with 429, and webhooks that are signed, quick to receive, and idempotent. That is how the API behaves like a reliable product.
:::
