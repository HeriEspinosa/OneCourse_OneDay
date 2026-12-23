---
title: Media, motion and content adaptation
slug: media-motion-and-adaptation
objective: Apply captions, transcripts, motion control and adaptable design so content works with any user setting.
minutes: 50
---

## The real-world situation

The store is preparing a campaign with product videos, an offers carousel that advances on its own, parallax animations, and a wishlist that is reordered by dragging. In a pre-launch test, a deaf person could not follow the videos, someone with a vestibular disorder had to close the page because of dizziness, and a person with low vision, at 400% zoom, had to scroll horizontally on every line. You are asked to make the campaign reach everyone without giving up on being attractive.

## The concept

**Alternatives for audio and video:**

| Content | Needs | Criterion |
|---|---|---|
| Prerecorded audio only, such as a podcast | Transcript | 1.2.1 (A) |
| Prerecorded video with audio | Synchronized captions | 1.2.2 (A) |
| Video with visual information that is not narrated | Audio description | 1.2.5 (AA) |
| Live content with audio | Live captions | 1.2.4 (AA) |

Automatic captions are a good draft, but without review they change names, figures, and meanings. The most effective approach is to **narrate the visuals in the script**: if the voice-over says "press the blue power button", no separate audio description is needed. The player must be accessible too: keyboard-operable controls, captions that can be turned on, and no autoplay with sound.

**Motion under control:**

- Audio that plays automatically for more than three seconds needs a control to pause or stop it (1.4.2).
- Anything that moves, blinks, or updates on its own for more than five seconds, such as a carousel, must be pausable, stoppable, or hideable (2.2.2).
- Nothing should flash more than three times per second (2.3.1), because of the risk of seizures.
- The **`prefers-reduced-motion`** media query indicates that the person asked their system to reduce animations; the design must work just as well without them.

**Content that adapts:**

- **Resize Text (1.4.4):** at 200%, no content or functionality is lost.
- **Reflow (1.4.10):** at 320 CSS pixels wide, equivalent to 400% zoom on a 1,280 px screen, content reads without horizontal scrolling, except data tables, maps, or complex charts.
- **Text Spacing (1.4.12):** with more line height and letter and word spacing, nothing gets cut off or overlaps. Fixed heights are the usual cause.
- **Orientation (1.3.4):** do not lock to portrait or landscape unless it is essential.

**Dragging and cognitive load.** WCAG 2.2 added **2.5.7 Dragging Movements (AA)**: anything done by dragging must be doable with a single pointer, for example with move up and move down buttons. And **3.2.6 Consistent Help (A)**: if there is a help or contact link, it always appears in the same place. Plain language, consistent navigation, and extendable time limits especially help people with cognitive disabilities.

**Enough time.** If an offer or a session expires, the person must be able to turn off, adjust, or extend the limit before it ends (2.2.1), unless it is essential, as in a live auction.

## Worked example

**Step 1. Script.** The videos are rewritten to narrate every visual step, so they need no separate audio description.

**Step 2. Captions and transcript.** Automatic captions are generated, a person reviews them, and each video is published with its transcript.

**Step 3. Motion.** The carousel has a pause button and stops when it receives focus. With `prefers-reduced-motion`, the parallax is replaced by static images.

**Step 4. Adaptation.** Fixed heights become minimum heights, and the grid collapses to one column at small widths. At 320 px there is no horizontal scrolling.

**Step 5. Dragging.** The wishlist adds "Move up" and "Move down" buttons to each item, without removing dragging.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Videos without captions | Content inaccessible without sound | Reviewed captions |
| Unreviewed automatic captions | Errors in meaning | Human review |
| A carousel with no pause | Content that slips away | Pause and stop controls |
| Mandatory animations | Dizziness or distraction | `prefers-reduced-motion` |
| Fixed heights | Text cut off when spacing increases | Minimum heights and flexible layout |
| Dragging only | Impossible for some people | A single-pointer alternative |

## Professional judgment

- **Plan accessibility into production.** Narrating the visuals in the script is cheaper than adding it later.
- **Motion is optional.** It adds value, but it must never be essential.
- **Design for any size.** Zoom and spacing are real settings many people use.
- **Always offer another way.** For every complex gesture, provide a simple alternative that anyone can use.

## Checklist

- [ ] Videos have reviewed captions, and audio has a transcript.
- [ ] Important visual information is narrated or audio-described.
- [ ] Moving content can be paused, and nothing flashes.
- [ ] The design honors `prefers-reduced-motion`.
- [ ] At 320 px wide and with increased spacing, no content is lost.
- [ ] Everything that is dragged has a single-pointer alternative.

:::callout[Key idea]{type="key"}
Accessible content always offers another way: captions and transcripts for audio, narration for visuals, control over motion, and a design that adapts to zoom, spacing, and any way of interacting.
:::
