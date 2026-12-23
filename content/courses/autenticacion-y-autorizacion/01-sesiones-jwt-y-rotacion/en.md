---
title: Sessions, JWTs, and token rotation
slug: sessions-jwt-and-token-rotation
objective: Design a session or JWT architecture with hardened cookies, refresh token rotation, and immediate revocation upon reuse detection.
minutes: 50
---

## The real-world situation

Rubén is a backend developer on a banking app for small businesses. Login returns a signed JWT that lasts 30 days and that the *frontend* stores in `localStorage`. It is convenient: no database lookups on each request, and users rarely sign in again. One day, a compromised analytics library injects a *script* into the site that reads `localStorage` and sends the tokens to an external server. For two weeks, the attacker operates the accounts of 40 customers.

When the team tries to react, they discover they cannot invalidate those tokens: they are valid until they expire and the server keeps no state. The only option is to change the signing key, which signs every user out at once. Rubén needs a design that limits the damage of a stolen token and makes it revocable.

## The concept

**Stateful session or self-contained token.** There are two basic models:

| Model | How it works | Advantage | Drawback |
|---|---|---|---|
| **Server session** | A cookie carries an opaque identifier; state lives on the server | Immediate revocation | A store lookup on every request |
| **JWT** | The token carries signed *claims* the server verifies without lookups | Scales without shared state | Cannot be revoked before it expires |

For a web application with its own *backend*, a server session with a cookie is usually the simplest and safest option. JWTs fit well between services or in APIs consumed by third parties, always with a short life.

**Hardened cookies.** The identifier or token travels in a cookie with:

- `HttpOnly`: the page JavaScript cannot read it, so an XSS cannot steal it directly.
- `Secure`: it is only sent over HTTPS.
- `SameSite=Lax` or `Strict`: limits sending it on requests started from other sites, which mitigates CSRF.
- The `__Host-` prefix: it forces `Secure`, `Path=/` and no `Domain`, so a subdomain cannot overwrite it.

Storing tokens in `localStorage` or `sessionStorage` exposes them to any *script* running on the page.

**Short access tokens and rotating refresh tokens.** If you use JWTs, the access token lasts minutes (for example, 10) and a **refresh token** obtains a new one without asking for credentials again. Every time it is used, the refresh token **rotates**: a new one is issued and the previous one is invalidated. All tokens of one session form a **family**.

**Reuse detection.** If someone presents a refresh token that was already used, there are two copies: the user's and an attacker's. The right response is to **revoke the entire family** and require a new sign-in. That way, a stolen token has a very short useful life.

**Validating a JWT properly.** A signed JWT is not encrypted: anyone can read its contents. When validating, pin the expected algorithm (never accept `none` or let the token choose it), and check the signature, `exp`, `iss` and `aud`.

**Expirations.** Besides idle expiry, a session needs an absolute expiry, and it must be revoked on password change, on sign-out and on risk signals.

## Worked example

Rubén redesigns authentication. The web app and the API share a domain, so the team moves to a pattern where the browser never sees tokens: a `__Host-session` cookie with `HttpOnly`, `Secure` and `SameSite=Lax` carries an opaque identifier, and the server stores the session in Redis. For the mobile apps, which do not use cookies, the API issues 10-minute access tokens and rotating refresh tokens.

Rubén sets the windows: 30 minutes of idle time on the web, refresh tokens with a 14-day idle expiry and an absolute expiry of 30 days for the whole family. In the worst case, a stolen access token works for 10 minutes.

Next comes testing reuse detection. An attacker steals a refresh token from a customer's phone and uses it at 10:02, receiving a new token. At 10:05 the legitimate app tries to refresh with the original token, which is already marked as used. The server detects the reuse, revokes the whole family (including the attacker's token) and asks the customer to sign in again. The attacker's access ends at that moment.

Finally, explicit revocation: on password change or on "sign out of all devices", every session and family of the user is deleted. What used to require rotating the signing key for everyone now affects only the compromised account.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Tokens in `localStorage` | Any XSS steals them | `HttpOnly` cookie or BFF pattern |
| Long-lived JWT without revocation | A stolen token is good for weeks | Short access and rotating refresh |
| Reusable refresh tokens | Theft goes unnoticed | Rotation with reuse detection |
| Accepting the algorithm the token names | Forged signatures | Pin the algorithm on the server |
| Putting sensitive data in the JWT | Anyone can read it | Only identifiers and required *claims* |

## Professional judgment

Choose the model for the problem, not for fashion. For a web application with its own *backend*, a server session with a hardened cookie is hard to beat: simple, revocable and out of JavaScript's reach. Use JWTs when you need stateless verification between services, and then keep them short.

Design with theft in mind. The question is not whether a token will ever leak, but for how long and how much damage whoever holds it can do. Short lives, rotation, reuse detection and per-user revocation shrink that window to minutes.

Make revocation a normal, tested operation: signing out, changing a password and responding to an incident must invalidate exactly what they should, without affecting every user.

## Checklist

- [ ] Tokens are not stored in `localStorage` or `sessionStorage`.
- [ ] Cookies use `HttpOnly`, `Secure`, `SameSite` and the `__Host-` prefix.
- [ ] Access tokens last minutes and refresh tokens rotate.
- [ ] Reusing a refresh token revokes the whole family.
- [ ] JWT validation pins the algorithm and checks signature, `exp`, `iss` and `aud`.

:::callout[Key idea]{type="key"}
Design for the day a token is stolen: keep it where JavaScript cannot reach, make it last minutes, rotate it on every use, revoke the whole family on reuse and make sure you can close one account's sessions without affecting the others.
:::
