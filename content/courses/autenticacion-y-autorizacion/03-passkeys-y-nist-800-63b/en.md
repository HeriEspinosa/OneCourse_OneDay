---
title: Passkeys and NIST SP 800-63B-4 modernization
slug: passkeys-and-nist-800-63b
objective: Evaluate and modernize an authentication policy with Passkeys and NIST SP 800-63B-4 to replace legacy controls with phishing-resistant factors.
minutes: 45
---

## What changed in NIST SP 800-63B-4 (July 2025)

The final release of **NIST SP 800-63B-4**, published on **July 31, 2025**, codifies what years of incident telemetry proved: legacy password theatre burdens users without stopping modern phishing or credential stuffing.

Its core modernization mandates are unambiguous:

- **Real minimum length:** **15 characters** for password-only authentication (AAL1) and **8 characters** when combined with MFA (AAL2). Support at least 64 characters, spaces, Unicode, and **allow pasting** from password managers.
- **End of counterproductive rules:** prohibits arbitrary composition checks (forced uppercase, digit, symbol), **periodic forced password rotation** (change only upon evidence of compromise), password hints, and knowledge-based security questions.
- **Breached-credential screening:** reject new passwords matching known breach corpuses, common dictionaries, repetitive patterns, or service-specific terms.
- **Phishing resistance:** AAL2 deployments must offer at least one phishing-resistant authenticator (WebAuthn/FIDO2); AAL3 requires hardware-bound, validated cryptographic authenticators.

## How Passkeys defeat phishing and AiTM proxies

SMS codes and TOTP tokens fail against Adversary-in-the-Middle (AiTM) reverse proxies: victims enter valid codes on a fake domain and attackers replay them in milliseconds. **Passkeys** (**FIDO2 / WebAuthn**) break that attack chain with origin-bound asymmetric cryptography:

1. During registration, the authenticator generates a unique key pair bound to the **Relying Party ID** (`rpId`, such as `app.finledger.com`) and sends only the public key to the server.
2. During authentication, the server issues a single-use random `challenge` (≥ 16 bytes). The browser embeds the real TLS `origin` inside `clientDataJSON`, and the authenticator signs the assertion after local user verification (biometrics or device PIN that never leaves the device).
3. On a lookalike domain (`app-finledger.com`), the browser refuses to match credentials, and the server rejects any mismatch in `origin`, `rpIdHash`, signature, or `challenge`.

```json
{
  "rpId": "app.finledger.com",
  "userVerification": "required",
  "challenge": "Base64URL(32_random_single_use_bytes)"
}
```

## Authenticator comparison and NIST AAL levels

| Authenticator | Phishing / AiTM resistant | NIST AAL level | Recommended scope |
|---|---|---|---|
| Password only (≥ 15 chars + breach check) | No | AAL1 | Low-risk services or initial transition |
| Password (≥ 8 chars) + TOTP / SMS | No | Baseline AAL2 (SMS restricted) | Temporary bridge toward FIDO2 |
| Synced Passkey (OS / platform manager) | Yes | Phishing-resistant AAL2 | Recommended default for standard users |
| Hardware-bound FIDO2 key (FIPS) | Yes | AAL3 | Admin accounts, treasury, and production access |

## Safe migration and recovery without security downgrades

- ✗ **Rolling out Passkeys while keeping SMS or security questions as instant recovery:** attackers bypass the Passkey and exploit the weakest fallback (downgrade attack).
- ✓ **Encourage two or more Passkeys per account** (synced passkey plus backup security key), issue high-entropy single-use recovery codes stored hashed, and retain **Argon2id** hashing for legacy passwords throughout migration.

:::callout[Account recovery sets your true security floor]{type="warning"}
An account protected by Passkeys loses its phishing resistance if anyone can reset access through security questions or an unprotected SMS fallback. Engineer recovery at the same assurance level as primary sign-in.
:::
