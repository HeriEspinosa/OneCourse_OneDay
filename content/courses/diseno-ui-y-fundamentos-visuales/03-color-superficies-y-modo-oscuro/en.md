---
title: Semantic color, oklch space and accessible dark mode
slug: color-surfaces-and-dark-mode
objective: Define semantic color roles in oklch and design dark-mode surfaces without relying on color alone.
minutes: 45
---

## Semantic roles over raw hex values

Hardcoding hex values or literal palette names (`--blue-600`, `--dark-gray`) into components locks every screen to a single theme. Production UI separates raw swatches from **semantic roles**—the same model shared across Figma Variables and the **W3C Design Tokens (DTCG 2025.10)** standard:

| Semantic role | What it governs | Visual share & contrast rule |
|---|---|---|
| **Surface** (`surface`, `surface-elevated`) | Base canvas, cards, panels and modals | 60–70% of screen area; low-chroma neutrals |
| **Text** (`text-primary`, `text-secondary`) | Headings, copy and metadata | ≥ 4.5:1 against its paired surface (WCAG 2.2 AA) |
| **Border** (`border-subtle`, `border-control`) | Dividers and interactive input boundaries | ≥ 3:1 on control boundaries (WCAG 1.4.11) |
| **Accent** (`accent`, `accent-hover`) | Primary action, links and focus rings | ~10% of area; reserved to direct interaction |
| **Status** (`success`, `warning`, `danger`, `info`) | Confirmations, warnings and errors | Always paired with an icon or explicit label |

## Why `oklch` replaces HSL in modern interfaces

HSL misleads human vision: pure yellow `hsl(60 100% 50%)` and pure blue `hsl(240 100% 50%)` share the exact same `50%` mathematical lightness, yet their perceived brightness and WCAG contrast against white diverge dramatically.

The **`oklch(L C H)`** color space (CSS Color 4, native in modern browsers and default in Tailwind CSS v4) is **perceptually uniform**:

- **`L` (Lightness, `0`–`1`)**: true perceived brightness. Two colors with the same `L` maintain predictable contrast even when you rotate hue `H`.
- **`C` (Chroma, `0`–`0.37`)**: color vividness, letting you desaturate dark-mode accents cleanly without shifting perceived brightness.
- **`H` (Hue, `0`–`360`)**: hue angle around the color wheel.

```css
:root {
  --surface: oklch(0.99 0.004 250);
  --surface-elevated: oklch(1 0 0);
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

## Color vision deficiency: never rely on color alone

Roughly **8% of men** and **0.5% of women** experience color vision deficiency, most commonly red-green confusion (deuteranopia and protanopia). **WCAG 1.4.1 (Use of Color)** prohibits using hue as the sole signal for status, errors or required fields.

- `✗` Showing only a red or green dot beside a server name, or turning an invalid field border red with no message or icon.
- `✓` Pairing every status hue with a redundant cue: concise text ("Payment declined"), distinct icon geometry (check, triangle, cross) or visible underlines on inline links.

## Designing dark mode without harsh pure black

Pure black (`#000000`) paired with pure white ink (`#ffffff`, `21:1`) triggers **halation**—a glowing blur around bright letterforms—especially fatiguing for readers with astigmatism, and leaves no darker shade left for shadows.

Apply three concrete dark-mode rules:

1. **Deep neutral surfaces** (`oklch(0.16–0.20 ...)` or `#0f172a` / `#121212`) paired with soft off-white ink (`#e2e8f0`–`#f8fafc`, yielding a comfortable `11:1`–`15:1` ratio).
2. **Elevation through lightness, not heavy shadows**: closer planes step subtly **higher** in `L` (canvas → card → popover → modal) reinforced by a crisp subtle border.
3. **Lighter, calmer accents**: raise `L` and trim `C` in `oklch` so interactive links and buttons stay ≥ 4.5:1 without optical vibration on dark surfaces.

:::callout[Semantic remapping beats automatic inversion]{type="key"}
Mechanically inverting colors with CSS filters or 1:1 scale flips ruins brand accents and erases depth cues. Keep one semantic token layer and intentionally remap its `oklch` values per theme.
:::
