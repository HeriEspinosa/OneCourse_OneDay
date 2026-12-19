---
title: Sessions, JWTs, and token rotation
slug: sessions-jwt-and-token-rotation
objective: Design a session or JWT architecture with hardened cookies, refresh token rotation, and immediate revocation upon reuse detection.
minutes: 45
---

## Stateful sessions versus JWTs

How you maintain identity after login shapes both security posture and operational cost. Mistakes here remain core to **OWASP Top 10:2025 (A07 Authentication Failures)** and receive dedicated verification controls in **OWASP ASVS 5.0** (May 2025).

A **stateful session** issues an opaque, high-entropy identifier (at least 128 random bits) while storing user state server-side in Valkey, Redis, or PostgreSQL. A **JWT** (*JSON Web Token*, RFC 7519) in its standard **JWS** form carries signed claims (`header.payload.signature`) so downstream services can verify cryptographic integrity locally without hitting a central session store.

| Criterion | Stateful session | Short-lived JWT (JWS) |
|---|---|---|
| Immediate revocation | Native (delete the server key) | Impossible before `exp` without adding state (denylist) |
| Per-request overhead | Small (~32–64 bytes) | Grows with embedded claims and permissions |
| Cross-service validation | Lookup against session store or cache | Local verification via public JWKS |
| Best-fit scenario | First-party web app with own backend | Distributed API authorization and federation |

A common mistake is treating a JWS as encrypted: its payload is only Base64URL-encoded and readable by anyone holding the token. Never store secrets or sensitive personal data in claims. Always verify the signature algorithm against an explicit server allowlist (`ES256` or `EdDSA`, rejecting `alg: none` and asymmetric-to-symmetric confusion), along with `iss`, `aud`, `exp`, and `nbf`.

## Hardened cookies versus `localStorage`

Where the browser stores credentials determines the blast radius of any XSS flaw, including a compromised third-party dependency:

- ✗ **Storing JWTs or refresh tokens in `localStorage` or `sessionStorage`:** any script running in the page reads them with one line of JavaScript and silently exfiltrates long-lived access.
- ✓ **Storing the session in a `__Host-`-prefixed cookie:** browsers enforce `Secure`, `Path=/`, and no `Domain` attribute (blocking subdomain cookie tossing), while `HttpOnly` blocks JavaScript reads and `SameSite=Lax` (or `Strict`) mitigates CSRF.

```http
Set-Cookie: __Host-sid=9f8a...c41e; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800
```

Always regenerate the session identifier upon login or privilege elevation to defeat session fixation attacks.

## Refresh token rotation and reuse detection

When using JWT access tokens, keep their lifetime short (**5 to 15 minutes**) to cap exposure if leaked, and pair them with a single-use **refresh token** stored as a SHA-256 hash server-side inside a **token family** (`family_id`).

On each renewal, the server marks `RT1` as consumed and issues `RT2` within the same family. If an attacker steals `RT1` and replays it after the legitimate user rotated to `RT2`—or if the user submits `RT1` after the attacker already used it—the server detects **reuse of a spent token**, immediately revokes the **entire token family** (including `RT2`), forces re-authentication, and logs a high-severity alert (OWASP A09). Always enforce both an idle timeout and a hard absolute session lifetime.

:::callout[Default to opaque sessions; use JWTs where they earn their cost]{type="key"}
When you control both frontend and backend on the same site, stateful sessions backed by `__Host-` cookies give you instant revocation and a smaller failure surface. Reserve JWTs for distributed APIs or federated identity, paired with short TTLs and rotating refresh tokens.
:::
