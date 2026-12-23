---
title: Passkeys and NIST SP 800-63B-4 modernization
slug: passkeys-and-nist-800-63b
objective: Evaluate and modernize an authentication policy with Passkeys and NIST SP 800-63B-4 to replace legacy controls with phishing-resistant factors.
minutes: 50
---

## The real-world situation

Silvia runs identity and access at FinLedger, an accounting platform for businesses. The current policy requires 8-character passwords with an uppercase letter, a number and a symbol, a mandatory change every 90 days, three security questions and an SMS code as the second factor. Users hate it: 30% of support tickets are password resets, and many use predictable variants like `Summer2026!`, `Autumn2026!`.

Last month, a phishing campaign with a real-time proxy spoofed the sign-in page. Users typed their password and SMS code into the fake page, and the attacker relayed them instantly to the real one. Twelve finance administrator accounts were compromised despite having "two factors". Leadership asks what failed, whether the policy met the standards and what needs to change.

## The concept

**NIST SP 800-63B-4.** Published in final form in July 2025, it is the most widely used reference for authentication requirements. It defines three **assurance levels** (AAL1 to AAL3) and updates several rules that many policies still break:

| Old practice | What 800-63B-4 says |
|---|---|
| Minimum 8 characters with complexity | Minimum 15 characters when the password is the only factor (8 as part of MFA) and no composition rules |
| Change every 90 days | No periodic expiry; change only on evidence of compromise |
| Security questions | Not allowed as an authentication method |
| Blocking password paste | Allow paste and password managers |
| No breach checks | Compare against lists of common or breached passwords |

In addition, at AAL2 the verifier must **offer at least one phishing-resistant option**. SMS or voice codes remain a restricted authenticator: they can be used, but with documented risks.

**Why traditional MFA falls to phishing.** An SMS or authenticator app code is a secret the user can type into any page. A real-time phishing proxy (*adversary-in-the-middle*) asks for it and relays it before it expires. The second factor exists, but the user hands it over.

**Passkeys.** They are FIDO2/WebAuthn credentials: a key pair whose private key never leaves the user's device or password manager. The browser **binds each credential to the domain** where it was registered: on `finledger-login.com` the `finledger.com` credential simply does not exist, so there is nothing to hand over. That is why they are **phishing-resistant**. They can be device-bound (hardware keys) or synced across the user's devices through their provider; version 4 of the guidance incorporates syncable authenticators.

**The weak link: recovery.** A system with *passkeys* that still allows account recovery through SMS or a security question inherits the weakness of the weakest method. Recovery must be at least as strong as sign-in.

## Worked example

Silvia presents a three-phase plan.

**Phase 1, remove useless friction:** composition rules and the 90-day expiry are dropped, the minimum rises to 15 characters for password-only users, paste is allowed, every new password is checked against a breached list and security questions are retired.

**Phase 2, passkeys for everyone:** after each successful sign-in, the app offers to create a *passkey* in one step. Password and authenticator app remain as alternatives, but SMS is no longer offered to new accounts.

**Phase 3, critical profiles:** administrators and users with payment permissions must use phishing-resistant *passkeys*, with device-bound hardware keys for those who approve transfers, and register at least two so they are not locked out.

Recovery is redesigned: a second *passkey* or single-use recovery codes are used; if all are lost, identity is verified through an assisted process and a waiting period applies before new credentials can be added.

Six months later, 58% of active users sign in with a *passkey*, reset tickets have dropped by 40% and a new proxy phishing attempt compromises no critical-profile account: on the fake page there is no credential to use.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Mandatory periodic rotation | Predictable passwords | Change only on evidence of compromise |
| Composition rules | Passwords hard to remember and easy to guess | Minimum length and breached list |
| Believing any MFA stops phishing | Codes handed over in real time | Phishing-resistant authenticators |
| Recovery through SMS or questions | The attacker comes in through the back door | Recovery as strong as sign-in |
| Forcing *passkeys* overnight | Mass lockouts and swamped support | Gradual adoption with alternatives |

## Professional judgment

Review the authentication policy as a complete system: enrollment, sign-in, recovery and support. Real security is set by the weakest path, and it is almost always recovery or the help desk.

What annoys users does not always protect them. Forced rotation and composition rules create predictable patterns; length and breach checks protect more with less friction. Current standards already recognize this.

Prioritize phishing resistance where the impact is highest: administrators, finance and access to sensitive data. *Passkeys* make the secure option also the most convenient one, and that is the best way to drive adoption.

## Checklist

- [ ] The policy requires no periodic rotation and no composition rules.
- [ ] Single-factor passwords have at least 15 characters and are checked against breached lists.
- [ ] At least one phishing-resistant authenticator is offered.
- [ ] Critical profiles must use *passkeys* and have more than one registered.
- [ ] Account recovery is not weaker than sign-in.

:::callout[Key idea]{type="key"}
Align the policy with NIST SP 800-63B-4: length and breached lists instead of complexity and expiry, no security questions, and phishing-resistant *passkeys*, mandatory for critical profiles and with recovery as strong as sign-in.
:::
