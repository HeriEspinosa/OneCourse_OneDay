---
title: Flows, error prevention, and cognitive load
slug: flows-error-prevention-and-cognitive-load
objective: Design flows that prevent errors through progressive disclosure, smart defaults, and risk-calibrated confirmation.
minutes: 45
---

## Slips versus mistakes and cognitive load

Preventing a failure through interaction design always beats explaining it afterward (Nielsen's Heuristic #5). Don Norman separates two root causes that call for different safeguards:

- **Slips:** the user held the right intention but misfired during execution due to habit, rush, or cramped controls (for example, tapping `Delete` right next to `Archive`). Prevent slips with spatial separation, input constraints, and **Undo**.
- **Mistakes:** the user acted on an inaccurate mental model because the interface hid rules or consequences (for example, assuming pausing a plan wipes project history). Prevent mistakes with clear structure, impact previews, and explicit microcopy.

Every superfluous option adds **cognitive load** (Hick's Law) and raises error rates. Cut non-essential fields, break multi-part tasks into logical steps, and never force people to re-enter data already provided in the same session (**WCAG 2.2 SC 3.3.7 Redundant Entry**).

## Progressive disclosure and smart defaults

**Progressive disclosure** surfaces only the essential controls covering roughly 80% of tasks up front while tucking advanced configuration—such as CSV delimiters, webhook headers, or custom time zones—into a secondary expandable tier. The main path stays calm without stripping power from advanced users; just never bury primary controls three drawers deep.

**Smart defaults** pre-select the safest, most common, user-serving choice (such as private visibility on new documents, locale-matched dates, or sensible export presets). Pair defaults with **constraints and forgiving input**: accept spaces or hyphens in card and phone fields, disable past dates in booking pickers, and run inline validation on `blur` or after correction—never screaming red on the first keystroke (*reward early, punish late*).

- ✗ **Error-prone flow:** dumping 18 fields onto one screen, flashing red on the first typed letter, and rejecting spaces in a phone number.
- ✓ **Preventive flow:** collecting 4 essential fields, revealing advanced settings on demand, normalizing input automatically, and validating on field exit.

## Risk-calibrated confirmation: Undo versus modals

Prompting "Are you sure?" on every routine action breeds **modal fatigue**: users develop muscle memory and click `Confirm` blindly even before catastrophic deletions. Calibrate friction strictly to reversibility and blast radius:

| Risk tier | Examples | Recommended interaction pattern |
|---|---|---|
| **Low (instantly reversible)** | Archive ticket, remove tag, move card | Execute immediately + accessible toast with **Undo** (5–10 s and :kbd[Ctrl+Z] shortcut) |
| **Medium (external or costly to reverse)** | Send campaign to 500 contacts, publish release | Explicit impact preview (`Send to 500 contacts`) or brief cancel window |
| **High (irreversible, legal, or financial)** | Delete production database, revoke API key, wire funds | Deliberate confirmation (**WCAG 2.2 SC 3.3.4**): explicit impact summary, resource-name check, and non-autofocused destructive CTA |

:::callout[Golden rule against modal fatigue]{type="warning"}
Never block a routine action with a confirmation dialog when **Undo** safely fixes a slip. Reserve deliberate friction exclusively for irreversible actions or changes with financial, legal, or shared-data impact.
:::
