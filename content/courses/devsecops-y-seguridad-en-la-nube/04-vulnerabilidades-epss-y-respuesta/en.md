---
title: Vulnerability prioritization with EPSS v4 and incident response
slug: epss-prioritization-and-incident-response
objective: Prioritize vulnerabilities using CVSS, EPSS v4 and CISA KEV to lead containment, credential rotation and incident communication.
minutes: 50
---

## Why prioritizing by CVSS alone burns out teams

**CVSS** measures theoretical technical severity if a flaw were exploited, not the likelihood that anyone will exploit it. More than half of published CVEs score High or Critical, yet only a small fraction are ever exploited in the wild. Blindly patching every CVSS 9.0+ alert exhausts engineering while an actively exploited CVSS 7.8 flaw sits in the backlog.

## The three-signal triage model

Effective triage combines real-world exploitation evidence, statistical probability and asset exposure context:

- **CISA KEV (*Known Exploited Vulnerabilities*):** binary ground truth of confirmed active exploitation. If the component is reachable in production, escalate to an immediate emergency.
- **EPSS v4** (released by FIRST in March 2025): probabilistic model scoring from `0` to `1` the likelihood of exploitation in the wild within the next **30 days**, covering 12,000+ vulnerabilities monthly with expanded threat telemetry and exploit signals.
- **Reachability and exposure (VEX + asset criticality):** confirms whether the vulnerable function is actually invoked at runtime, whether the service faces the internet and what IAM privileges or sensitive data it holds.

| Combined signal | Priority | Operational action |
|---|---|---|
| In **CISA KEV** + exposed and reachable | **P0 (hours)** | Contain, patch immediately and hunt for indicators of compromise |
| **EPSS v4 ≥ 0.20** + exposed and reachable | **P1 (24–72 h)** | Ship verified patch or apply temporary virtual mitigation (WAF/policy) |
| **CVSS ≥ 9.0** but **EPSS < 0.05**, not in KEV, internal | **P2 (next sprint)** | Schedule routine upgrade without triggering pager fatigue |
| Confirmed unreachable via **VEX** | **Low / document** | Record `not_affected` status and upgrade during planned maintenance |

## Cloud incident response: sequence matters

When active exploitation is confirmed, improvising erases evidence or widens the blast radius. Follow four phases in strict order:

1. **Preserve and contain:** snapshot CloudTrail, service logs and network flows before deleting pods or instances; block outbound egress and revoke active IAM sessions using an explicit deny on `aws:TokenIssueTime`.
2. **Close the vector and hunt persistence:** deploy a patched image rebuilt from clean source with verified signature/SLSA provenance; audit CloudTrail for newly created IAM users, backdoor roles or modified CI rules.
3. **Rotate credentials:** rotate keys, secrets and certificates **after** closing the entry vector and revoking active sessions; rotating earlier lets the attacker harvest fresh credentials within seconds.
4. **Communicate with facts:** deliver concise, time-stamped briefs to leadership and Legal/DPO (triggering statutory clocks such as 72 h under GDPR), notify affected customers with verified scope and run a blameless postmortem.

```json
{
  "Effect": "Deny",
  "Action": "*",
  "Resource": "*",
  "Condition": {
    "DateLessThan": { "aws:TokenIssueTime": "2026-12-19T10:15:00Z" }
  }
}
```

## Common antipatterns

- ✗ **Deleting compromised pods to "clean up" before capturing logs** → ✓ Quarantine network traffic, preserve forensic telemetry and then replace with clean artifacts.
- ✗ **Rotating secrets while the vulnerable service stays exposed** → ✓ Close the entry hole and revoke active sessions before rotating credentials.
- ✗ **Hiding confirmed access or claiming "no data impacted" before forensics finishes** → ✓ Share verified facts only, with an explicit timestamp for the next update.

:::callout[Contain before rotating, preserve before destroying]{type="warning"}
Terminating a compromised instance before capturing telemetry wipes out the only proof of breach scope. Rotating secrets while the entry vector remains open simply hands fresh credentials to the attacker.
:::
