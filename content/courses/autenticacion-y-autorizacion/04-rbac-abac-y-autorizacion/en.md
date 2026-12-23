---
title: RBAC, ABAC, and server-side authorization
slug: rbac-abac-and-authorization
objective: Implement a server-side default-deny authorization engine combining RBAC roles, resource ownership, and ABAC contextual attributes.
minutes: 50
---

## The real-world situation

Héctor is the tech lead of an expense management SaaS used by 300 companies. Each company is a *tenant* with employees who create expense reports, managers who approve them and administrators. Permissions are checked mostly in the *frontend*: if you lack permission, the button does not show. In the *backend*, each endpoint does its own checks, written by hand and different from one another.

In one month three flaws come to light. An employee approved their own 4,800-euro report by calling the API directly. A user from one company read another company's reports by changing the identifier in the URL. And a report archived after an audit was modified afterwards. None required advanced skills: it was enough not to use the interface.

## The concept

**Authenticating is not authorizing.** Authentication answers "who are you?"; authorization, "may you do this, on this resource, right now?". A request carrying a valid token says nothing about whether it may read *that* report. The most frequent API flaw, accessing other people's objects by identifier (BOLA or IDOR), is exactly forgetting the second question.

**Always on the server.** Hiding a button improves the experience but protects nothing: anyone can call the API directly. Every endpoint must check authorization on the server, for each specific resource.

**Authorization models.**

| Model | Decides based on | Example |
|---|---|---|
| **RBAC** | The user role | A manager can approve |
| **Ownership or relationship** | The link between user and resource | An employee edits only their own reports |
| **ABAC** | Attributes of user, resource and context | Confidential reports require MFA; approving requires a trusted network |

In practice they are combined: the role grants the base permission, ownership narrows it to one's own resource and attributes add conditions.

**Default deny and evaluation order.** The policy starts by denying everything and only allows what a rule explicitly authorizes. General prohibitions are evaluated first, because no role rule should bypass them: tenant isolation, MFA requirements, network restrictions and immutability of archived items. Then the role and ownership matrix applies.

**Separation of duties.** Whoever creates something should not be able to approve it. It is a classic control against fraud and error, and it is expressed as an explicit rule: if the approver is the owner, deny.

**Centralizing the decision.** Instead of scattering checks across the code, a single function or policy engine decides, and every endpoint calls it. Tools like OPA, Cedar or OpenFGA let you express the policy separately from the code. Every decision returns a reason (`tenant_mismatch`, `self_approval_denied`) that is logged for auditing and debugging.

## Worked example

Héctor creates an `authorize(subject, action, resource, env)` function and requires every endpoint to call it before reading or modifying a report. The policy evaluates in this order:

1. Unknown action: deny.
2. Different tenant: deny, whatever the role.
3. Confidential report without verified MFA: deny.
4. Deleting or approving from an untrusted network: deny.
5. Archived report: only reading is allowed.
6. Role matrix: the administrator can do everything; the manager can read and approve, except their own reports; the editor can read and modify only their own; the viewer only sees published ones. Any other role is denied.

With that policy, the three flaws disappear. The employee trying to approve their own report gets `self_approval_denied`. The user changing the identifier gets `tenant_mismatch` before anything else is evaluated. The archived report returns `resource_archived` for any modification.

To avoid relying on memory, Héctor generates tests from a table: 4 roles, 4 actions, 3 states, owner or not, same tenant or not. That is 192 combinations, each with its expected result. Any policy change that alters a cell breaks the test and forces a review. Every denial is also logged with its reason; in the first week, the logs reveal an internal *script* that was trying to read another tenant's reports because of a configuration error.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Authorizing only in the *frontend* | Anyone calls the API without limits | Server-side check on every endpoint |
| Checking the role but not the resource | Access to other people's objects by ID | Verify tenant and resource ownership |
| Allowing by default | New actions are left open | Default deny |
| Role rules before general prohibitions | An administrator crosses tenants | Evaluate isolation and restrictions first |
| Logic scattered across endpoints | Inconsistent, unaudited rules | One central decision point with reasons |

## Professional judgment

Treat authorization as a policy, not as a set of scattered `if` statements. A central, versioned policy tested with a table of cases is easier to reason about, audit and change than dozens of different checks.

Start with what must never happen: crossing tenants, modifying what is immutable, approving your own items. Those rules go first and admit no role exceptions. Then grant permissions explicitly and minimally.

Make decisions visible. A denial reason in the logs makes authorization debuggable and auditable, and often uncovers errors or abuse that would otherwise go unnoticed.

## Checklist

- [ ] Every endpoint checks authorization on the server.
- [ ] Every access verifies the tenant and the relationship with the specific resource.
- [ ] The policy denies by default and evaluates general prohibitions first.
- [ ] Separation of duties prevents approving one's own items.
- [ ] Decisions are logged with a reason and tested with a table of cases.

:::callout[Key idea]{type="key"}
Always authorize on the server and per resource: deny by default, evaluate first what must never happen (another tenant, no MFA, archived items, self-approval) and then the role and ownership matrix, from a single decision point that logs the reason.
:::
