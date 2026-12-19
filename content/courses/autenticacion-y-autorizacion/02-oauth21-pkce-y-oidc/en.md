---
title: OAuth 2.1, PKCE, and OpenID Connect
slug: oauth21-pkce-and-oidc
objective: Configure delegated authorization and federated login with OAuth 2.1, PKCE S256, OpenID Connect, and the BFF pattern without exposing tokens.
minutes: 50
---

## OAuth 2.1: consolidating delegated authorization safely

Start with a firm boundary: **OAuth** solves **delegated authorization** (which API an application may call on a user's behalf), while **OpenID Connect (OIDC)** layers **authentication** on top (who the user is). **OWASP ASVS 5.0** (May 2025) introduced dedicated verification sections specifically for auditing both protocols.

**OAuth 2.1**—an active IETF draft (`-17`/`-18` in 2026)—consolidates OAuth 2.0 and its security best practices into a single baseline:

- **Mandatory PKCE** across all Authorization Code flows, for both public clients (mobile, SPA) and confidential clients, using `code_challenge_method=S256`.
- **Removal of Implicit Grant (`response_type=token`) and ROPC (`grant_type=password`):** Implicit leaked tokens via URL fragments and browser history; ROPC forced the client to handle raw user passwords, breaking MFA and passkeys.
- **Exact `redirect_uri` matching:** wildcard patterns (`https://*.example.com/cb`) and open prefixes are forbidden to stop authorization code theft through open redirects.
- **No tokens in query strings:** access tokens must travel in the `Authorization: Bearer` header (or be sender-constrained via DPoP/mTLS), never in `?access_token=`.

## Authorization Code with PKCE (`S256`)

The client generates a high-entropy `code_verifier` (43–128 characters), derives `code_challenge = BASE64URL(SHA256(code_verifier))`, and redirects to the authorization server with `code_challenge`, `S256`, `state` (anti-CSRF), and `nonce` (OIDC replay defense). When redirected back with a single-use `code`, the client exchanges it at `/token` alongside the original `code_verifier`. Any attacker who intercepts `code` in transit cannot redeem it without the verifier.

```http
POST /oauth/token HTTP/1.1
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code=SplxlOBeZQQYbYS6WxSbIA
&redirect_uri=https%3A%2F%2Fapp.acme.com%2Fcallback
&client_id=acme-bff&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
```

## OpenID Connect: ID Token versus Access Token

When the client requests `scope=openid`, the authorization server also returns an **ID Token**. Conflating the two tokens is one of the most frequent integration bugs:

| Aspect | ID Token (OIDC) | Access Token (OAuth) |
|---|---|---|
| Purpose | Authenticate the user to the client | Authorize calls to an API (Resource Server) |
| Format | Always a signed JWT (JWS) | Opaque or JWT depending on the server |
| Audience (`aud`) | The application's `client_id` | The target API identifier |
| Who validates it | The client (JWKS, `iss`, `aud`, `exp`, `nonce`) | The API (`aud`, `scope`, `exp`, signature or introspection) |

- ✗ **Sending the ID Token in `Authorization: Bearer` to an API**, or parsing an Access Token in frontend code as if it were an identity contract.
- ✓ **Validate the ID Token on the client** to establish the user session, and **send only the Access Token** to APIs whose audience and scopes match.

## The BFF (*Backend for Frontend*) pattern for SPAs

PKCE secures the authorization code exchange, not post-login storage in the browser. For sensitive web apps (finance, B2B, healthcare), adopt the **BFF pattern**: a thin same-origin backend acts as a confidential client (using `private_key_jwt` or a client secret), runs Authorization Code + PKCE, keeps access and refresh tokens server-side, attaches `Authorization: Bearer` to upstream API calls, and communicates with the browser exclusively via a `__Host-` `HttpOnly` cookie.

:::callout[PKCE does not protect tokens against XSS]{type="warning"}
Running OAuth 2.1 with PKCE directly in browser JavaScript does not stop an XSS payload from stealing or abusing issued tokens. For high-value applications, move the OAuth client role to a server-side BFF.
:::
