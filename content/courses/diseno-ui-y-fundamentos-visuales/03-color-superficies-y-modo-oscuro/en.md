---
title: Semantic color, oklch space and accessible dark mode
slug: color-surfaces-and-dark-mode
objective: Define semantic color roles in oklch and design dark-mode surfaces without relying on color alone.
minutes: 50
---

## The real-world situation

Daniela is a designer at Rumbo, a travel booking app. The team launches dark mode by inverting colors automatically: the background turns pure black, text pure white, the brand blue almost disappears and card shadows vanish. Complaints arrive within days: "it strains my eyes," "I can't tell what's selected." On top of that, flight status is shown only with a green or red dot, and a color-blind user missed a flight because "delayed" and "on time" looked the same. Colors are hard-coded in 340 places.

## The concept

**Semantic roles versus literal colors.** Writing color codes directly into components ties the design to a single theme. Professional interfaces separate the **base palette** from **semantic roles**, a common practice in Figma variables and in the design tokens specification from the W3C Design Tokens Community Group:

| Role | What it governs | Rule |
|---|---|---|
| Surface (`surface`, `surface-elevated`) | Canvas, cards, panels, modals | 60–70% of the area; low-saturation neutrals |
| Text (`text-primary`, `text-secondary`) | Titles, paragraphs, metadata | At least 4.5:1 on its surface |
| Border (`border-subtle`, `border-control`) | Dividers and control outlines | At least 3:1 on controls (WCAG 1.4.11) |
| Accent (`accent`, `accent-hover`) | Primary action, links, focus | About 10% of the area |
| Status (`success`, `warning`, `danger`, `info`) | Confirmations, warnings, errors | Always paired with an icon or text |

**Why `oklch`.** In HSL, a yellow and a blue with the same 50% "lightness" are perceived with very different brightness. The `oklch(L C H)` space from CSS Color 4, supported by current browsers and used by default in the Tailwind CSS v4 palette, is **perceptually uniform**:

- **L** (0–1): perceived brightness. Two colors with the same L give very similar contrast even when the hue changes.
- **C** (chroma): color purity; lets you desaturate accents without changing their brightness.
- **H** (0–360): hue.

```css
:root {
  --surface: oklch(0.99 0.004 250);
  --text-primary: oklch(0.21 0.02 255);
  --accent: oklch(0.51 0.21 260);
}
[data-theme="dark"] {
  --surface: oklch(0.17 0.015 255);
  --surface-elevated: oklch(0.22 0.015 255);
  --text-primary: oklch(0.94 0.01 255);
  --accent: oklch(0.75 0.14 255);
}
```

**Do not rely on color alone.** About 8% of men and 0.5% of women have some color vision deficiency, mostly red-green. **WCAG 1.4.1** requires that no information depends on color alone: add text, an icon with a distinct shape or underlines for links inside paragraphs.

**Dark mode without pure black.** Pure black with pure white (21:1) causes halation—a blurry glow around letters—that is tiring, especially with astigmatism, and leaves no room for shadows. Three rules:

1. **Very dark gray surfaces** (L from 0.16 to 0.20 in `oklch`, or `#121212`) with soft white text, at contrasts of 11:1 to 16:1.
2. **Elevation through lightness:** the closer to the user (canvas, card, menu, modal), the slightly lighter the surface, with a subtle border.
3. **Lighter, less saturated accents:** raise L and lower C to keep 4.5:1 without vibration.

Never invert colors automatically: keep the roles and reassign their values per theme.

## Worked example

Daniela rebuilds the color system over three weeks:

1. **Semantic tokens.** The 340 hard-coded colors are replaced by 18 roles. Every component uses roles, never literal colors.
2. **Two themes.** Values are defined in `oklch` for the light and dark themes. In dark mode, the canvas uses L 0.17; cards, 0.22; menus, 0.26.
3. **Accent.** The brand blue `oklch(0.51 0.21 260)` lacked contrast on the dark background; in the dark theme it becomes `oklch(0.75 0.14 255)`, which exceeds 4.5:1.
4. **Flight statuses.** Each status combines color, icon and text: "On time" with a circle and check mark, "Delayed 40 min" with a triangle, "Cancelled" with a cross.
5. **Testing.** Every screen is reviewed with a color-blindness simulator and in grayscale: the information is still understandable without color.

Eye-strain complaints disappear, and the team can build a third, high-contrast theme in two days.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Literal colors in components | Every theme means touching hundreds of places | Semantic roles |
| Inverting colors automatically | Breaks accents and shadows | Reassign role values per theme |
| Pure black with pure white | Halation and fatigue | Dark grays and soft whites |
| Status shown with color alone | Excludes people with color blindness | Color plus icon or text |
| Using HSL to match contrast | HSL lightness is not perceived lightness | `oklch`, with perceptual L |
| The same accent in both themes | Insufficient contrast in dark mode | Raise L and lower C in the dark theme |

## Professional judgment

A designer with good judgment thinks about color in terms of function, not hue: surface, text, border, accent and status. They define the roles once and reassign their values per theme, in a color space that behaves like human perception. They check the contrast of every combination in every theme and never rely on color alone to convey information. They design dark mode as a theme in its own right, with elevation through lightness and adjusted accents, and test it with color-blindness simulators and real people.

## Checklist

- [ ] Components use semantic roles, not literal colors.
- [ ] Each theme reassigns the values of the same roles.
- [ ] Values are defined in `oklch`.
- [ ] All text meets 4.5:1 and controls 3:1 in every theme.
- [ ] No status or information depends on color alone.
- [ ] Dark mode uses dark grays, elevation through lightness and adjusted accents.
- [ ] I have reviewed the screens with a color-blindness simulator.

:::callout[Key idea]{type="key"}
Design color by role, not by hue. Define surface, text, border, accent and status in `oklch`, reassign their values in each theme, never convey information with color alone and design dark mode with deep grays and elevation through lightness.
:::
