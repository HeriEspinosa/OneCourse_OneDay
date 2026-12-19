---
title: RBAC, ABAC, and server-side authorization
slug: rbac-abac-and-authorization
objective: Implement a server-side default-deny authorization engine combining RBAC roles, resource ownership, and ABAC contextual attributes.
minutes: 50
---

## Why broken access control still tops OWASP A01:2025

Authentication answers **who you are**; authorization answers **what you may do on this exact resource in this context**. In **OWASP Top 10:2025**, **A01 Broken Access Control** remains #1—now also folding in SSRF—because teams still hide buttons only in the UI or check roles without verifying tenant boundaries or resource ownership (**BOLA / IDOR**).

The architectural rule is non-negotiable: enforce every access decision server-side inside a centralized **Policy Decision Point (PDP)** with **default deny** before touching data or triggering side effects. Returning a structured decision reason also powers security audit trails (OWASP A09).

## RBAC, ABAC, and the production hybrid model

A single pure model rarely fits real-world software; mature backends combine complementary layers:

| Model | Decision basis | Primary strength | Common limit | When to choose it |
|---|---|---|---|---|
| **RBAC** | Permissions bound to roles (`admin`, `editor`) | Simple to audit and reason about | Role explosion under contextual rules | Coarse capability baselines by job function |
| **ABAC** | Policies over subject, resource, action, and environment attributes | Expresses dynamic rules (MFA, IP, lifecycle) | Harder to maintain if used for everything | Contextual and compliance guardrails |
| **Hybrid RBAC + ABAC** | Base role + tenant/ownership + contextual guards | Balances clarity with fine-grained control | Requires explicit rule precedence | Practical standard for SaaS and B2B APIs |
| **ReBAC** | Relationship graph between principals and objects | Handles nested sharing (folders, teams) | Extra graph store (Zanzibar/OpenFGA) | Collaborative apps with deep inheritance |

In the **hybrid** model, **RBAC** sets each role's capability ceiling, **tenant and ownership checks** close lateral access paths, and **ABAC** applies dynamic guards (such as requiring `mfaVerified` on confidential records, a trusted network for destructive actions, or blocking approvers from approving their own drafts).

## Explicit-deny precedence and critical antipatterns

A resilient authorization engine evaluates rules in **deterministic order** and always **fails closed**: if an attribute is missing, malformed, or a role is unrecognized, access is denied immediately. In financial and regulated workflows, add **separation of duties** so the creator of a record cannot also approve it even when holding the approver role.

- ✗ **Checking only the role and failing open:** `if (user.role === 'editor') allow()` without validating `tenantId`, `ownerId`, or resource status, or assuming frontend routing hides forbidden endpoints.
- ✓ **Explicit-deny precedence in a single PDP:** any isolation breach or failed ABAC guard immediately denies access, overriding even privileged roles such as `admin`.

```js
// Deterministic order: valid action → tenant isolation → ABAC guards → RBAC/ownership → default deny
function authorize(subject, action, resource, env) {
  if (subject.tenantId !== resource.tenantId) {
    return { allowed: false, reason: 'tenant_mismatch' };
  }
  // Evaluate ABAC guards (MFA, trusted network, status) before granting role permissions...
  return { allowed: false, reason: 'unknown_role' };
}
```

### Testing policies as pure code

Keep the PDP pure and decoupled from HTTP controllers or database drivers. That structure lets you run exhaustive unit tests covering every deny path—cross-tenant calls, missing MFA, untrusted networks, self-approval, archived records, and unknown roles—before shipping changes to production.

:::callout[Enforce tenant isolation before any role check]{type="key"}
In multi-tenant systems, evaluate `subject.tenantId === resource.tenantId` before consulting the role matrix. A customer `admin` must never cross tenant boundaries; platform support belongs in a separate, tightly audited administrative channel.
:::
