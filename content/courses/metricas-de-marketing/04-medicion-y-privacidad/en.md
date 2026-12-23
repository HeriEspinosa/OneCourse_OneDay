---
title: Tracking, UTMs and privacy
slug: tracking-utm-and-privacy
objective: Configure reliable tracking with consistent UTMs, key events and consent, and estimate what share of conversions goes unseen.
minutes: 50
---

## The real-world situation

Óscar runs marketing for an online language school. In Google Analytics, 35% of enrollments show up as "direct" or "unassigned," and the social campaigns appear under five different names: "facebook," "Facebook," "fb," "meta" and "ig." The CRM records 410 enrollments for the month, but Analytics shows only 290. The director asks which channel works best, and Óscar cannot answer: the data is not wrong because of an analysis problem, but because nobody designed the tracking.

## The concept

Before analyzing metrics, you need to make sure they **are measured correctly**. Tracking has four parts:

**1. Consistent UTMs.** UTM parameters are added to campaign links so analytics knows where each visit comes from:

| Parameter | What it indicates | Example |
|---|---|---|
| `utm_source` | Source | `meta`, `google`, `newsletter` |
| `utm_medium` | Channel type | `paid_social`, `cpc`, `email` |
| `utm_campaign` | Campaign | `enrollment_january_2027` |
| `utm_content` | Ad variant | `video_testimonial` |

The rule is a **written convention**: always lowercase, with fixed names and a shared builder. "Facebook" and "facebook" are two different sources to analytics.

**2. Defined key events.** In Google Analytics 4, important actions (enrollment, information request) are marked as **key events**, the name Google has used since 2024 for what it used to call conversions. Each event needs a clear definition and must fire only once per action.

**3. Consent and privacy.** In the European Union, cookies that are not strictly necessary require the person's consent. Consent tools pass that decision on to analytics and advertising tags (in Google's case, through consent mode). In addition, Safari and Firefox block third-party cookies by default, and ad blockers prevent part of the tracking. Chrome keeps third-party cookies: Google abandoned its plan to remove them in 2024 and 2025.

**4. One source of truth.** Because of all this, analytics **never sees every conversion**. The source of truth is the real sales or enrollments in the payment system or CRM. Analytics is for comparing channels and trends, not for counting sales.

**Coverage rate.** Comparing measured conversions with real ones shows how much you can see:

```text
coverage = measured conversions ÷ real conversions × 100
```

## Worked example

Óscar puts the tracking in order over three weeks:

1. **UTM convention:** lowercase sources (`meta`, `google`, `tiktok`, `newsletter`), fixed mediums (`paid_social`, `cpc`, `email`) and a builder in a shared sheet. Óscar fixes the links of every active campaign.
2. **Key events:** "enrollment" is defined as the confirmed payment, not the visit to the thank-you page, which was reloaded and counted twice.
3. **Consent:** Óscar reviews the banner with the legal team, connects its decision to the tags and checks that nothing is sent before consent.
4. **Coverage:** 290 measured enrollments versus 410 real ones: **71%** coverage. To report cost per enrollment, Óscar uses the 410 real ones; to compare channels, analytics, knowing that every channel loses some visibility.
5. **First-party identifier:** the CRM now stores each enrollment's UTM source from the form, so channel and enrollment can be matched with first-party data.

The next month, "direct or unassigned" drops to 12%, and Óscar can compare channels with data the director understands.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Hand-typed UTMs with no convention | The same source appears under several names | A written lowercase convention and a shared builder |
| Using the thank-you page visit as the conversion | It is counted twice on reload | Define the conversion by the confirmed action |
| Counting sales with analytics | Consent and blocking hide part of them | Use the payment system or CRM as the source of truth |
| Firing tags before consent | It breaks the rules and damages trust | Connect the consent tool to the tags |
| Adding UTMs to internal site links | The visit's original source is lost | Use UTMs only on external campaign links |
| Comparing periods with different definitions | The trends are false | Document tracking changes with their dates |

## Professional judgment

A sound marketer designs tracking before launching campaigns, not afterward. They write a UTM convention and enforce it, define each key event by the confirmed action and respect consent as both an obligation and a matter of trust. They know analytics sees only part of reality, calculate its coverage and use real sales as the source of truth. They keep first-party data, such as each customer's source in the CRM, to depend less on the platforms. And they document every tracking change, so nobody mistakes a configuration change for a change in results.

## Checklist

- [ ] I have a written lowercase UTM convention with a shared builder.
- [ ] Each key event has a clear definition based on the confirmed action.
- [ ] Tags respect people's consent.
- [ ] I use real sales from the payment system or CRM as the source of truth.
- [ ] I calculated analytics coverage against real conversions.
- [ ] I store each customer's source in the CRM.
- [ ] I document every tracking change with its date.

:::callout[Key idea]{type="key"}
Without well-designed tracking, any channel analysis is just an opinion. Use UTMs with a written convention, well-defined key events and real consent, and remember that analytics only sees part of the picture: your sales are the source of truth.
:::
