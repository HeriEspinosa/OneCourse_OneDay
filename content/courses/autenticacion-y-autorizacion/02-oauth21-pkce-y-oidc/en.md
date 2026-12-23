---
title: OAuth 2.1, PKCE, and OpenID Connect
slug: oauth21-pkce-and-oidc
objective: Configure delegated authorization and federated login with OAuth 2.1, PKCE S256, OpenID Connect, and the BFF pattern without exposing tokens.
minutes: 50
---

## The real-world situation

Elena inherits the customer dashboard of an invoicing platform, a single-page application (SPA) that lets users sign in with their corporate account. It was written years ago with the OAuth implicit flow: the identity provider returns the access token in the URL fragment and the SPA stores it in the browser. The client registration accepts any redirect URL starting with `https://app.example.com/`, and the API treats anyone presenting a valid access token as authenticated, without checking whom it was issued for.

An audit finds three problems: tokens show up in browser history and proxy logs, an open redirect page on the same domain lets someone divert the token to a third party and a token issued for another application from the same provider gets into the dashboard. Elena has to modernize login without breaking the experience.

## The concept

**OAuth roles.** The **resource owner** (the user) authorizes a **client** (the application) to access a **resource server** (the API) using tokens issued by an **authorization server**. OAuth is for **delegating access**; it does not say who the user is.

**OAuth 2.1.** It is an IETF draft that consolidates ten years of OAuth 2.0 best practice; at the end of 2026 it has still not been published as an RFC, but its rules are already captured in the RFC 9700 security guidance from January 2025:

- It removes the **implicit** flow and the **resource owner password** flow.
- It requires **PKCE** in the authorization code flow.
- It requires **exact** matching of redirect URLs.
- It asks for refresh tokens of public clients to rotate or be bound to the client.

**PKCE.** It protects the authorization code against whoever intercepts it. The client generates a random `code_verifier` and sends its digest in the authorization request: `code_challenge = BASE64URL(SHA256(code_verifier))` with `code_challenge_method=S256`. When redeeming the code, it presents the original `code_verifier`; the server checks that they match. Whoever steals the code without the verifier cannot redeem it. The `plain` method does not provide this protection and should not be used.

**OpenID Connect.** It adds authentication on top of OAuth. Besides the access token, the provider issues an **ID token**, a JWT that says who signed in and for which client:

| Token | Who it is for | What it is for |
|---|---|---|
| **ID token** | The client that requested login (`aud` = its identifier) | Knowing who the user is |
| **Access token** | The API (resource server) | Authorizing API calls |

The client validates the ID token by checking signature, `iss`, `aud`, `exp` and `nonce`. Using an access token as proof of identity is a classic mistake: it may have been issued for another application. The `state` parameter protects the flow against CSRF, and `nonce` against ID token replay.

**The BFF pattern.** In a *Backend for Frontend*, the application server acts as a **confidential** client: it runs the OAuth flow, stores the tokens and gives the browser only an `HttpOnly` session cookie. The browser never sees a token, so an XSS cannot steal it.

## Worked example

Elena replaces the implicit flow with authorization code plus PKCE and a BFF:

1. The user clicks "Sign in". The BFF generates `state`, `nonce` and a 64-character random `code_verifier`, stores them in a temporary encrypted cookie and redirects to the provider with the S256 `code_challenge`.
2. The user authenticates at the provider, which redirects to `https://app.example.com/auth/callback` (registered exactly) with a code and the `state`.
3. The BFF checks that `state` matches, redeems the code with its client secret and the `code_verifier`, and receives an ID token, access token and refresh token.
4. It validates the ID token (signature, `iss`, `aud` equal to its `client_id`, `exp` and `nonce`), creates a server session and sets a `__Host-session` cookie.
5. When the SPA calls the API, it does so through the BFF, which attaches the access token. The API validates that the token was issued for it (`aud`) and with the required permissions (`scope`).

Elena removes the wildcard redirect URLs and registers only two exact URLs: production and staging. After the change, tokens disappear from history and logs, the open redirect becomes useless because it no longer matches exactly, and tokens issued for other applications are rejected by audience.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Implicit flow | Tokens in URLs, history and logs | Authorization code with PKCE |
| `plain` PKCE or no PKCE | An intercepted code can be redeemed | PKCE with `S256` |
| Wildcard redirect URL | Codes or tokens get diverted | Exact matching |
| Using the access token as login | Tokens from other apps are accepted | Validate the ID token and its `aud` |
| Tokens in an SPA's browser storage | Theft through XSS | BFF pattern with an `HttpOnly` cookie |

## Professional judgment

Always distinguish delegating from authenticating. OAuth answers "what can this application do on the user's behalf?"; OpenID Connect answers "who is the user?". Mixing them produces the most common failures.

Apply the OAuth 2.1 rules now even though the document is still a draft: PKCE on every client, exact redirects and goodbye to the implicit and password flows. They are the same rules the published security guidance already requires.

For web applications, prefer that tokens never reach the browser. A BFF adds a component, but it removes a whole class of attacks and simplifies revocation. And in APIs, always validate the issuer, audience, expiry and permissions of every token.

## Checklist

- [ ] No client uses the implicit or password flow.
- [ ] Every code flow uses PKCE with `S256`.
- [ ] Redirect URLs are registered exactly.
- [ ] The ID token is validated with signature, `iss`, `aud`, `exp` and `nonce`.
- [ ] Web applications use a BFF and the API checks `aud` and `scope`.

:::callout[Key idea]{type="key"}
Use authorization code with PKCE S256 and exact redirects, tell the ID token (who the user is) apart from the access token (what the application may do) and, on the web, let a BFF hold the tokens so they never reach the browser.
:::
