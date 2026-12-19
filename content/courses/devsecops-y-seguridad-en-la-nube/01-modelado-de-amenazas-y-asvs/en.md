---
title: STRIDE threat modeling and OWASP ASVS 5.0
slug: threat-modeling-and-owasp-asvs
objective: Model threats with STRIDE on architecture changes and map verifiable controls to the right OWASP ASVS 5.0 level.
minutes: 45
---

## Incremental modeling on trust boundaries

Threat modeling fails when it becomes an annual document nobody reopens. In a DevSecOps workflow it runs **incrementally** on every RFC, ADR or Pull Request that changes a **trust boundary**: a new public endpoint, an authentication flow, a third-party integration, an IAM permission change or a new data store.

The **four questions** framework structures a focused 30-minute review:

1. **What are we working on?** Sketch a data flow diagram (DFD) with processes, data stores, external actors and the trust boundaries where privilege levels change.
2. **What can go wrong?** Walk every flow crossing a boundary using **STRIDE**.
3. **What are we going to do about it?** Mitigate with a concrete control, eliminate the risky design, transfer or accept the risk with an explicit owner and review date.
4. **Did we do a good enough job?** Verify that every mitigation became an automated test or CI check and revisit the model after each incident.

## STRIDE applied to cloud systems

| Letter | Threat | Violated property | Real cloud and CI/CD example |
|---|---|---|---|
| **S** | Spoofing | Authentication | Unverified webhook signature or OIDC token accepted without checking `iss` |
| **T** | Tampering | Integrity | Altered container image or queue payload modified in transit |
| **R** | Repudiation | Non-repudiation | IAM privilege escalation without an immutable CloudTrail audit entry |
| **I** | Information Disclosure | Confidentiality | SSRF querying cloud metadata (`169.254.169.254`) or logs leaking tokens |
| **D** | Denial of Service | Availability | Expensive endpoint lacking rate limits or per-tenant quotas |
| **E** | Elevation of Privilege | Authorization | Broken object access (IDOR) or an IAM role with unrestricted `iam:PassRole` |

## Turning threats into requirements with OWASP ASVS 5.0

Listing threats without verification criteria produces vague tickets like "make the API secure". **OWASP ASVS 5.0** (released May 30, 2025) gives engineers a testable catalog of controls. This release restructured chapters, retired outdated rules and added dedicated sections for **OAuth/OIDC** and **self-contained tokens (JWT)**, aligning verification with distributed architectures.

| Level | Scope and application profile | Verification method |
|---|---|---|
| **L1** | Minimum baseline for any web app or API | Verifiable through black-box testing without full source review |
| **L2** | Recommended standard for production apps handling sensitive data or core business logic | Requires architecture, code and configuration review plus automated tests |
| **L3** | High-assurance systems (core banking, healthcare, critical infrastructure) | Defense in depth, strict isolation and continuous formal threat modeling |

```yaml
# Example: traceability entry in a payments webhook RFC
threat: "S/T — Attacker forges webhook or replays a captured event"
asvs_level: L2
controls:
  - "Verify HMAC-SHA256 signature using constant-time comparison"
  - "Reject timestamps skewed > 300 s and store idempotency_key"
verification: "tests/webhook-signature.spec.ts (blocks CI merge)"
```

## Common antipatterns

- ✗ **Modeling once a year before an audit** → ✓ Run STRIDE on every change that creates or alters a trust boundary.
- ✗ **Mandating ASVS L3 for low-risk internal tools** → ✓ Assign L1, L2 or L3 per component based on data classification and exposure.
- ✗ **Closing a threat with a wiki note** → ✓ Link every control to an OWASP ASVS 5.0 requirement and an executable CI test.

:::callout[An unverified control is just wishful thinking]{type="key"}
A threat is not mitigated when someone writes a requirement in a ticket; it is mitigated when an automated test or CI policy fails if a future commit removes that control.
:::
