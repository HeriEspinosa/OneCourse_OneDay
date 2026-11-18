---
title: OWASP Top 10 and access control
slug: owasp-and-access-control
objective: Respond to a broken access control (IDOR) incident by verifying authorization on the server for every resource.
minutes: 45
---

## The risk map: OWASP Top 10:2025

**OWASP** (Open Worldwide Application Security Project) is a non-profit foundation that publishes open security guidance. Its best-known document, the **Top 10**, summarizes the most critical risks to web applications based on real data from hundreds of thousands of applications. The current edition, **OWASP Top 10:2025**, was presented in November 2025:

1. **A01 Broken Access Control** (now includes SSRF).
2. **A02 Security Misconfiguration**.
3. **A03 Software Supply Chain Failures** (new).
4. **A04 Cryptographic Failures**.
5. **A05 Injection**.
6. **A06 Insecure Design**.
7. **A07 Authentication Failures**.
8. **A08 Software or Data Integrity Failures**.
9. **A09 Security Logging and Alerting Failures**.
10. **A10 Mishandling of Exceptional Conditions** (new).

## A01: the number one risk

**Authenticating** is checking who you are. **Authorizing** is checking what you may do. Broken access control happens when the server authenticates, but does not authorize **every** action on **every** resource.

The most common case is called **IDOR** (*Insecure Direct Object Reference*). Ana's invoice lives at `/api/invoices/1041`. Ana changes the number to `1042` and sees another company's invoice. The server checked that Ana had a session, but not that the invoice **was hers**.

```js
// ✗ Only authenticates
const invoice = await db.invoice.findUnique({ where: { id } });

// ✓ Authorizes: the resource must belong to the session user
const invoice = await db.invoice.findFirst({ where: { id, customerId: session.customerId } });
if (!invoice) return notFound();
```

## Principles that prevent it

- **Deny by default:** everything is forbidden except what is explicitly allowed.
- **Authorize on the server, always.** Hiding a button in the interface protects nothing: anyone can call the API directly.
- **Filter by owner** in the query, not after fetching the data.
- Answer `404` instead of `403` when revealing that the resource exists would leak information.
- Random ids (UUIDs) make guessing harder, but **do not replace** authorization.
- **Log** denied access and alert on enumeration patterns (A09).

:::callout[Responding to an incident]{type="key"}
Fixing the code is only the first step. You also need to measure the scope by reviewing logs, protect those affected and, if personal data was exposed, assess the legal duty to notify (in the European Union, the GDPR sets 72 hours to notify the authority).
:::

In the practice you will handle a real IDOR incident, from the first report to closure.
