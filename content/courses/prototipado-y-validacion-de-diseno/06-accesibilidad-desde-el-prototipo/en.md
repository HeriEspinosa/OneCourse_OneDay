---
title: Accessibility from the prototype and inclusive validation
slug: accessibility-from-the-prototype
objective: Apply WCAG 2.2 criteria in prototypes and specifications and validate with disabled people using assistive technologies.
minutes: 50
---

## The real-world situation

One week before launching Cestia's new checkout, an external accessibility audit finds 31 failures. The slot buttons are 20 pixels, slots are chosen by dragging, the sticky cart bar hides keyboard focus and sign-in requires solving a visual puzzle. Fixing it now delays launch by a month. On top of that, legal points out that European accessibility rules already apply to e-commerce. Inés, the designer, wants accessibility to enter the design from the first sketch, not at the end.

## The concept

**Why from the start.** Fixing accessibility at the end is expensive: it forces flows, components and copy to be redone. Building it in from the prototype costs little and improves the experience for everyone, including people using a phone one-handed or in sunlight.

**The legal framework.** The **European Accessibility Act** has applied since June 28, 2025 to many products and services, including e-commerce and banking. In practice, the technical reference is the **WCAG** (Web Content Accessibility Guidelines) at level AA.

**WCAG 2.2.** Published by the W3C in October 2023, it adds criteria closely tied to design:

| Criterion | Level | What it requires |
|---|---|---|
| 2.4.11 Focus Not Obscured (Minimum) | AA | The focused element is not hidden by sticky bars or banners |
| 2.5.7 Dragging Movements | AA | A single-tap or click alternative to any drag |
| 2.5.8 Target Size (Minimum) | AA | Touch targets of at least 24 × 24 CSS pixels, with exceptions |
| 3.2.6 Consistent Help | A | Help in the same place on every page |
| 3.3.7 Redundant Entry | A | Not asking again for data already entered in the same process |
| 3.3.8 Accessible Authentication (Minimum) | AA | No cognitive tests, such as remembering or transcribing, to sign in |

Classic criteria still apply: 4.5:1 contrast for normal text and 3:1 for large text and interface components, not conveying information by color alone, a logical focus order and a layout that adapts to 320 pixels wide without horizontal scrolling.

**Annotate the prototype.** The design includes accessibility annotations for engineering:

- **Structure:** headings and page regions.
- **Focus:** its order and appearance.
- **Accessible names:** labels for buttons and icons.
- **Alternative text** for images.
- **States:** selected, disabled and error.
- **Dynamic announcements:** what the screen reader announces.

**Check with tools and with people.** Automated checkers detect only part of the problems. Manual reviews are needed:

- **Keyboard only.**
- **With a screen reader:** VoiceOver or NVDA.
- **At 200 % zoom.**
- **With reduced motion.**

Above all, test with **disabled people** who use assistive technologies every day. Recruit them, for example, through associations, adapt the sessions and pay for their time.

## Worked example

Inés builds accessibility into the next design cycle.

1. **Prototype review.** Before any testing, Inés reviews the WCAG 2.2 criteria:
   - Slots are chosen by dragging: day and time buttons are added (2.5.7).
   - The 20-pixel targets grow to 44, above the 24 minimum (2.5.8).
   - The sticky cart bar moves when focus reaches the bottom of the page (2.4.11).
2. **Data and sign-in.** Checkout asked for the delivery address again: it is now prefilled (3.3.7). The visual puzzle at sign-in is replaced by an email magic link and passkeys (3.3.8).
3. **Annotations.** The prototype includes the focus order, the accessible names of slot buttons ("Saturday, 10 to 12, available") and the announcement the screen reader makes on booking.
4. **Testing with people.** Three participants: a blind person using VoiceOver, a person with low vision who browses with zoom and a person with reduced mobility who uses the keyboard. The VoiceOver user discovers that full slots are announced the same as free ones. The accessible name is fixed.
5. **Result.** The pre-launch audit finds 3 minor failures instead of 31, fixed in two days.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Accessibility only at the end | Redoing is expensive | Build it in from the sketch |
| Relying only on automated checkers | They catch only part | Review with keyboard, screen reader and zoom |
| Information by color alone | Fails for people with color blindness | Text or icon as well as color |
| Dragging with no alternative | Excludes people who cannot drag | Single-tap buttons |
| Cognitive tests at sign-in | Barriers for many people | Magic links or passkeys |
| Not including disabled people | Real problems are missed | Recruit and pay them |

## Professional judgment

Designers with judgment treat accessibility as a requirement from the first sketch, not a final audit. They know the WCAG 2.2 criteria that affect design, annotate the prototype for engineering and check with keyboard, screen reader and zoom. They test with disabled people and understand that complying with the standard is the minimum, not the goal.

## Checklist

- [ ] Contrast meets 4.5:1 and 3:1.
- [ ] Information does not depend on color alone.
- [ ] Touch targets are at least 24 × 24 CSS pixels.
- [ ] Every drag has an alternative.
- [ ] Focus is visible and not hidden.
- [ ] Sign-in requires no cognitive tests.
- [ ] The prototype has accessibility annotations.
- [ ] It has been tested with disabled people.

:::callout[Key idea]{type="key"}
Accessibility starts in the prototype: apply WCAG 2.2 AA, annotate the design for engineering and validate with keyboard, screen reader and disabled people before launch.
:::
