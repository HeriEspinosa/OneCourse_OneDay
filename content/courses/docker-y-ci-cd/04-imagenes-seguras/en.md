---
title: Secure images and the supply chain
slug: secure-images-and-supply-chain
objective: Detect bad practices in a Dockerfile and protect the supply chain with scanning, SBOMs, signatures and provenance.
minutes: 50
---

## The real-world situation

Before signing, a banking customer requires the fintech to prove what each deployed image contains, that it has no unfixed critical vulnerabilities, and that nobody can replace it with another one in the registry. Today nobody can answer: there are 60 images, each team uses a different base, some have not been rebuilt for a year, and the internal audit found secrets and processes running as root. You are asked for a process that turns image security into something verifiable.

## The concept

**The supply chain.** Your image is not just your code: it includes a base image, system packages, and hundreds of third-party dependencies. An attacker can get in through any of them. Protecting it has five pieces, applied in the pipeline.

**1. Review the Dockerfile.** A linter catches bad practices before building: untagged images, secrets in `ENV` or `ARG`, `ADD` instead of `COPY`, processes running as root, or badly ordered layers. Tools such as **hadolint** or `docker build --check` do it in seconds. In your practice you will write a linter with rules of this kind.

**2. Start from a minimal, maintained base.** Fewer packages mean fewer vulnerabilities. **Distroless** or **hardened** images reduce the base to the bare essentials. Since December 2025, Docker offers its Docker Hardened Images catalog for free under an open license, with SBOM and provenance included. What matters is not the brand, but that the base is minimal, kept up to date, and rebuilt often.

**3. Scan.** A scanner, such as **Trivy**, **Grype**, or **Docker Scout**, compares the image's packages against databases of known vulnerabilities (CVEs). In CI you define a **policy**, for example blocking the merge if there are critical vulnerabilities with a fix available. Blocking everything with any CVE creates noise and ends up ignored; blocking nothing is useless.

**4. Inventory with an SBOM.** The **SBOM** (Software Bill of Materials) is the list of the image's components and versions, in standard formats such as SPDX or CycloneDX. With BuildKit it is generated at build time:

```bash
docker buildx build --sbom=true --provenance=mode=max -t registry.example.com/api:1.4.3 --push .
```

When a new vulnerability is published, the SBOM lets you answer within minutes which images contain it, instead of checking them one by one.

**5. Sign and attest provenance.** **Provenance** records which commit, pipeline, and steps produced the image; the **SLSA** framework defines levels of assurance. **Signing**, for example with **Sigstore cosign** in keyless mode using the pipeline's OIDC identity, lets the production environment verify, before running an image, that it came from your pipeline and was not altered. On top of that, you deploy by **digest**, not by tag, because a registry tag can be reassigned.

## Worked example

**Step 1. Unify bases.** The 60 images move to three approved minimal bases: Node.js, Python, and a static one for Go.

**Step 2. Linter in CI.** Every Pull Request that touches a Dockerfile goes through the linter. In the first week, 41 warnings are fixed, including 6 secrets in `ENV` that get rotated.

**Step 3. Scanning with a policy.** Trivy blocks the merge if there are critical vulnerabilities with a fix available. A scheduled weekly rebuild picks up the base's patches.

**Step 4. SBOM and provenance.** Every build publishes the image with its SBOM and its provenance attestation.

**Step 5. Verify at deployment.** The cluster only admits images signed by the pipeline and referenced by digest. The banking customer receives the SBOM and the scan report for each version.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Different, unmaintained bases | Images not rebuilt in months | Approved minimal bases and periodic rebuilds |
| Scanning without a policy | Reports nobody reads | Block criticals with a fix available |
| Blocking any CVE | Constant exceptions and noise | A policy by severity and exploitability |
| Not knowing what each image contains | Hours to answer an alert | An SBOM in every build |
| Deploying by tag | Images replaced without notice | Deploy by digest |
| Trusting any image in the registry | Images with no verifiable origin | Signing and verification at deployment |

## Professional judgment

- **Verifiable over trusted.** Every claim about an image should be checkable with an SBOM, a report, or a signature.
- **Policies that get followed.** A strict policy everyone bypasses is worse than a reasonable one that is enforced.
- **Rebuilding is patching.** An image that is never rebuilt piles up vulnerabilities even if your code does not change.
- **Automate in the pipeline.** Reviewing, scanning, signing, and verifying are CI/CD steps, not manual tasks.

## Checklist

- [ ] Dockerfiles go through a linter on every Pull Request.
- [ ] Images start from approved minimal bases.
- [ ] Scanning blocks according to a clear policy.
- [ ] Every build produces an SBOM and provenance.
- [ ] Images are signed, and production verifies the signature.
- [ ] Deployment is by digest, and images are rebuilt periodically.

:::callout[Key idea]{type="key"}
An image's security is demonstrated, not assumed: a reviewed Dockerfile, a minimal base, scanning with a policy, an SBOM, provenance, and a signature verified when deploying by digest. All of it happens in the pipeline, on every build.
:::
