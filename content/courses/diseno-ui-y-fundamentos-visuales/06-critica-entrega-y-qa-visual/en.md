---
title: Design critique, developer handoff, and visual QA
slug: design-critique-handoff-and-visual-qa
objective: Run goal-focused design critiques, prepare handoffs with states and annotations, and review the implementation before release.
minutes: 50
---

## The real-world situation

Elisa is a senior designer at Bancoya, a banking app. The redesign of the transfer screen goes through a review where everyone shares an opinion: "I like it better in green," "I'd put the button at the top," "I'd remove the icon." Elisa leaves with 23 contradictory changes and no idea which ones matter. Then the handoff to engineering is a link to Figma with the ideal screen and nothing else. The implementation arrives two weeks later: no error states, different spacing, a button color that is not in the system and a focus order that jumps from the amount to the footer. Nobody reviewed it before release.

## The concept

**Structured design critique.** A useful critique evaluates the design against its **goals**, not personal taste. It works with clear rules:

1. **Context first:** the presenter explains the problem, the user, the goal and the stage the design is in (exploration or detail).
2. **Requested focus:** what kind of feedback is wanted ("flow and hierarchy, not color").
3. **Feedback tied to the goal:** "If the goal is to prevent transfers to the wrong person, the recipient's name should stand out more than the amount," not "I don't like it."
4. **Questions before solutions:** "What happens if the user has no saved contacts?"
5. **Closing with decisions:** the designer collects, prioritizes and decides; comments are not voted on one by one.

**Handoff to engineering.** A screen is not a specification. A complete handoff includes:

| Element | Content |
|---|---|
| States | Ideal, empty, loading, partial, error, disabled and focus for each component |
| Behavior | What happens on tap, validation, loading or failure; animations and timing |
| Adaptation | Behavior on mobile, tablet and desktop; long text and translations |
| Tokens and components | Use of the design system's components and variables, no loose values |
| Accessibility | Focus order, accessible names, roles, alt text and announcements |
| Content | Final copy, error messages and edge cases |

Tools such as Figma's Dev Mode show measurements and variables, but they do not replace **annotations** about behavior and accessibility, or a review conversation with engineering before work starts.

**Visual QA before release.** The designer reviews the implementation in a test environment, with real data, at several screen sizes and with a keyboard and a screen reader. Issues are logged with a screenshot, location, expected behavior and **severity**:

- **Blocker:** prevents completing the task or breaks basic accessibility.
- **Major:** confuses users or visibly departs from the system.
- **Minor:** details that can wait for a later iteration.

## Worked example

Elisa changes the process for the next handoff:

1. **Critique.** The session opens with the goal ("reduce transfers to the wrong recipient, currently 0.8%") and a request for feedback on flow and hierarchy. Taste-based comments are noted separately. Elisa leaves with 6 prioritized changes, not 23.
2. **Handoff.** The screen is delivered with its seven states, behavior annotations, mobile and desktop versions, all copy and an accessibility layer: focus order (recipient, amount, reference, button), names for the icon buttons and an announcement of the transfer result.
3. **Review with engineering.** Half an hour with the two engineers who will build it: questions get answered, and together they spot that the "blocked recipient" state was never designed.
4. **Visual QA.** Before release, Elisa reviews the test build and logs 11 issues: 2 blockers (the error is not announced to screen readers; focus jumps to the footer), 5 major and 4 minor. The blockers are fixed before launch.

After launch, transfers to the wrong recipient drop to 0.3%.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Critiques with no goal or focus | Everything becomes opinion | Context, goal and the type of feedback requested |
| Voting on every comment | Design by committee | The designer prioritizes and decides |
| Handing off only the ideal screen | Engineering improvises the states | States, behavior and edge cases |
| Loose values outside the system | Inconsistencies in production | System components and tokens |
| Leaving accessibility out of the handoff | Wrong focus order and names | An accessibility annotation layer |
| Not reviewing before release | Bugs reach users | Visual QA with severities |

## Professional judgment

A designer with good judgment treats critique, handoff and review as part of design, not paperwork. They ask for feedback tied to goals and take responsibility for deciding what to change. They hand over complete specifications—states, behavior, adaptation, content and accessibility—and walk through them with engineering before work begins. And they check the implementation with real data, several devices and assistive technologies, prioritizing by severity. What reaches users is what is in production, not what was in Figma.

## Checklist

- [ ] Every critique starts with context, the goal and the type of feedback I want.
- [ ] Feedback is tied to the goal, and the designer decides what to change.
- [ ] The handoff includes every state of every component.
- [ ] There are annotations for behavior, adaptation and content.
- [ ] There is an accessibility layer: focus order, names, roles and announcements.
- [ ] Only system components and tokens are used.
- [ ] I review the implementation before release and classify issues by severity.

:::callout[Key idea]{type="key"}
Design does not end in Figma. Run goal-focused critiques, hand over specifications with states, behavior and accessibility, and review the implementation before release so users get what you designed.
:::
