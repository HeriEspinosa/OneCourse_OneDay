---
title: Software supply chain, SBOM and SLSA v1.2
slug: software-supply-chain-and-slsa
objective: Design supply chain controls using SBOMs, pinned SHA digests, SLSA v1.2 and artifact signing against OWASP A03:2025.
minutes: 50
---

## The real-world situation

One Monday morning, Gonzalo, platform lead at a company with 40 microservices, reads that a version of a very popular npm library was published compromised over the weekend: on install, it steals CI tokens and spreads to other packages. Leadership's first question is simple: "are we affected?". Nobody can answer. Each team checks its *lockfiles* by hand and, two days later, some services are still unchecked.

While investigating, Gonzalo uncovers other problems: *workflows* use third-party actions by tag (`@v4`), some teams build images on developer machines and nothing stops deploying an image that did not come out of the official *pipeline*. The organization depends on thousands of pieces of external code and cannot prove where any of them comes from.

## The concept

**The risk.** The 2025 OWASP Top 10 gives its own category, **A03:2025 Software Supply Chain Failures**, to compromised dependencies, hijacked *pipelines* and tampered images. An attacker does not need to break your application if they can slip into something your application installs or into the machine that builds it.

**SBOM.** A *Software Bill of Materials* is the machine-readable inventory of every component in an artifact, direct and transitive, with version and hash. The standard formats are **CycloneDX** (OWASP) and **SPDX** (ISO/IEC 5962). It is generated automatically on every *build* and stored with the artifact: that way, "are we affected?" is answered with a query.

**Pin what you run.** A tag like `@v4` or a `:latest` image is mutable: someone can repoint it to malicious code. CI actions are pinned by the **full commit SHA** and images by **digest**; dependencies, with a *lockfile* and an install that honors it (`pnpm install --frozen-lockfile`, `npm ci`). A minimum waiting period before adopting freshly published versions, such as `minimumReleaseAge` in pnpm, reduces exposure to compromised packages that get pulled within hours.

**SLSA v1.2.** *Supply-chain Levels for Software Artifacts* defines verifiable levels. Published in November 2025, version 1.2 adds a **Source Track** to the build track:

| Track | Level | What it guarantees |
|---|---|---|
| Build | L1 | Provenance exists that describes how it was built |
| Build | L2 | Provenance is generated and signed by a hosted build platform |
| Build | L3 | The platform isolates each build and the code cannot forge provenance |
| Source | L1–L4 | Version-controlled code, preserved history and provenance, continuous technical controls and, at L4, two-party review |

**Signing and verification.** With **Sigstore**, the *pipeline* signs the artifact without static keys: it obtains a short-lived certificate tied to its OIDC identity, signs with `cosign` and records the signature in the public **Rekor** transparency log. The signature only helps if someone **verifies** it: at deployment, an admission policy rejects images without a valid signature or whose provenance does not come from the expected repository and branch.

**Regulatory context.** In the European Union, the Cyber Resilience Act (CRA) has required manufacturers of products with digital elements, since 11 September 2026, to report actively exploited vulnerabilities through ENISA's single reporting platform, and its main requirements apply from 11 December 2027. An up-to-date component inventory is no longer optional.

## Worked example

Gonzalo prioritizes by impact. First, inventory: every *pipeline* gets a step that generates a CycloneDX SBOM and publishes it alongside the image. Within a week, all 40 services have an SBOM. When the next compromised-package alert appears, a query over the SBOMs finds the affected version in 7 services in fifteen minutes.

Next comes closing what is mutable: a *bot* replaces `@v4` references with full SHAs and opens update PRs when new versions appear; base images are pinned by digest and the organization sets a minimum period of one day before installing new dependency versions.

Finally, build integrity. All images are built on ephemeral CI *runners*, which produce SLSA Build L3 provenance and sign with Sigstore using the *workflow* OIDC identity. In the cluster, an admission policy verifies that each image is signed by an organization *workflow* from the main branch. In the first week it blocks two deployments: images built on someone's laptop "for a quick test".

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Actions and images by mutable tag | Code other than what was reviewed runs in your CI | Full SHA and digest |
| SBOM produced by hand or once | Stale inventory on the day it matters | Automatic SBOM on every build |
| Signing without verifying at deploy | The signature protects nothing | Admission policy requiring signature and provenance |
| Builds on personal machines | Artifacts with no provable origin | Ephemeral runners with provenance |
| Installing versions published minutes ago | Maximum exposure to compromised packages | A minimum period before adopting |

## Professional judgment

Assume one of your dependencies will be compromised and design to respond fast: know where every component lives, be able to block a version across the organization and rebuild from a known state.

Progress in levels. Inventory first, because without it you cannot even assess impact; then pinning references; finally, provenance and mandatory verification. SLSA gives you a language to set realistic targets per team and measure progress.

Remember that every control has an enforcement point. An SBOM nobody queries, a signature nobody verifies or a *lockfile* the CI ignores is decoration. Always ask where each guarantee is checked and what happens when it fails.

## Checklist

- [ ] Every build generates a CycloneDX or SPDX SBOM stored with the artifact.
- [ ] CI actions are pinned by SHA and images by digest.
- [ ] CI installs honoring the *lockfile* and with a minimum period for new versions.
- [ ] Artifacts are built on ephemeral runners with SLSA provenance.
- [ ] Deployment verifies signature and provenance before admitting an image.

:::callout[Key idea]{type="key"}
You cannot defend what you do not know you run: generate an SBOM on every build, pin dependencies and actions by hash, build on platforms that produce SLSA provenance and verify the signature before deploying.
:::
