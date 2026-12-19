---
title: Software supply chain, SBOM and SLSA v1.2
slug: software-supply-chain-and-slsa
objective: Design supply chain controls using SBOMs, pinned SHA digests, SLSA v1.2 and artifact signing against OWASP A03:2025.
minutes: 45
---

## OWASP A03:2025: risk starts before production

In the **OWASP Top 10:2025** (November 2025), **A03:2025 — Software Supply Chain Failures** elevated attacks on transitive dependencies, hijacked CI actions, poisoned base images and tampered build pipelines into a top-three category. Clean application code still ships malware if an upstream tag is repointed or a build step injects code.

## Immutable pinning by SHA digest

Tags (`@v4`, `:24-alpine`, `@main`) are mutable pointers: anyone who compromises the upstream repository can move them to a malicious commit without touching your config file. Defense requires cryptographic pinning and strict lockfiles:

- **GitHub Actions:** reference every action by its **full 40-character commit SHA** with a human-readable version comment, and let Dependabot or Renovate open update PRs.
- **Base images:** pin the `@sha256:...` digest in your `Dockerfile` so every build consumes the exact same bytes.
- **Dependencies:** commit the lockfile and run `pnpm install --frozen-lockfile` in CI so unexpected graph changes fail the build.

## SBOM: a verifiable component inventory

An **SBOM** (*Software Bill of Materials*) is a machine-readable inventory of all direct and transitive dependencies, versions, licenses and hashes. Without it, answering "where does this zero-day run?" takes manual repo hunting.

| Standard | Maintained by | Primary strength |
|---|---|---|
| **CycloneDX** | OWASP | Security focus, native VEX vulnerability linkage and compact schema |
| **SPDX** | Linux Foundation (ISO/IEC 5962) | Legal compliance, license provenance and enterprise governance |

Generate the SBOM **during the build** from the actual artifact and attach it as a signed attestation; a static SBOM checked into Git goes stale on the first upgrade.

## SLSA v1.2: Build Track and the normative Source Track

**SLSA v1.2** (approved late 2025) formalizes two complementary tracks proving integrity from repository to final artifact:

| Track and level | Practical guarantee |
|---|---|
| **Build L1** | Automated build process that outputs provenance metadata |
| **Build L2** | Hosted build service generating **signed provenance** resistant to tampering |
| **Build L3** | Hardened, isolated ephemeral build platform isolating signing keys from user-controlled steps |
| **Source L1–L2** | Version-controlled source (**L1**) plus immutable history without force-push and verified identity (**L2**) |
| **Source L3** | Enforced **two-party review** with tamper-resistant bypass prevention backed by signed attestations |

Promoting the **Source Track** to normative status in SLSA v1.2 closes the pre-build gap: a hardened build pipeline cannot save you if unreviewed malicious code was merged into `main`.

## Cryptographic signing and deploy-time verification

With **Sigstore (Cosign + Fulcio + Rekor)**, CI signs artifacts without storing long-lived private keys: it exchanges its OIDC token for an ephemeral certificate bound to the exact workflow identity, signs the image digest and records the proof in the Rekor transparency log.

```yaml
permissions:
  contents: read
  id-token: write
  attestations: write
steps:
  - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
  - uses: actions/attest-build-provenance@1c608d11d69870c2092266b3f9a6f3abbf170022 # v2.2.0
    with:
      subject-name: ghcr.io/org/payments-api
      subject-digest: ${{ steps.build.outputs.digest }}
```

## Common antipatterns

- ✗ **Pinning actions with `@v4` or images with `:latest`** → ✓ Pin full commit SHAs and `@sha256:...` digests.
- ✗ **Signing images without enforcing verification on deploy** → ✓ Enforce signature and OIDC workflow identity checks in the cluster admission controller.
- ✗ **Maintaining a manual annual SBOM** → ✓ Emit a signed CycloneDX or SPDX SBOM in every CI build.

:::callout[Signing without verification blocks nothing]{type="warning"}
Cryptographic signatures and SLSA provenance only protect production when your deployment gate (such as Kyverno or Policy Controller) rejects any image whose digest, signature or workflow identity violates policy.
:::
