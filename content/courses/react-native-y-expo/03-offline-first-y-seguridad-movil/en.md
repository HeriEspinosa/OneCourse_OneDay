---
title: Offline-first and mobile security (OWASP MASVS)
slug: offline-first-and-mobile-security
objective: Implement an idempotent offline mutation queue with exponential backoff and a dead-letter queue, persisted in encrypted local storage.
minutes: 55
---

## The real-world situation

You are a mobile developer at an industrial maintenance company with 1,200 field technicians. Technicians close work orders from basements, underground parking lots, and warehouses with no signal. Last month there were two incidents: **37 work orders were billed twice** because the app retried requests the server had already processed, and an audit found the technicians' refresh token in plain text inside the app's storage. Leadership asks you to make the app work offline, never duplicate an operation, and pass the next security audit based on **OWASP MASVS**.

## The concept

An **offline-first** app assumes the network is unreliable and designs for it:

1. **Reads** come from a local cache immediately and refresh when the network is back.
2. **Writes** do not go straight to the API: they are stored in a **persistent mutation queue** (an *outbox*) and sent when connectivity returns.
3. **Every mutation carries an `idempotencyKey`**, a UUID generated when the person confirms the action. If the connection drops right after the server processed the request, the retry arrives with the same key and the server answers `already_applied` instead of charging again.

When syncing, every response is classified:

| Response | Type | Action |
|---|---|---|
| No network, timeout, HTTP `5xx` or `429` | Transient | Retry with **capped exponential backoff** |
| HTTP `400` or `422` validation error | Permanent | Move to the **dead-letter queue** and ask the person to fix it |
| Maximum attempts reached | Permanent | Dead-letter with reason `max_attempts_exceeded` |
| `200` or `already_applied` | Success | Remove from the queue |

Backoff is computed as `min(base × 2^(attempts − 1), max)`. With a 2 s base and a 60 s cap, retries wait 2, 4, 8, 16, 32, and 60 s: the app neither drains the battery nor floods the server when the whole fleet regains coverage at once.

The other half of the concept is **where** that queue lives. MASVS-STORAGE requires that no sensitive data stays in plain text on the device:

| Layer | Performance | Protection | Correct use |
|---|---|---|---|
| `AsyncStorage` | Asynchronous and slow at volume | Plain text | Non-sensitive preferences |
| `react-native-mmkv` v4 | Synchronous through JSI, very fast | Optional encryption with `encryptionKey` | Cache, UI state, and the offline queue (encrypted when it holds personal data) |
| `expo-secure-store` | Slow, for small values | iOS Keychain and Android Keystore | Tokens and the MMKV master key |

## Worked example

**Step 1. Open the queue in encrypted storage.** The encryption key is generated once with system randomness and stored in the Keychain or Keystore; MMKV only receives it in memory:

```ts
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { createMMKV } from 'react-native-mmkv';

const KEY_NAME = 'outbox-encryption-key';

async function getOrCreateStorageKey(): Promise<string> {
  const existing = await SecureStore.getItemAsync(KEY_NAME);
  if (existing) return existing;
  const bytes = Crypto.getRandomBytes(16);
  const key = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  await SecureStore.setItemAsync(KEY_NAME, key, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
  return key;
}

export async function openOutbox() {
  const encryptionKey = await getOrCreateStorageKey();
  return createMMKV({ id: 'offline-outbox', encryptionKey, encryptionType: 'AES-256' });
}
```

In version 4 of `react-native-mmkv`, instances are created with `createMMKV()` (no longer `new MMKV()`), and deleting a key is called `remove()`.

**Step 2. Enqueue with an idempotency key.** When the technician taps "Close order", the app stores `{ idempotencyKey: Crypto.randomUUID(), type: 'close_order', payload, attempts: 0, nextAttemptAtMs: now }` and shows the order as "waiting to sync".

**Step 3. Sync when the network returns.** A connectivity listener triggers `flush`. For each due item, the app sends the request with an `Idempotency-Key` header, classifies the response, and rebuilds the queue: successes leave, permanent failures go to the dead-letter queue, and transient ones get their next `nextAttemptAtMs`. This is the logic you will implement in the practice as a pure function.

**Step 4. Close the loop on the server.** The API stores each processed `idempotencyKey` for at least 24 hours along with its response, and returns that same response when the key repeats.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Generating the `idempotencyKey` on every retry | Server-side duplicates despite "having idempotency" | Generate it once, when the action is confirmed, and persist it with the mutation |
| Retrying a `422` in a loop | Items that never leave the queue and battery drain | Classify permanent errors and move them to a visible dead-letter queue with a reason |
| Storing the refresh token in `AsyncStorage` or unencrypted MMKV | A backup or a rooted device exposes the token | Store it in `expo-secure-store` and rotate it on the server |
| Putting secrets in `EXPO_PUBLIC_*` variables | The value shows up when the bundle is inspected | Those variables are public: secrets stay on the server |
| Rolling your own crypto in JavaScript | Homemade algorithms, keys derived from constants | Use native APIs (`expo-crypto`, Keychain, and Keystore) |
| Retrying the whole fleet at the same pace | Traffic spikes every 2, 4, and 8 s after an outage | Add random jitter to the backoff in production |

## Professional judgment

- **Not every app needs to be offline-first.** If the app only reads real-time data (stock quotes, for instance), a read cache and clear "offline" messaging are enough. A mutation queue pays off when losing or duplicating a write costs money or trust.
- **Conflicts.** Last-write-wins is fine for personal preferences. For shared data (an order edited by both technician and supervisor), use optimistic versioning (`If-Match` with an `ETag` and a `409` response) or delta mutations.
- **Key accessibility.** `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY` lets the app sync in the background after the first unlock; `WHEN_PASSCODE_SET_THIS_DEVICE_ONLY` with `requireAuthentication` protects more, but the secret disappears if the person removes the device passcode. Choose based on how valuable the data is.
- **MASVS is a checklist, not a product.** It covers storage, cryptography, authentication, network (strict TLS; pinning only with automated rotation), platform (validate deep links), and resilience. Root or jailbreak detection is one more signal; real authorization lives on the server.

## Checklist

- [ ] Every mutation is stored with its `idempotencyKey` before touching the network.
- [ ] The server deduplicates by that key and returns the original response on repeats.
- [ ] Transient errors use capped backoff, and permanent ones go to a visible dead-letter queue.
- [ ] The queue and any cache with personal data are encrypted, and the key lives in the Keychain or Keystore.
- [ ] No token or secret appears in `AsyncStorage`, unencrypted MMKV, or `EXPO_PUBLIC_*`.
- [ ] I reviewed the MASVS-STORAGE, CRYPTO, NETWORK, and PLATFORM controls before the audit.

:::callout[Key idea]{type="key"}
Offline, the app stores the intent, not the effect: every write travels with its idempotency key, is retried with backoff only when the error is transient, and rests encrypted on the device while it waits.
:::
