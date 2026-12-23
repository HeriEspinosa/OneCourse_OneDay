---
title: XSS, CSRF and security headers
slug: xss-csrf-and-security-headers
objective: Apply output encoding, sanitization, secure cookies, CSP and security headers to prevent XSS and CSRF.
minutes: 50
---

## The real-world situation

An online store's customer forum allows formatted comments. An attacker posted a comment with a hidden script that sent the session data of everyone who read it to their server, and within two days took over 230 accounts. While investigating, the team also discovers that an external site could change any user's shipping address with a hidden form. You are asked to close both holes and harden the browser as a second line of defense.

## The concept

**XSS (Cross-Site Scripting).** It happens when the page includes attacker-controlled content that the browser runs as code, with **your** site's permissions. It is part of injection (A05). There are three variants: **stored**, when the script is saved on the server, as in the forum; **reflected**, when it travels in the URL and comes back in the response; and **DOM-based**, when the client's own JavaScript inserts it, for example with `innerHTML`.

**Defenses against XSS, in layers:**

1. **Encode output according to its context.** Text that goes into HTML, an attribute, a URL, or JavaScript is encoded differently. React and other frameworks escape text interpolated with curly braces by default, which removes most cases.
2. **Watch the escape hatches.** `dangerouslySetInnerHTML`, `innerHTML`, or `v-html` skip that protection. If you must show user HTML, sanitize it with an **allowlist** library, such as DOMPurify. Links written by users are validated to accept only `http` and `https`, because a `javascript:` in an `href` runs code.
3. **Content Security Policy.** A strict CSP, with nonces or hashes in `script-src`, prevents running scripts the server did not authorize, so an XSS that slips through has far less effect. Allowing `unsafe-inline` weakens it.
4. **`HttpOnly` cookies.** The script cannot read the session cookie, even if it runs.

**CSRF (Cross-Site Request Forgery).** A malicious site makes the victim's browser send a request to your site, and the browser attaches the cookies automatically. The defenses are:

- Cookies with **`SameSite=Lax`** or **`Strict`**, which are not sent on most requests from other sites.
- **Anti-CSRF tokens** in forms and checking the **`Origin`** header.
- **GET requests never change state**; actions use POST, PUT, PATCH, or DELETE.

Modern frameworks usually include protection: Next.js Server Actions, for example, compare the request's origin with the site's.

**CORS is not a server defense.** CORS is the rule the browser uses to let a website **read** responses from another origin. Reflecting any `Origin` in `Access-Control-Allow-Origin` while allowing credentials lets any website read data with the user's session: use an allowlist of origins.

**Security headers:**

| Header | Protects against |
|---|---|
| `Content-Security-Policy` | XSS and resource injection; `frame-ancestors` prevents clickjacking |
| `Strict-Transport-Security` | Connections without HTTPS |
| `X-Content-Type-Options: nosniff` | The browser interpreting files as another type |
| `Referrer-Policy` | Leaking URLs with data through the Referer |

## Worked example

**Step 1. Contain.** The malicious comments are removed, and every active session is invalidated.

**Step 2. Fix the XSS.** The forum rendered HTML with `dangerouslySetInnerHTML` without sanitizing. Now it goes through DOMPurify with an allowlist of formatting tags, and links only accept `https`.

**Step 3. Fix the CSRF.** The address change moves from GET to POST, with an anti-CSRF token and an `Origin` check. Session cookies become `HttpOnly`, `Secure`, and `SameSite=Lax`.

**Step 4. Harden.** A CSP with nonces is deployed, first in `Report-Only` mode to see what it would break, then in blocking mode, along with HSTS, `nosniff`, and `frame-ancestors 'none'`.

**Step 5. Prevent.** Tests are added that try to inject scripts into every field, plus a review rule that requires justifying every use of `dangerouslySetInnerHTML`.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Unsanitized user HTML | `dangerouslySetInnerHTML` with external data | Allowlist sanitization |
| Word blocklists | Filters looking for "script" | Output encoding and an allowlist |
| Unvalidated `href` | `javascript:` links | Only `http` and `https` |
| GET that changes data | Actions behind links | POST, PUT, PATCH, or DELETE |
| Cookies without attributes | Session readable from JavaScript | `HttpOnly`, `Secure`, `SameSite` |
| CORS reflecting any origin | Other sites read private data | An allowlist of origins |

## Professional judgment

- **Trust the framework, watch its escape hatches.** Most modern XSS lives in code that bypasses the protection.
- **Defense in depth.** Encoding, CSP, and secure cookies reinforce each other.
- **Roll out the CSP with data.** Report-only mode shows what it would break before blocking.
- **Check headers in every environment.** A forgotten setting in production cancels the work.

## Checklist

- [ ] User text is always rendered escaped.
- [ ] User HTML is sanitized with an allowlist.
- [ ] User links only accept `http` and `https`.
- [ ] Session cookies are `HttpOnly`, `Secure`, and `SameSite`.
- [ ] Actions that change data have CSRF protection and never use GET.
- [ ] CSP, HSTS, `nosniff`, and `frame-ancestors` are configured.

:::callout[Key idea]{type="key"}
XSS runs the attacker's code with your site's permissions, and CSRF uses the victim's cookies behind their back. Output encoding, allowlist sanitization, secure cookies, anti-CSRF tokens, and a strict CSP form layers that reinforce each other.
:::
