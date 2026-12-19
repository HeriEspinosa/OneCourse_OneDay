---
title: Offline-first and mobile security (OWASP MASVS)
slug: offline-first-and-mobile-security
objective: Design encrypted mobile storage, idempotent offline queues, and OWASP MASVS v2 controls for unreliable networks.
minutes: 50
---

## Designing for unreliable networks

On mobile devices, dropping signal inside an elevator, tunnel, or Wi-Fi-to-5G handoff is routine, not an edge case. An **offline-first** app serves reads immediately from local cache and records user writes into a persistent **mutation queue** (*outbox*) before touching the network.

Every queued mutation must carry an **`idempotencyKey`** (a UUID created when the user commits the action). If a request drops right after the server processed it and the device retries once back online, the backend recognizes the key, avoids duplicating orders or charges, and returns a safe success equivalent (`already_applied`).

### Retries, dead-letter handling, and conflicts

- **Transient errors** (offline, timeout, HTTP `5xx`, or `429`): retry using **capped exponential backoff** (`base * 2^(attempts - 1)` capped at `maxBackoffMs`) and honor `nextAttemptAtMs` to protect both battery and backend capacity.
- **Terminal errors** (HTTP `400`/`422` validation failures or reaching `maxAttempts`): move the item to a **dead-letter queue** and surface an actionable recovery option to the user.
- **Concurrent conflicts**: Last-Write-Wins works for simple user preferences, while shared records need optimistic concurrency with versions or `ETag` (`If-Match` → `409 Conflict`) or commutative delta operations.

## Local storage: speed versus confidentiality

| Layer | Performance | Encryption & backing | Intended use |
|---|---|---|---|
| **`AsyncStorage`** | Async, slow serialization | Plaintext on disk | Avoid for sensitive data or heavy reads/writes |
| **`react-native-mmkv`** | Synchronous via JSI/C++, high throughput | Unencrypted by default; supports `encryptionKey` | Feed cache, UI state, and offline outbox (encrypted if storing PII) |
| **`expo-secure-store` / Keychain** | Slow, ~2 KB practical limit | **iOS Keychain** and **Android Keystore** (hardware-backed when available) | Refresh tokens, credentials, and the MMKV master key |

The **hybrid pattern** achieves both speed and compliance: generate a cryptographic key via `expo-crypto`, store it in `expo-secure-store` with `WHEN_PASSCODE_SET_THIS_DEVICE_ONLY` (preventing unencrypted cloud backup leakage), and pass it into `MMKV`. For fintech or healthcare flows, bind key release to OS biometrics (`requireAuthentication: true`).

```ts
// MASVS-STORAGE hybrid pattern: Keychain/Keystore master key + encrypted MMKV
const key = await getOrCreateMasterKeyInSecureStore();
export const encryptedStorage = new MMKV({ id: 'offline-outbox', encryptionKey: key });
```

## Core OWASP MASVS v2 controls

- **`MASVS-STORAGE`:** zero plaintext tokens or PII on disk, and **never** store secrets in `EXPO_PUBLIC_*` variables—they are embedded verbatim inside the JS/Hermes bundle.
- **`MASVS-CRYPTO`:** rely on native crypto primitives (`expo-crypto`), never hand-rolled JavaScript cryptography.
- **`MASVS-NETWORK`:** enforce strict HTTPS/TLS (iOS ATS, Android Network Security Config); reserve certificate pinning for high-risk apps with automated pin rotation.
- **`MASVS-PLATFORM` and `MASVS-RESILIENCE`:** validate deep-link schemes, hosts, and parameters before triggering actions; treat root/jailbreak checks as defense in depth while keeping real authorization strictly on the server.

## Common antipatterns

- ✗ **Storing refresh tokens in `AsyncStorage` or unencrypted MMKV**. ✓ Keep them in `expo-secure-store` paired with server-side refresh rotation.
- ✗ **Retrying HTTP `422` forever or duplicating writes on double taps**. ✓ Deduplicate by `idempotencyKey` and separate retryable errors from fatal ones.

:::callout[Watch out for EXPO_PUBLIC_*]{type="warning"}
Every `EXPO_PUBLIC_*` variable is compiled in plaintext into the bundle shipped to user devices. Use it exclusively for public endpoints or client-safe identifiers (such as telemetry DSNs), never for private keys or privileged API secrets.
:::
