---
title: Semantic versioning and releases
slug: semantic-versioning-and-releases
objective: Calculate the next semantic version from Conventional Commits and publish images with traceable tags.
minutes: 50
---

## The real-world situation

The fintech's API has 30 customers integrating with it. Versions are decided by hand in a meeting, images are tagged as `latest` or `prod`, and last week a change that removed a field from the response was published as `1.5.0`: several customers broke without warning. Nobody knew which commits each image contained. You are asked for an automatic, predictable, traceable release process.

## The concept

**Semantic versioning (SemVer).** A `MAJOR.MINOR.PATCH` version communicates the impact of the change:

| Part | When it goes up | What users expect |
|---|---|---|
| MAJOR (`2.0.0`) | Incompatible changes | To review and adapt their integration |
| MINOR (`1.5.0`) | New compatible functionality | To update with no changes |
| PATCH (`1.4.3`) | Compatible fixes | To update with no changes |

When one part goes up, the parts to its right reset to zero. `0.x` versions signal an API that is not stable yet.

**Conventional Commits.** If every commit message declares its type, the version can be calculated without meetings:

```text
feat(cart): add coupons
fix(api): handle empty cart
feat(api)!: remove v1 endpoints

refactor: split config

BREAKING CHANGE: config moved to config/app.yaml
```

`feat` bumps the minor version; `fix` and `perf`, the patch; a `!` before the colon or a `BREAKING CHANGE:` line bumps the major. Types such as `docs`, `chore`, `ci`, or `test` do not publish a version. The highest level among the commits since the last release applies. Tools such as **semantic-release** or **release-please** automate the calculation, the changelog, and the git tag; in your practice you will implement the calculation.

**Validating messages.** For the calculation to be reliable, messages are checked: with a commit hook, such as **commitlint**, or by validating the Pull Request title when it is squash-merged.

**Traceable image tags.** The same image can carry several tags:

- `1.5.0`: the exact version, which is **never reused**.
- `1.5` and `1`: moving tags that point to the latest in that line, useful for consumers who accept compatible updates.
- `sha-3f9c2a1`: the commit it came from, for traceability.

Production is deployed by **digest**. Tags are names for humans; the digest is the real identity. Many registries let you mark tags as **immutable** so nobody can reassign `1.5.0`.

**A complete release.** Calculate the version, generate the changelog, create the git tag, build and publish the image with its tags, SBOM, and provenance, and announce incompatible changes with a migration guide.

**Pre-release versions.** Before publishing a major version, you can distribute pre-release versions, such as `2.0.0-rc.1`, which SemVer orders before `2.0.0`. They let some customers try the incompatible change in their test environments without anyone receiving it by surprise. Once the pre-release is considered stable, the final version is published with the same content.

## Worked example

**Step 1. Convention.** The team adopts Conventional Commits and validates the title of each Pull Request, which is squash-merged.

**Step 2. Calculation.** Since `1.4.2` there are three commits: `fix(api): handle empty cart`, `feat(cart): add coupons`, and `docs: update readme`. The highest level is minor, so the version is `1.5.0`.

**Step 3. Incompatible change.** Removing the field from the response is marked as `feat(api)!:` and produces `2.0.0`, with a migration guide for customers.

**Step 4. Tags.** The image is published as `2.0.0`, `2.0`, `2`, and `sha-3f9c2a1`, with immutable tags for the exact versions.

**Step 5. Result.** No customer receives an incompatible change in a minor version again, and any image in production can be traced back to its commit and changelog.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Incompatible changes in minor versions | Customers broken without warning | Mark with `!` or `BREAKING CHANGE:` |
| Versions decided by hand | Debates and inconsistent criteria | Automatic calculation from commits |
| Unformatted messages | The calculation ignores changes | Validate messages or PR titles |
| Deploying `latest` | Nobody knows which version is running | Deploy by digest |
| Reusing an exact tag | Two different images with the same name | Immutable tags |
| A hand-written changelog | Forgotten changes | Generate it from the commits |

## Professional judgment

- **The version is a contract.** It tells your consumers how risky it is to update.
- **Automate the mechanical parts.** The calculation, the changelog, and the tags do not need meetings.
- **Incompatible changes get announced.** A major version comes with a migration guide and, if possible, a period where both versions coexist.
- **End-to-end traceability.** From the digest in production to the commit, the Pull Request, and the changelog.

## Checklist

- [ ] Commits or PR titles follow Conventional Commits and are validated.
- [ ] The version is calculated automatically.
- [ ] Incompatible changes bump the major version.
- [ ] Exact versions are immutable tags.
- [ ] Each image carries a tag with its commit.
- [ ] The changelog is generated on every release.

:::callout[Key idea]{type="key"}
With Conventional Commits, the semantic version calculates itself: `fix` bumps the patch, `feat` the minor, and an incompatible change the major. Images are published with immutable, traceable tags, and production is deployed by digest.
:::
