---
title: Passwords and authentication per NIST
slug: passwords-and-authentication
objective: Apply the NIST SP 800-63B-4 and OWASP rules to define password policy, storage and protection.
minutes: 40
---

## The rules changed (for the better)

For years the rule was "at least 8 characters, an uppercase letter, a number, a symbol and change it every 90 days". The evidence showed this produces **predictable** passwords (`Summer2025!`) written down on sticky notes. The reference guidance, **NIST SP 800-63B-4** (final version, 2025), says the opposite:

- A **minimum length of 15 characters** when the password is the only authentication factor, and **8** when it is part of multi-factor authentication.
- Accept passwords of **at least 64 characters** and all printable characters, including spaces and Unicode: **passphrases** are welcome.
- **Do not** impose composition rules (mandatory uppercase, symbols).
- **Do not** force periodic changes; only when there is evidence of compromise.
- **Check** every new password against lists of breached, common or service-specific passwords, and reject matches.
- Allow **pasting** and the use of **password managers**.

## How they are stored

A password is **never** stored in plain text or with reversible encryption: you store its **hash**, computed with a **slow, salted** function designed for passwords. The OWASP guidance (*Password Storage Cheat Sheet*) recommends:

1. **Argon2id** (for example, 19 MiB of memory, 2 iterations, parallelism 1).
2. If unavailable, **scrypt**; for legacy systems, **bcrypt** with a work factor of 10 or more.

The **salt** is a random value unique per user: it defeats precomputed tables and makes two people with the same password have different hashes. `SHA-256` or `MD5` alone are **not** suitable: they are fast, and an attacker with a graphics card tries billions per second.

## Beyond the password

- **Multi-factor authentication.** **Passkeys** (FIDO2/WebAuthn standards) are phishing-resistant because the credential is bound to the real domain. SMS codes are the weakest factor.
- **Rate-limit attempts** per account and per IP to slow brute-force and credential stuffing attacks.
- **Generic messages** ("incorrect email or password") so you do not reveal which accounts exist.

:::callout[The search space grows with length]{type="key"}
A 4-digit PIN has 10⁴ = 10,000 combinations. Each extra character **multiplies** the possibilities; that is why length protects more than forced complexity.
:::

In the practice you will decide real policies and compute search spaces that change on every attempt.
