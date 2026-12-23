---
title: Vulnerability prioritization with EPSS v4 and incident response
slug: epss-prioritization-and-incident-response
objective: Prioritize vulnerabilities using CVSS, EPSS v4 and CISA KEV to lead containment, credential rotation and incident communication.
minutes: 50
---

## The real-world situation

Ignacio coordinates vulnerability management at a fintech. The scanner reports 1,240 open findings, 312 of them with high or critical CVSS. The team fixes them in score order, at about 40 per week: at that pace, the critical ones alone would take two months, and new ones keep arriving. Meanwhile, a CVSS 7.5 vulnerability in the image processing library of the public document upload service waits its turn at position 180.

That vulnerability has been in the CISA catalog of exploited vulnerabilities for three weeks. One Thursday, GuardDuty alerts on AWS API calls from an unknown IP using the upload service role credentials. Ignacio has to contain the incident and, afterwards, change the way the team prioritizes.

## The concept

**Three different signals.** Each source answers a different question:

| Signal | Question it answers | Scale |
|---|---|---|
| **CVSS** | How severe is it if exploited? | 0 to 10 |
| **EPSS v4** | How likely is it to be exploited in the next 30 days? | 0 to 1, updated daily |
| **CISA KEV** | Is there evidence it is already being exploited? | Yes or no |

CVSS measures technical impact, not real risk: most critical vulnerabilities are never exploited. EPSS, maintained by FIRST, estimates exploitation probability from real activity data; its fourth version was released on 17 March 2025. The CISA KEV catalog lists vulnerabilities with confirmed exploitation, and it is the strongest signal of all.

**Asset context.** The same vulnerability does not weigh the same everywhere. It matters whether the asset is exposed to the internet, whether the vulnerable code is reachable from an input, what data it handles and what permissions its identity has.

**Priority tiers.** A reasonable policy combines the signals:

1. In KEV and on an exposed asset: fix or mitigate within 24–72 hours.
2. High EPSS (for example, above 0.1) on exposed or critical assets: within a week.
3. High CVSS with no evidence of exploitation: within the usual window, for example 30 days.
4. Everything else: in the regular dependency update cycle.

**Incident response.** Revision 3 of NIST SP 800-61, from April 2025, places response within the functions of the CSF 2.0 framework: govern, identify, protect, detect, respond and recover. In practice, for a cloud incident:

- **Contain while preserving evidence:** isolate with an empty security group, revoke sessions, take disk *snapshots* before terminating anything.
- **Rotate credentials:** everything the attacker could have seen, not only the one known to be used.
- **Investigate scope:** CloudTrail, access logs, which data was read.
- **Communicate within deadlines:** GDPR requires notifying a personal data breach to the authority within 72 hours; the Cyber Resilience Act requires manufacturers to send an early warning within 24 hours about exploited vulnerabilities in their products.

## Worked example

First, the incident. Ignacio declares a P1 and takes coordination. The upload service is isolated with an empty security group, active role sessions are revoked with a deny policy conditioned on token issue time and volume *snapshots* are taken for forensics. CloudTrail shows the attacker listed buckets and downloaded 2,300 identity documents from a bucket the role could reach through an inherited permission. The team also rotates the database credentials that sat in the container environment variables. Legal notifies the data protection authority within 72 hours, and communications prepares the notice to affected customers.

Then, prioritization. Ignacio cross-references the 1,240 findings with KEV, EPSS and the asset inventory:

- 4 findings are in KEV, 3 of them on internet-facing services.
- 11 have EPSS above 0.1 on exposed or critical assets.
- Of the 312 with high CVSS, 260 are in unreachable code or in internal services without sensitive data.

Instead of 312 emergencies, the team has 15 tasks for this week, with 72-hour deadlines for the KEV ones. The rest goes into the 30-day cycle or automatic dependency updates. The board is recomputed daily, because EPSS and KEV change. The postmortem adds an action: review inherited permissions of public service roles, because the identity decided the impact more than the vulnerability did.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Prioritizing by CVSS alone | Exploited vulnerabilities wait their turn | Combine KEV, EPSS and context |
| Ignoring asset exposure | Same effort on internal and public services | Inventory with exposure and criticality |
| Terminating compromised instances at once | Evidence is lost | Isolate and snapshot first |
| Rotating only the known credential | The attacker keeps other access | Rotate everything it could see |
| Notifying late | Penalties and lost trust | Know the legal deadlines before the incident |

## Professional judgment

The vulnerability list will never reach zero, and it does not need to. The goal is to reduce real risk as soon as possible: first what is already exploited, then what is likely on exposed assets and, last, what is severe but unlikely. Explain the change of metric to leadership: not "how many findings we close" but "how long we take to fix what is being exploited".

In an incident, contain without destroying. The evidence you erase in the first minute is what you will need to know what the attacker took and whom you must notify.

Remember that identity decides the blast radius. A vulnerability in a service with minimal permissions is a problem; the same vulnerability in a service with access to every bucket is a breach.

## Checklist

- [ ] Findings are cross-referenced daily with KEV and EPSS.
- [ ] The inventory records exposure, criticality and data for each asset.
- [ ] There are remediation deadlines per priority tier.
- [ ] The containment procedure preserves evidence before destroying.
- [ ] Legal notification deadlines are documented and assigned.

:::callout[Key idea]{type="key"}
Prioritize by real risk: first what is in KEV, then what EPSS rates as likely on exposed assets and, last, what is severe but unlikely; and in an incident, contain while preserving evidence, rotate everything exposed and notify within the legal deadlines.
:::
