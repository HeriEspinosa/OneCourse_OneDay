---
title: STRIDE threat modeling and OWASP ASVS 5.0
slug: threat-modeling-and-owasp-asvs
objective: Model threats with STRIDE on architecture changes and map verifiable controls to the right OWASP ASVS 5.0 level.
minutes: 50
---

## The real-world situation

Teresa leads application security at a fintech. The product team has built a new feature in six weeks: "pay by link". A merchant generates a link, the customer pays, the partner bank's gateway confirms the payment with a *webhook* and the system renders a PDF receipt from a URL holding the merchant's template. One week before launch, the external pentest finds fourteen problems, three of them critical: the *webhook* accepts unsigned requests, the PDF generator can read the cloud metadata service and anyone can see another merchant's link by changing an identifier.

Fixing it delays the launch by a month. Teresa knows this is not a careless team: nobody asked what could go wrong while designing. The goal is to bring security into the conversation when drawing an arrow costs five minutes, not when changing it costs a month.

## The concept

**Threat modeling.** It is a structured analysis of the design that answers four questions: what are we working on?, what can go wrong?, what are we going to do about it? and did we do a good job? It relies on a **data flow diagram** with processes, stores, flows and, above all, **trust boundaries**: the points where data moves from a controlled zone to one that is not, such as the internet, an external partner or a service with different permissions.

**STRIDE.** It is a list of categories so you do not forget types of threat. Each one attacks a security property:

| Threat | Property violated | Example in pay by link |
|---|---|---|
| **S**poofing | Authenticity | An attacker sends a fake "payment confirmed" *webhook* |
| **T**ampering | Integrity | The amount in the link is altered |
| **R**epudiation | Non-repudiation | A merchant denies issuing a link and there is no record |
| **I**nformation disclosure | Confidentiality | The PDF reads credentials from the metadata service |
| **D**enial of service | Availability | Mass generation of heavy PDFs |
| **E**levation of privilege | Authorization | A merchant sees other merchants' links by changing the ID |

**OWASP ASVS 5.0.** The *Application Security Verification Standard* turns threats into verifiable requirements. Version 5.0, published in May 2025, reorganizes the requirements and keeps three levels: **L1** is the minimum baseline for any application, **L2** is the recommended level for most applications handling sensitive data or transactions and **L3** is reserved for critical systems such as banking, healthcare or infrastructure. Every requirement has a versioned identifier, so it can be cited in a user story or an audit report without ambiguity.

**When to model.** You do not need a day-long workshop for every change. You model when designing a new feature, when crossing a new trust boundary (a partner, an integration, a public endpoint) or when changing how something sensitive is authenticated or stored. For small changes, reviewing the existing diagram during design review is enough.

## Worked example

For the next feature, a refunds program, Teresa proposes a 90-minute session with the lead developer, the product manager and a platform engineer. They draw the diagram: merchant browser, refunds API, processing queue, partner bank *webhook*, receipt generator and database. They mark three trust boundaries: the internet, the partner bank and the generator, which makes outbound requests.

They apply STRIDE element by element and get eleven threats. They prioritize them by impact and likelihood, and turn the top seven into requirements with acceptance criteria:

- ***Webhook* spoofing:** HMAC signature with a timestamp, rejecting messages older than 5 minutes to block replays.
- **Access to other merchants' refunds:** ownership check on every query, with an automated test that tries to read another merchant's refund.
- **Metadata reads from the generator:** allowlist of domains and blocking of internal ranges.
- **Repudiation:** immutable audit log of who creates and approves each refund.
- **Endpoint abuse:** per-merchant rate limiting.

Since the application moves money, the target is full ASVS level 2, with some level 3 requirements for authentication. Every requirement is linked in the *backlog* with its ASVS identifier and its test. The pentest of the new feature finds two minor issues, and the launch ships on time.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Leaving security for the final pentest | Costly last-minute redesigns | Model while designing, when change is cheap |
| Modeling without trust boundaries | Untrusted inputs are overlooked | Mark where the trust level changes |
| Threat lists without actions | A document nobody applies | Every prioritized threat becomes a requirement and a test |
| Requiring L3 for everything | Disproportionate effort and abandonment | Choose the level from the system risk |
| One huge workshop a year | The model goes stale | Lightweight reviews on every relevant change |

## Professional judgment

Threat modeling is a design conversation, not a security formality. Its value lies in the team that builds the system thinking like an attacker while it can still change the design. That is why it works better with developers, product and platform in the same room than with an expert working alone.

Measure the result by the requirements it produces and the tests that verify them. ASVS provides the shared language so that "secure" stops being an opinion and becomes a list of checkable controls at the level the risk justifies.

Start small: a diagram, STRIDE and one hour. An imperfect model made in time is worth more than a perfect one that arrives after launch.

## Checklist

- [ ] New features have a data flow diagram with trust boundaries.
- [ ] STRIDE is applied to every element that crosses a boundary.
- [ ] Threats are prioritized by impact and likelihood.
- [ ] Every prioritized threat has an ASVS requirement and a test.
- [ ] The target ASVS level is justified by the system risk.

:::callout[Key idea]{type="key"}
Ask what can go wrong while you design: draw the trust boundaries, walk STRIDE element by element and turn the priority threats into ASVS requirements with tests, at the level the risk justifies.
:::
