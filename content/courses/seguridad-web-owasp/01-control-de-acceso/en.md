---
title: OWASP Top 10 and access control
slug: owasp-and-access-control
objective: Respond to a broken access control (IDOR) incident by verifying authorization on the server for every resource.
minutes: 50
---

## The real-world situation

A business invoicing platform gets an email from a customer: by changing her invoice number in the browser's address bar, she saw another company's invoice. The team discovers that the API checks that someone is signed in, but not who each invoice belongs to. It is the most common flaw on the web, and it is up to you to fix it, measure who it affected, and keep it from happening again across the rest of the application.

## The concept

**The risk map: OWASP Top 10:2025.** OWASP (Open Worldwide Application Security Project) is a nonprofit foundation that publishes open security guidance. Its best-known document, the **Top 10**, summarizes the most critical web application risks based on real data. The current edition was presented in November 2025:

| Code | Risk |
|---|---|
| A01 | Broken Access Control, which now includes SSRF |
| A02 | Security Misconfiguration |
| A03 | Software Supply Chain Failures (new) |
| A04 | Cryptographic Failures |
| A05 | Injection |
| A06 | Insecure Design |
| A07 | Authentication Failures |
| A08 | Software or Data Integrity Failures |
| A09 | Security Logging and Alerting Failures |
| A10 | Mishandling of Exceptional Conditions (new) |

**A01: the number one risk.** **Authenticating** is checking who you are; **authorizing** is checking what you can do. Broken access control happens when the server authenticates but does not authorize **every** action on **every** resource.

The most common case is called **IDOR** (Insecure Direct Object Reference): Ana's invoice is at `/api/invoices/1041`, Ana changes the number to `1042`, and she sees another company's invoice. The server checked that Ana had a session, but not that the invoice was hers:

```js
// ✗ Only authenticates
const invoice = await db.invoice.findUnique({ where: { id } });

// ✓ Authorizes: the resource must belong to the session's customer
const invoice = await db.invoice.findFirst({ where: { id, customerId: session.customerId } });
if (!invoice) return notFound();
```

There are other variants of the same flaw: **vertical escalation**, when a regular user reaches admin functions, and modifying fields they should not, such as their own role or an order's price.

**Principles that prevent it:**

- **Deny by default:** everything is forbidden except what is explicitly allowed.
- **Always authorize on the server.** Hiding a button protects nothing, because anyone can call the API directly.
- **Filter by owner in the query**, not after fetching the data.
- **Centralize authorization** in a data access or policy layer that every endpoint uses, so it does not depend on each person remembering.
- Respond with `404` instead of `403` when revealing that the resource exists would leak information.
- Random identifiers (UUIDs) make guessing harder, but they **do not replace** authorization.
- **Log** denied access and alert on enumeration patterns (A09).

**Responding to the incident.** Fixing the code is only one part. You also need to contain the exposure while fixing it, measure the scope in the logs, protect those affected and, if personal data is involved, assess the legal duty to notify. In the European Union, the GDPR sets 72 hours from becoming aware of the breach to notify the supervisory authority when there is a risk to people.

## Worked example

**Step 1. Confirm.** With two test accounts, account A requests account B's invoice and gets it. A priority incident is opened.

**Step 2. Contain.** The invoice detail is disabled for a few hours with a maintenance notice, and the logs are preserved.

**Step 3. Fix the cause.** The query filters by `id` and by `customerId`, and responds with 404 if they do not match. An automated test with two accounts protects the change.

**Step 4. Fix the pattern.** A code search finds 37 endpoints with the same problem. A data access layer that always filters by customer is created, and two-account tests are added to all of them.

**Step 5. Measure and notify.** The logs show 312 invoices read without permission. The supervisory authority is notified, the affected companies are informed, and the accounts involved are blocked.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Looking up resources by `id` only | Queries without an owner filter | Filter by owner or permission |
| Trusting the interface | Hidden buttons as the only protection | Authorize on the server |
| UUIDs as protection | "Nobody can guess it" | Explicit authorization |
| Authorization scattered across the code | Endpoints that forget it | A central policy layer |
| No two-account tests | Silent regressions | Cross-access tests |
| Fixing it and keeping quiet | Those affected never told | Measure the scope and notify |

## Professional judgment

- **Every request is suspect.** On each one, the server decides whether that user can touch that resource.
- **Fix the pattern, not the case.** If one endpoint fails, look for the others that share the same design.
- **Security gets tested.** Two-account tests matter as much as functional ones.
- **Transparency protects the company.** Hiding an incident always costs more than handling it well.

## Checklist

- [ ] Every query filters by the user's ownership or permission.
- [ ] Authorization is centralized and denies by default.
- [ ] There are automated two-account cross-access tests.
- [ ] Denied access is logged and triggers alerts.
- [ ] There is a response plan: contain, fix, measure, and notify.
- [ ] I know which legal notification duties apply.

:::callout[Key idea]{type="key"}
Broken access control is the number one risk in the OWASP Top 10:2025. Authenticating is not authorizing: on every request, the server checks that the user can touch that resource, with a central layer, two-account tests, and a response plan for when something fails.
:::
