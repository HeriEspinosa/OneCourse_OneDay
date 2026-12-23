---
title: Passwords and authentication per NIST
slug: passwords-and-authentication
objective: Apply the NIST SP 800-63B-4 and OWASP rules to define password policy, storage and protection.
minutes: 50
---

## The real-world situation

A financial application requires 8-character passwords with an uppercase letter, a number, and a symbol, forces a change every 90 days, and stores them with SHA-256. Support receives hundreds of unlock requests a month, users write their passwords down on paper, and a risk analysis concludes that a database leak would expose nearly every account within hours. You are asked for a modern authentication policy that is both more secure and more convenient.

## The concept

**The rules changed, for the better.** For years the requirement was "at least 8 characters, an uppercase letter, a number, a symbol, and change it every 90 days". The evidence showed that this produces **predictable** passwords, such as `Summer2025!`, written down on paper. The reference guide, **NIST SP 800-63B-4**, published in its final version in 2025, says the opposite:

- **Minimum length of 15 characters** when the password is the only factor, and **8** when it is part of multi-factor authentication.
- Accept at least **64 characters** and every printable character, including spaces and Unicode: **passphrases** are welcome.
- **Do not** impose composition rules or periodic changes; only require a change when there are signs of a leak.
- **Compare** every new password against lists of breached, common, or service-related passwords, and reject them.
- Allow **pasting** and the use of **password managers**.

**How they are stored.** A password is **never** stored in plain text or with reversible encryption: you store its **hash**, computed with a **slow, salted** function designed for passwords. OWASP's guidance recommends **Argon2id** (for example, 19 MiB of memory, 2 iterations, and parallelism of 1); if it is not available, **scrypt**, and for legacy systems, **bcrypt** with a work factor of 10 or more. The **salt** is a random value that differs per user: it defeats precomputed tables and makes two people with the same password have different hashes. SHA-256 or MD5 alone are **not** suitable, because they are fast, and a graphics card tries billions per second. To migrate from one algorithm to another, the hash is recomputed the next time each person signs in.

**The search space.** A 4-digit PIN has 10⁴ = 10,000 combinations. Each extra character **multiplies** the possibilities by the size of the alphabet; that is why length protects more than forced complexity.

**Beyond the password:**

- **Passkeys.** Based on the FIDO2 and WebAuthn standards, they resist phishing because the credential is bound to the real domain, and the server only stores a public key. SMS codes are the weakest second factor.
- **Rate limiting** per account and per IP slows brute force and credential stuffing, which tries passwords leaked from other services.
- **Generic messages**, such as "incorrect email or password", so you do not reveal which accounts exist.
- **Secure sessions:** generate a new id after login and send it in an `HttpOnly`, `Secure`, `SameSite` cookie.
- **Account recovery:** random, single-use tokens with a short expiry, stored as a hash; when the password changes, the other sessions are closed.

## Worked example

**Step 1. Policy.** A minimum of 15 characters without MFA and 8 with MFA, up to 64 characters, no composition rules or expiry, and a check against a list of breached passwords.

**Step 2. Storage.** New hashes use Argon2id; SHA-256 ones are recomputed at the next login and, after six months, the remaining accounts get a mandatory reset.

**Step 3. Second factor.** Passkeys are offered as the main option and an authenticator app as an alternative; SMS is kept only for recovery.

**Step 4. Active defense.** Rate limits per account and per IP, alerts on credential stuffing, and generic error messages.

**Step 5. Result.** Unlock requests drop by 70%, and a database leak no longer exposes the passwords within hours.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Mandatory composition rules | Passwords like `Summer2025!` | Length and a blocklist |
| Expiry every 90 days | Predictable variations | Change only when there are signs of compromise |
| A fast hash with no salt | SHA-256 or MD5 in the table | Argon2id with a salt |
| Messages that reveal accounts | "That account does not exist" | A generic message |
| No attempt limits | Thousands of failed logins | Limits per account and per IP |
| SMS as the only second factor | SIM swap fraud | Passkeys or authenticator apps |

## Professional judgment

- **Security and usability go together.** Inconvenient rules push people toward bad habits.
- **Assume the database will leak.** Storage must withstand that scenario.
- **The future is passwordless.** Passkeys eliminate phishing and reuse.
- **Protect the whole lifecycle.** Sign-up, login, session, and recovery get the same level of rigor.

## Checklist

- [ ] The policy follows NIST SP 800-63B-4: length, no composition rules, no expiry.
- [ ] Passwords are checked against breach lists.
- [ ] They are stored with Argon2id and a per-user salt.
- [ ] There are attempt limits and generic messages.
- [ ] Passkeys or another resistant second factor are offered.
- [ ] The session is regenerated after login, and recovery uses single-use tokens.

:::callout[Key idea]{type="key"}
A modern policy favors length and breached-password lists over forced complexity, stores slow salted hashes, and adds passkeys, attempt limits, and secure recovery. More security does not have to mean more friction.
:::
