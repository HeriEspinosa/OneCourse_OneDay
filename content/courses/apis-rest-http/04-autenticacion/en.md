---
title: API authentication with OAuth and JWT
slug: api-authentication
objective: Choose the right authentication mechanism for each API client and validate JWT tokens securely.
minutes: 50
---

## The real-world situation

The orders API is about to open up to a mobile app, the store's website, and external partners. Today it runs on a single shared key that is written into the mobile app, known by three partners, and has never been changed. An analysis of the app published in the app store found that key within seconds. You are asked for an authentication scheme in which each client has its own credentials, its own permissions, and a way to revoke them.

## The concept

**Who is calling determines the mechanism:**

| Client | Mechanism | Why |
|---|---|---|
| A mobile app or website acting for a user | OAuth 2.0 **Authorization Code with PKCE** | The user authenticates with the authorization server; the app never sees their password |
| A partner's server, with no users | OAuth **Client Credentials** or one **API key** per partner | Its own credential, revocable and with limited scope |
| A website with its own backend | The **BFF** pattern: the backend keeps the tokens and uses `HttpOnly` cookies with the browser | Tokens stay out of reach of XSS |

A mobile app or a website cannot keep secrets: anything that is distributed can be extracted. That is why they use flows without a client secret, protected with **PKCE**.

**Current OAuth best practice.** **RFC 9700** (Best Current Practice for OAuth 2.0 Security, January 2025) captures a decade of lessons: PKCE for every client using Authorization Code, no implicit flow and no sending the user's password to the application, exactly registered redirect URIs, and tokens with the smallest possible scope. OAuth 2.1, which consolidates these rules into a single specification, is still a draft at the IETF.

**Access and refresh tokens.** The **access token** is sent on every request, in the `Authorization: Bearer <token>` header, and is short-lived: minutes. The **refresh token** is used to obtain new access tokens and can be revoked. With **rotation**, each use returns a new refresh token; if an already-used one shows up again, it signals theft, and the whole family is revoked.

**JWT: readable, not secret.** A **JWT** (RFC 7519) has three base64url parts: header, content (claims), and signature. Anyone can read its content; the signature only guarantees it was not altered. Validating it properly means, in this order:

1. Accept only the **expected algorithms**, never the one the token itself states (for example, reject `"alg": "none"`).
2. Verify the **signature** with the matching key, usually fetched from the issuer's keys endpoint.
3. Check the **expiry** (`exp`) and, if present, `nbf`.
4. Check the **issuer** (`iss`) and the **audience** (`aud`): a token issued for another API is not valid for yours.
5. Check that the **scopes** allow the specific operation.

**Well-managed API keys.** If keys are used, they are generated with enough randomness, shown only once, stored as a hash, carry a prefix that identifies them in logs, and can be rotated without interrupting service.

## Worked example

**Step 1. Revoke.** The shared key is retired with a two-week deadline, and each partner receives its own Client Credentials with limited scopes.

**Step 2. Mobile app.** It moves to Authorization Code with PKCE. Tokens are kept in the operating system's secure storage.

**Step 3. Website.** The website's backend acts as a BFF: it keeps the tokens on the server, and the browser only gets an `HttpOnly` session cookie.

**Step 4. Validation in the API.** A middleware validates algorithm, signature, `exp`, `iss`, and `aud`, and each endpoint declares the scope it needs, such as `orders:read` or `orders:write`.

**Step 5. Lifecycle.** Ten-minute access tokens, refresh tokens with rotation, and reuse detection. When a partner accidentally leaks its credential, only theirs is revoked, within a minute.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Secrets inside the app | Keys extractable from the package | PKCE without a client secret |
| One key for everyone | Impossible to revoke just one | Per-client credentials |
| Tokens in localStorage | Reachable from an XSS | A BFF with `HttpOnly` cookies |
| Reading the algorithm from the token | Tokens with `alg: none` accepted | A fixed list of algorithms |
| Not checking `aud` | Tokens for another API accepted | Validate issuer and audience |
| Long-lived access tokens | Leaks that stay useful for months | Minutes of life and refresh with rotation |

## Professional judgment

- **Each client, its own credential.** That way it can be limited, audited, and revoked individually.
- **What is distributed is not secret.** Apps and websites use flows designed for public clients.
- **Validate the whole token.** Signature, expiry, issuer, audience, and scope; skipping one opens a door.
- **Design revocation from the start.** The question is not whether a credential will leak, but when.

## Checklist

- [ ] Apps and websites use Authorization Code with PKCE or a BFF.
- [ ] Partners have their own credentials with minimal scopes.
- [ ] JWTs are validated with fixed algorithms, signature, `exp`, `iss`, and `aud`.
- [ ] Access tokens last minutes, and refresh tokens rotate.
- [ ] API keys are stored as hashes and can be rotated.
- [ ] No token travels in the URL or shows up in logs.

:::callout[Key idea]{type="key"}
The mechanism depends on who is calling: Authorization Code with PKCE for user apps, dedicated credentials for partner servers, and a BFF for websites. A JWT can be read, so what protects you is validating all of it: algorithm, signature, expiry, issuer, audience, and scope.
:::
