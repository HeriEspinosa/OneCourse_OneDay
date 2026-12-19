---
title: EAS Build, OTA updates, and app stores
slug: eas-build-ota-and-app-stores
objective: Decide between EAS Update OTA patches and native EAS Build releases while shipping safely to App Store and Google Play.
minutes: 45
---

## Build profiles in `eas.json`

In a production Expo SDK 55+ app, **Expo Go** is only suitable for early prototypes without custom native modules. For daily engineering and reproducible releases, **EAS Build** compiles three distinct profiles in `eas.json`:

- **`development`:** produces a Development Build with `expo-dev-client` bundling your real native modules and connecting to your local Metro server.
- **`preview`:** produces internal binaries (Ad Hoc / TestFlight on iOS, APK or internal track on Android) pointed at the `preview` channel for QA.
- **`production`:** builds signed `.ipa` and `.aab` artifacts with `autoIncrement: true` for build numbers, ready to upload via **`eas submit`** to App Store Connect and Google Play Console.

## Production decision: OTA (`EAS Update`) or native build?

An **Over-The-Air (OTA)** update delivers a fresh JavaScript/Hermes bundle and static assets straight to installed binaries without waiting in store review queues. In Expo SDK 55, `enableBsdiffPatchSupport` also enables binary Hermes bytecode diffs (~75% smaller payloads). Still, the technical and policy boundary is strict:

| Change type | Valid path | Reason |
|---|---|---|
| JS/TS bug fixes, styles, copy, or screens using existing native modules | **OTA (`EAS Update`)** | The binary's native layer is unchanged |
| New native module (`expo-camera`, biometrics, payment SDK) or Expo SDK upgrade | **Native build (`EAS Build` + stores)** | Installed binaries lack the TurboModule and native code |
| Permission changes (`Info.plist` / `AndroidManifest.xml`), entitlements, icon, or splash | **Native build (`EAS Build` + stores)** | Requires regenerating the binary and store review |
| Materially altering core app purpose or bypassing in-app purchase rules | **Forbidden via OTA** | Violates Apple Guideline 2.5.2 and Google Play policies |

### `runtimeVersion` with the `fingerprint` policy

To stop an incompatible OTA bundle from crashing older binaries on launch, always configure the automatic **`@expo/fingerprint`** policy:

```json
{
  "expo": {
    "runtimeVersion": { "policy": "fingerprint" }
  }
}
```

Expo computes a deterministic hash across your native footprint (native dependencies, config plugins, and `app.config.ts`). If only JavaScript changes, the hash matches and `eas update` reaches existing installs; if any native piece changes, the hash shifts and EAS refuses incompatible delivery until a new `EAS Build` ships. Never override `runtimeVersion` manually to force code calling missing native modules onto old binaries.

## Safe rollouts and store compliance

1. **Code signing and staged rollouts:** enable `expo-updates` code signing so devices cryptographically verify bundles before execution, and roll out via `--rollout-percentage` (such as 10% → 50% → 100%) while monitoring Sentry crash-free rates.
2. **App Store and Google Play readiness:** keep `PrivacyInfo.xcprivacy` (iOS Privacy Manifest), Google Play **Data Safety** disclosures, and active reviewer demo credentials current. Always smoke-test the signed binary in TestFlight and Google Play internal/closed testing before promoting to production.

## Common antipatterns

- ✗ **Coupling an urgent JS hotfix with a native module addition in one release**. ✓ Ship the JS fix cleanly on the current fingerprint via OTA, and isolate the native feature in a dedicated store build.
- ✗ **Pushing an OTA straight to 100% without `preview` validation or staged rollout**. ✓ Verify on `preview`, ramp percentages gradually, and keep fast rollback ready.

:::callout[The fingerprint rule of thumb]{type="tip"}
Automate fingerprint comparison in CI or EAS Workflows: when the hash matches production binaries, trigger a staged `eas update`; when it changes, trigger `eas build` and route the new binary to TestFlight and Google Play Internal Testing automatically.
:::
