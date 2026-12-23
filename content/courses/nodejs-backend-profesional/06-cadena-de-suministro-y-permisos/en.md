---
title: npm supply chain security and the Node.js permission model
slug: supply-chain-and-permissions
objective: Evaluate npm dependency risk and apply lockfiles, release cooldowns, and the Node.js permission model.
minutes: 50
---

## The real-world situation

Sofía is the technical lead of a fintech with twelve Node.js services. One Tuesday at 9:00 an alert arrives from the security vendor: a patch version of a transitive dependency, published six hours earlier, contains a `postinstall` script that reads `~/.npmrc`, environment variables and cloud credential files, sends them to an external server and, with the stolen tokens, publishes infected versions of other packages. It is the same worm pattern the ecosystem suffered with Shai-Hulud in 2025 and with the Mini Shai-Hulud campaign, which compromised TanStack packages in May 2026.

None of the services depends on that package directly, but three include it through other libraries. Sofía needs fast answers to three questions: which services installed that version? Did the script run in CI or in production? Which credentials could it read? And, above all, what must change so that next time the answer is "none" instead of "we don't know"?

## The concept

A typical Node.js service runs more third-party code than its own: hundreds of transitive packages, each with maintainers, publishing tokens and install scripts. The **supply chain** is that whole path, from the maintainer's repository to the production container, and every link is an attack surface. Defense is organized in layers:

| Layer | Control | What it stops |
|---|---|---|
| Reproducible resolution | Committed lockfile and frozen install (`pnpm install --frozen-lockfile`, `npm ci`) | CI installing versions different from the reviewed ones |
| Release cooldown | `minimumReleaseAge` in pnpm (minutes; pnpm 11 enables 1 day by default) or `min-release-age` in npm (days) | Installing a malicious version before it is detected |
| Install scripts | Since pnpm 10, dependencies run no lifecycle scripts unless explicitly allowed | A `postinstall` stealing credentials |
| Trusted publishing | OIDC *trusted publishing*, signed provenance and staged publishing with 2FA | A stolen token publishing fake versions |
| Continuous analysis | `pnpm audit`, SBOM with `npm sbom`, Socket or Snyk alerts | Known vulnerabilities left unpatched |
| Least-privilege execution | The Node.js permission model and non-root containers | Compromised code reading or sending whatever it wants |

The Node.js **permission model** is enabled with `--permission` and, from then on, the process cannot read or write the file system, spawn child processes, start workers, load native addons or open network connections except for what you grant: `--allow-fs-read`, `--allow-fs-write`, `--allow-child-process`, `--allow-worker`, `--allow-addons` and, since Node.js 25, `--allow-net`. At runtime you can check `process.permission.has('fs.read', '/app')`. The official documentation stresses an important nuance: it is not a security boundary against malicious code, but a defense-in-depth layer that reduces the damage from a mistake or a compromised dependency.

Release cooldowns work because most malicious packages are detected and removed within hours or a few days. A 7-day window (`minimumReleaseAge: 10080`) is the most common recommendation; in exchange, when an urgent security patch ships, you exempt it from the cooldown explicitly and with documentation.

## Worked example

Sofía starts with the inventory. Because all twelve repositories commit their lockfile, searching every `pnpm-lock.yaml` for the affected version answers the first question in ten minutes: three services reference it, but only one installed it, the only one whose CI ran `pnpm install` without `--frozen-lockfile` and had resolved a new version that morning. The other two had `minimumReleaseAge: 10080` and would never have accepted a six-hour-old version.

In the affected service the script never ran: pnpm blocked the `postinstall` because the package was not on the list of dependencies allowed to run scripts. Even so, Sofía applies the full protocol: rotating the secrets the CI job had in its environment, confirming that the team's own packages publish through OIDC *trusted publishing* (no long-lived tokens to steal), and pinning the lockfile to the previous version.

Next comes hardening at runtime. The payments service now starts like this:

```bash
node --permission \
  --allow-fs-read=/app \
  --allow-fs-write=/tmp \
  --allow-net=api.payments.internal,db.internal \
  dist/server.js
```

If a compromised dependency tried to read `/root/.aws` or connect to an unknown domain, the process would throw an `ERR_ACCESS_DENIED` error that telemetry turns into an alert. Finally, the pipeline now generates an SBOM per build and fails on high or critical vulnerabilities.

## Common mistakes and anti-patterns

| Anti-pattern | Risk | Professional alternative |
|---|---|---|
| Ignoring the lockfile or leaving it out of version control | Every build installs a different dependency tree | Lockfile in the repository and frozen installs in CI |
| Letting any dependency run install scripts | A malicious `postinstall` steals credentials | Explicit list of packages allowed to run scripts |
| Upgrading instantly to every new release | Higher exposure to freshly published malicious versions | A 1–7 day cooldown with documented exceptions |
| Publishing packages with long-lived tokens | A stolen token publishes infected versions | OIDC *trusted publishing* and provenance |
| Treating `--permission` as a sandbox | False sense of safety against malicious code | Use it as defense in depth alongside non-root containers |
| Production secrets available during `install` | Any script can read them | Install without secrets and mount them only at runtime |

## Professional judgment

Every dependency is a trust decision you make on behalf of your users. Before adding a package, ask whether the problem it solves justifies its transitive tree, who maintains it and how often it publishes. Many small utilities can now be replaced by native Node.js APIs: `fetch`, `node:test`, `util.parseArgs`, `Temporal` or built-in *type stripping*.

Design assuming some dependency will be compromised. The professional question is not "how do I stop every attack?" but "how much damage can a malicious package do here, and how long until I know?". Lockfiles, cooldowns, blocked scripts and minimal permissions reduce that damage; SBOMs and alerts reduce response time.

Balance security and speed with explicit rules: a default cooldown, a documented procedure for urgent patches, and periodic reviews of dependencies nobody uses. Security that depends on one person's memory fails the day that person is on vacation.

## Checklist

- [ ] Every repository commits its lockfile and CI installs in frozen mode.
- [ ] A release cooldown is configured, with documented exceptions.
- [ ] Only authorized dependencies can run install scripts.
- [ ] My packages publish through *trusted publishing*, without long-lived tokens.
- [ ] Critical services start with `--permission` and minimal grants.

:::callout[Key idea]{type="key"}
Assume some dependency will be compromised and limit the damage in layers: frozen lockfile, release cooldown, blocked scripts, OIDC publishing, and a process that can only touch what it needs.
:::
