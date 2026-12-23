---
title: Dependencies, errors and logging
slug: dependencies-errors-and-logging
objective: Apply supply chain controls, handle errors without failing open, and log and alert on security events.
minutes: 50
---

## The real-world situation

The annual audit of a payments API finds four problems: 1,200 unreviewed dependencies, including a package whose name is almost identical to a popular one; full stack traces with internal paths in error responses; a permissions service that, when it does not respond, lets every operation through; and logs that store session tokens but not denied access. Nobody noticed an enumeration attack that lasted three weeks. You are asked to fix the causes, not just the symptoms.

## The concept

These four areas cover five categories of the OWASP Top 10:2025: A02, A03, A08, A09, and A10.

**A03: software supply chain.** Your application runs code from hundreds of people you do not know. The basic measures:

- **A committed lockfile** and reproducible installs with `pnpm install --frozen-lockfile` or `npm ci`.
- **Review before adding:** exact name, publisher, repository, and activity. Typosquatting publishes malicious packages with nearly identical names.
- **Install scripts under control.** pnpm 10 no longer runs dependencies' install scripts by default; only those of explicitly allowed dependencies run.
- **Update continuously** with Dependabot or Renovate, and audit with `pnpm audit`, with a clear policy for critical issues.
- **An SBOM** to know within minutes which applications use a compromised version.

**A08: integrity.** Verify that what you run has not been altered: package and image signatures, **Subresource Integrity** (`integrity`) for CDN scripts, and never deserializing untrusted data into objects with behavior.

**A02: security misconfiguration.** Debug mode, detailed stack traces, default credentials, unnecessary exposed services, or headers that reveal versions. Production configuration is defined as code and reviewed as such.

**A10: mishandling of exceptional conditions**, new in 2025. It covers errors that leave the system in an insecure state:

- **Fail closed:** if the permissions check fails, deny.
- **All or nothing transactions:** an exception halfway through a transfer rolls everything back.
- **Release resources** in `finally` blocks, and do not swallow exceptions with empty `catch` blocks.
- **Generic messages** for the user, with a correlation id, and the details in the log.

**A09: logging and alerting.** Log the events that let you detect and investigate an attack: failed sign-ins, denied access, permission and configuration changes, and suspicious validation errors. **Never** log passwords, tokens, or full card numbers. Above all, define **alerts**: a log nobody looks at detects nothing.

## Worked example

**Step 1. Dependencies.** The suspicious package is removed, Dependabot is enabled with weekly grouping, and CI fails if `pnpm audit` finds critical vulnerabilities with a fix available.

**Step 2. Configuration.** Production responds with generic errors and an id. Stack traces go only to the logging system.

**Step 3. Fail closed.** If the permissions service does not respond within 300 ms, the operation is denied with a retry message, and an alert is raised.

**Step 4. Logging.** Tokens are removed from the logs with a sensitive-field filter, and security events are added with user, IP, resource, and correlation id.

**Step 5. Alerts.** More than 50 403 responses for the same user within five minutes raise an alert. In the next test, the enumeration attempt is detected in four minutes.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Installing without a lockfile | Different versions per environment | A lockfile and frozen installs |
| Adding packages without review | Suspicious names or no history | Review before adding |
| Stack traces in responses | Internal paths visible | A generic message with an id |
| Failing open | Errors that grant access | Deny when in doubt |
| Empty `catch` blocks | Silent failures | Handle, roll back, and log |
| Secrets in logs | Tokens visible in the logging system | A sensitive-field filter |

## Professional judgment

- **Every dependency is code you run.** Add it with the same care as your own code.
- **Errors are part of the design.** Decide what happens when something fails before it fails.
- **Log to investigate, alert to detect.** They are two different goals, and you need both.
- **Measure time to detection.** An attack found within minutes causes far less damage than one discovered only after several weeks.

## Checklist

- [ ] The lockfile is committed, and installs are reproducible.
- [ ] Dependencies are reviewed, updated, and audited continuously.
- [ ] Production shows no stack traces or debug configuration.
- [ ] Security checks fail closed.
- [ ] Security events are logged without sensitive data.
- [ ] There are alerts for suspicious patterns.

:::callout[Key idea]{type="key"}
Security does not end with your code: it includes the dependencies you install, the configuration you deploy with, what happens when something fails, and what you log. Pinning and reviewing dependencies, failing closed, and alerting on security events close those doors.
:::
