---
title: EAS Build, OTA updates, and app stores
slug: eas-build-ota-and-app-stores
objective: Decide between EAS Update OTA updates and native EAS Build and Submit releases, shipping gradually to the App Store and Google Play.
minutes: 55
---

## The real-world situation

You are the release manager for a fashion retailer's app with 2.1 million users. It is Black Friday week. On Monday morning, version 5.3.0 has been out for three days and crash-free sessions have dropped from 99.6% to 97.1%: the discount code breaks checkout. At the same time, product wants to use the fix to ship the new native payments SDK. Every hour of broken checkout costs thousands, but a badly shipped fix could make the app unusable on hundreds of thousands of phones. You have to decide **which channel** each change goes through and **how** it is rolled out.

## The concept

An Expo app has two layers that ship through different paths:

| Layer | What it contains | How it ships | Time to reach users |
|---|---|---|---|
| **Native binary** | Swift, Kotlin, and C++ code, native modules, permissions, icon | **EAS Build** + **EAS Submit** + store review | Hours to days |
| **JavaScript/Hermes bundle** | App logic, screens, styles, copy, images | **EAS Update** (OTA update) | Minutes |

The rule that picks the channel is the **native fingerprint**. With `"runtimeVersion": { "policy": "fingerprint" }`, Expo computes a hash of everything native (dependencies, config plugins, `app.config.ts`). An OTA update only reaches binaries with the same hash. If the change touches anything native, the hash changes and the OTA is not delivered to older binaries: you need a new build.

| Type of change | Channel |
|---|---|
| JS/TS logic, styles, copy, or screens using existing modules | **OTA** |
| New native module, SDK upgrade, permission, entitlement, icon, or splash changes | **Native build + stores** |
| Changing the app's purpose or bypassing in-app purchases | **Forbidden over OTA** (Apple guidelines and Google Play policies) |

What you need to know as of December 2026:

- **Bundle diffing**: since SDK 56, EAS Update sends binary patches (bsdiff) by default instead of the full bundle when the patch is clearly smaller. Expo estimates about 75% lighter downloads.
- **R8 minification by default**: since SDK 58, Android release builds are minified with R8, which can break libraries that use reflection if they do not ship their rules.
- **Store requirements**: since April 28, 2026, App Store Connect requires building with Xcode 26 and the iOS 26 SDK; since August 31, 2026, Google Play requires new apps and updates to target Android 16 (API 36). Both minimums rise every year: check the current table.

## Worked example

**Step 1. Contain.** You pause the staged rollouts: the App Store phased release (which releases in phases over 7 days) and the Google Play staged rollout. That way no new install gets 5.3.0 while you investigate.

**Step 2. Diagnose.** Sentry shows a `TypeError` in `applyCoupon`, JavaScript code. You compute the fingerprint of the fix branch and it matches the 5.3.0 binary: the fix can go over the air.

**Step 3. Split.** The payments SDK is native and changes the fingerprint. It does not travel with the fix: it goes into 5.3.1 through EAS Build, with its own test cycle.

**Step 4. Roll out the fix gradually:**

```bash
eas update --channel preview --message "fix: applyCoupon with null currency"
# QA validates on the preview channel
eas update --channel production --rollout-percentage 10 --message "fix: applyCoupon"
```

You watch crash-free sessions for 30 minutes; if they stay above 99.5%, you expand to 50% and then 100%. If they get worse, you republish the previous update and investigate again.

**Step 5. Resume and close.** With the fix at 100%, you resume the store rollouts: new 5.3.0 installs download the OTA at launch. You write the postmortem with the root cause, timeline, and actions (a test for the coupon case and an automated fingerprint check in EAS Workflows).

**The `eas.json` profiles** behind this flow: `development` (with `expo-dev-client`), `preview` (internal distribution and the `preview` channel), and `production` (signed `.ipa` and `.aab`, with `autoIncrement` for the build number).

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Mixing an urgent JS fix with a native change | The fix is stuck for days in store review | Split branches: OTA for the fix, a separate build for native work |
| Forcing an old `runtimeVersion` to sneak in native code | Crashes at launch as soon as JS calls a missing module | Respect the fingerprint: if it changed, you need a build |
| Shipping an OTA to 100% without going through `preview` | A new bug reaches every user within minutes | The `preview` channel, then a percentage rollout |
| Testing only in debug | Failures that only appear in release (R8, optimized Hermes) | Validate the `preview` build with the same configuration as production |
| Leaving the phased release on during an incident | More affected installs every day | Pause store rollouts as soon as the incident is detected |
| Using version aliases you do not control | Different behavior between identical builds | Pin versions and review each SDK's changelog |

## Professional judgment

- **OTA is not a shortcut for everything.** It is perfect for fixes and UI changes; a large feature change deserves to go through the store, even if it could technically ship over the air, so reviewers and release notes reflect it.
- **Thresholds before the incident.** Decide in advance which crash-free percentage stops a rollout (for example, 99.5%) and who can stop it. Nobody wants to define criteria in the middle of a crisis.
- **Signed updates.** Turn on `expo-updates` code signing so devices reject bundles that did not come from your pipeline.
- **Living store policies.** Keep the Privacy Manifest (`PrivacyInfo.xcprivacy`), the Google Play Data safety section, and demo credentials for reviewers up to date: a rejection for paperwork delays you as much as a code bug.

## Checklist

- [ ] `runtimeVersion` uses the `fingerprint` policy.
- [ ] Every change is classified as OTA or native build before it is merged.
- [ ] OTA updates go through `preview` and roll out by percentage with a defined stop threshold.
- [ ] The `preview` build is tested with the same release configuration as production (R8 included).
- [ ] I know how to pause the App Store phased release and the Google Play staged rollout.
- [ ] The project meets the current Xcode and Google Play API level minimums.

:::callout[Key idea]{type="key"}
The native fingerprint picks the channel: if only JavaScript changed, the fix ships over the air in minutes and by percentages; if anything native changed, it ships in its own build through the stores without holding the urgent fix hostage.
:::
