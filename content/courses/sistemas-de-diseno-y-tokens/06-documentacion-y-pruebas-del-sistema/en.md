---
title: Design system documentation and testing
slug: design-system-documentation-and-testing
objective: Build component documentation with live examples and usage guidelines, and automate visual, interaction, and accessibility tests.
minutes: 50
---

## The real-world situation

Acme's design system team publishes a new version of the date picker. Three days later, three apps have problems: the calendar overflows the screen on mobile, keyboard navigation stopped working and, in dark mode, disabled days are invisible. No test caught it. Moreover, the documentation is a page with old screenshots, and teams use the component in ways the system never anticipated. Rubén, a system engineer, wants every change to be tested and documented automatically.

## The concept

**Living documentation.** A design system's documentation is not a PDF or static screenshots: it is **executable examples** of the real component. Tools such as Storybook organize each component into **stories**, one per relevant state: variants, sizes, loading, error, disabled, long text and each theme. Each component's page combines:

- **Live examples** and their code.
- **The API:** props, variants and slots, generated from the code itself.
- **Usage guidelines:** when to use it and when not to, with do and don't examples.
- **Accessibility notes:** keyboard behavior, accessible names and announcements.
- **A changelog** and status (stable, experimental or deprecated).

**Four layers of tests.** Each detects a different kind of failure:

| Layer | What it detects | Example |
|---|---|---|
| Unit | Logic errors | The calendar's disabled-day calculation |
| Interaction | Mouse and keyboard behavior | Arrow keys move focus between days; Escape closes |
| Visual regression | Unwanted appearance changes | Screenshots per story, theme and screen size compared with approved ones |
| Automated accessibility | Rule-detectable failures | Contrast, accessible names, incorrect ARIA roles |

Stories serve as both documentation and test cases: the same story that shows the error state is used for the visual snapshot and the accessibility check.

**The limits of automation.** Automated accessibility checkers detect only part of the problems. They cannot judge whether alternative text makes sense or whether reading order is logical. That is why they are combined with manual keyboard and screen reader reviews before each major release.

**Visual regression done right.** Snapshots are compared on every pull request. To keep them from generating noise:

- **Stabilize the data:** fixed dates and no randomness.
- **Disable animations** during capture.
- **Review differences carefully:** approving a visual change is a decision, not a formality.

**Everything in continuous integration.** Every pull request to the system runs the four layers and publishes a documentation preview. A failure blocks the merge.

## Worked example

Rubén builds the testing system starting from the calendar incident.

1. **Stories.** Rubén writes date picker stories for each state: open, closed, with disabled days, with a range, with long text in other languages, on mobile and in both themes. 18 in total.
2. **Interaction.** A test simulates the keyboard: Tab to the field, Enter to open, arrows to move and Escape to close. It would have caught the keyboard failure.
3. **Visual regression.** Each story is captured in light and dark and at two screen widths. The comparison would have shown the invisible disabled days in dark mode.
4. **Accessibility.** Each story runs an automated rules check, which also catches two month buttons with no accessible name.
5. **Documentation.** The component page shows live examples, the generated API, when to use a date picker versus a simple text field, and keyboard notes.

In the first quarter, the tests catch 14 regressions before release, and teams' questions about how to use components halve.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Documentation with static screenshots | It goes stale | Live examples of the real component |
| Documenting only the API | It does not say when to use it | Usage guidelines with examples |
| Only unit tests | They miss appearance and keyboard | Four layers of tests |
| Unstabilized snapshots | Constant false positives | Fixed data and no animations |
| Approving visual diffs without looking | Regressions slip through | Careful review |
| Relying only on automated accessibility | It catches only part | Add manual review |

## Professional judgment

People who maintain a design system with judgment document with live examples that cannot go stale, alongside the API, usage guidelines and accessibility notes. They reuse the same stories as interaction, visual regression and accessibility test cases, and run everything in continuous integration. They know the limits of automation and cover them with manual reviews before each major release.

## Checklist

- [ ] Each component has stories for all its states.
- [ ] There are stories for each theme and for long text.
- [ ] Documentation includes API, guidelines and accessibility.
- [ ] There are keyboard interaction tests.
- [ ] There is visual regression per theme and screen size.
- [ ] Snapshots use stable data and no animation.
- [ ] There is an automated accessibility check.
- [ ] Major releases get a manual review.

:::callout[Key idea]{type="key"}
Every story is both documentation and a test: live examples with usage guidelines, plus interaction, visual regression and accessibility tests on every pull request, complemented by manual review.
:::
