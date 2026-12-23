---
title: Migrating to Tailwind CSS v4 without breaking production
slug: migrating-to-tailwind-v4
objective: Plan a project migration from Tailwind v3 to v4 by reviewing browsers, changed defaults and visual regression tests.
minutes: 50
---

## The real-world situation

Pablo leads *frontend* at a booking platform with a monorepo of four applications and a library of 300 components on Tailwind v3. The team wants to move to version 4 for the build speed and CSS-based configuration. A developer ran the upgrade tool on a Friday, skimmed a couple of screens and shipped it.

On Monday the complaints arrive: table borders are black instead of light gray, focus rings are razor thin, several shadows look different, Vue component styles using `@apply` fail to compile and the admin panel, used on corporate computers with an old browser, shows up unstyled. The change has to be rolled back and the migration planned properly.

## The concept

**The upgrade tool.** `npx @tailwindcss/upgrade` automates much of the work: it updates dependencies, converts configuration to CSS where it can and renames classes in templates. It needs a recent Node.js version and should be run on its own branch, reviewing the *diff* calmly.

**Integration changes.** The PostCSS plugin moves to `@tailwindcss/postcss`, there is a dedicated Vite plugin (`@tailwindcss/vite`) and the CLI moves to `@tailwindcss/cli`. The JavaScript configuration can be kept temporarily with `@config`, although the goal is to move it into `@theme`.

**Changed defaults.** They are the main cause of visual differences:

| Before (v3) | Now (v4) | What to review |
|---|---|---|
| Light gray default border color | `currentColor` | Borders without an explicit color |
| 3 px blue `ring` | 1 px and `currentColor` | Focus indicators |
| `shadow-sm`, `shadow` | Become `shadow-xs`, `shadow-sm` | Shadow, radius and blur scales |
| `outline-none` | `outline-hidden` | Focus accessibility |
| `!bg-red-500` | `bg-red-500!` | Important modifier |

**Styles outside the main stylesheet.** In Vue or Svelte `<style>` blocks and CSS Modules, `@apply` needs access to the theme: add `@reference "../app.css";` at the top to import the tokens without duplicating CSS.

**Browsers.** Tailwind v4 requires modern browsers (Safari 16.4, Chrome 111 and Firefox 128 or later). If an application must work in older browsers, it can stay on v3 while the rest migrates.

**Visual tests.** Comparing screenshots before and after (with Playwright, Chromatic or similar) catches differences that a manual review of a few screens misses.

## Worked example

Pablo reverts the change and prepares a plan. First come the analytics: 99.2% of visits to the three public applications use compatible browsers, but the admin panel gets 18% of its visits from an old corporate browser. The decision is to migrate the public applications and the library, and keep the panel on v3 until the corporate machines are updated.

On a branch, Pablo runs the upgrade tool and reviews its *diff*. To avoid changing the look all at once, a base-layer rule restores the previous gray border color and `@theme` defines the 3 px focus ring in the brand color. That way, the migration does not alter the design, and aesthetic changes are decided later, one by one.

`@reference` is added to the 42 Vue components that use `@apply`. Then screenshots are generated for the 300 components in Storybook and 60 key screens at three widths, before and after. 23 differences appear: 19 are fixed with shadow and radius renames the tool missed in dynamically built classes, and 4 are improvements the design team accepts.

The migration ships in phases: the library first, then a low-traffic application for a week and, finally, the rest. Incremental builds go from 1.8 s to 90 ms and nobody notices a visual difference.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Running the tool and shipping without review | Visual changes in production | Own branch, *diff* review and visual tests |
| Ignoring the new defaults | Different borders, rings and shadows | Restore them explicitly and change them on purpose |
| Forgetting `@reference` in component styles | Errors when using `@apply` | `@reference` to the main CSS |
| Migrating without checking real browsers | Unstyled apps for part of the users | Analytics and selective migration |
| Classes built by concatenation | Renames the tool cannot detect | Full class names in the code |

## Professional judgment

Separate the technical migration from the redesign. First switch the tool while keeping the look identical; then, if you want the new defaults, adopt them as explicit, reviewed design changes.

Decide with real usage data. Browser compatibility is not an opinion: analytics tell you what share of your users would be left out, and that can justify migrating applications at different speeds.

Automate visual comparison. In a library of hundreds of components, no human spots every changed pixel; a screenshot suite does it in minutes and serves future upgrades too.

## Checklist

- [ ] The real browsers of each application have been reviewed.
- [ ] The upgrade tool runs on a branch and its *diff* is reviewed.
- [ ] Changed defaults are restored or decided on purpose.
- [ ] Component styles using `@apply` use `@reference`.
- [ ] There are before-and-after visual tests, and rollout is phased.

:::callout[Key idea]{type="key"}
Migrate to Tailwind v4 as a technical change with no visual change: check your users' browsers, run the tool on a branch, restore changed defaults, add `@reference` wherever you use `@apply`, compare screenshots and roll out in phases.
:::
