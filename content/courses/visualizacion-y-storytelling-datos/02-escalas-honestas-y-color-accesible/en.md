---
title: Honest scales, accessible color and direct labeling
slug: honest-scales-accessible-color-direct-labels
objective: Detect distortions from truncated or dual axes and design charts with colorblind-safe palettes, WCAG contrast and direct labels.
minutes: 50
---

## The real-world situation

The annual report reaches the board in a week. On the retention page, the Premium plan's bar is twice as tall as the Basic plan's, even though the real difference is two points. On the marketing page, a dual axis makes ad spend and sales "cross" exactly in the campaign month. The KPI traffic lights use red and green with no text, and a board member with color blindness already warned last year that she cannot tell them apart. You are asked to audit the charts before someone makes a decision based on an optical illusion.

## The concept

**Whether the baseline is zero depends on the encoding.** Bars and areas encode the value with **length or surface from the baseline**: if the axis starts at 94%, a 98% bar is twice as tall as a 96% bar, even though the real difference is 2%. Tufte calls the ratio between the effect shown and the real effect the **lie factor**: (visual change %) ÷ (change in the data %). A factor close to 1 is honest; above 1.05 or below 0.95, the chart distorts. **Lines**, on the other hand, encode with position and slope: starting above zero is legitimate when small variations on a high base are what matters (availability between 99% and 100%, body temperature), as long as the range is visible.

**A dual axis manufactures relationships.** With two independent scales, the designer picks the limits and, with them, where the lines cross and how much they seem to move together. The honest alternatives are **small multiples** sharing the same X axis, or converting both series to a **base-100 index** to compare them on a single scale.

**Percentage points versus percent.** If conversion goes from 2% to 6%, it has risen **4 percentage points**, which is a **200%** relative increase. Both figures are true, but they tell different stories: always say which one you use.

**Logarithmic scales and areas.** When series grow multiplicatively (from a thousand to a million), a log scale shows the same percentage growth with the same slope, but it must be flagged on the axis. In bubble charts, the value must scale the **area**, not the radius: doubling the radius quadruples the surface.

**Color with intent.** The data type decides the palette:

- **Categorical** for groups with no order: Okabe-Ito, 8 hues distinguishable with color blindness.
- **Sequential** for ordered magnitudes: one hue from light to dark, perceptually uniform, such as viridis or cividis.
- **Diverging** when there is a meaningful midpoint (0, the target): two opposing hues with a neutral center, for example blue-orange.

The rainbow palette (*jet*) creates false boundaries and fails in grayscale. About **8% of men** and **0.5% of women** of European descent have some color vision deficiency, almost always red-green. WCAG 2.2 criteria apply directly to charts: **1.4.1** (information must not depend on color alone), **1.4.3** (text contrast of 4.5:1, or 3:1 if large) and **1.4.11** (graphical marks needed to understand the chart, at 3:1 against the background).

**Direct labeling.** Placing the series name and its last value next to the end of each line avoids jumping between chart and legend, works in black and white and reinforces information beyond color.

## Worked example

The retention bars: Basic 96%, Premium 98%, axis from 94%. Visually, Premium measures 4 units against 2: a 100% visual change. In the data, (98 − 96) ÷ 96 = 2.08%. Lie factor: 100 ÷ 2.08 ≈ **48**. The fix: a zero baseline, or a dot plot with the 90–100% range clearly labeled, and the headline "Premium retains 2 points more than Basic."

The marketing dual axis is replaced by two aligned panels sharing the same month axis, one for spend and one for sales, with an annotation in the campaign month. If the goal is to compare pace, both series are indexed to base 100 in January.

The red-green traffic light becomes icon plus text ("On target", "At risk"), in blue and orange with different lightness. The 3:1 contrast of each color against the background is checked, and the report is reviewed with a deuteranopia simulator.

## Common mistakes and anti-patterns

| Mistake | Why it misleads | Honest alternative |
|---|---|---|
| Bars with a truncated axis | Multiplies small differences | Zero baseline or a dot plot |
| Dual axis with tuned scales | Creates fake crossings and correlations | Small multiples or a base-100 index |
| Confusing points and percent | Exaggerates or downplays the change | Give both with their correct name |
| Bubble radius proportional to value | The area exaggerates the difference | Scale the area |
| Rainbow on a continuous scale | False boundaries, unreadable in gray | Viridis or cividis |
| Red-green with no text or shape | Unreadable for 1 in 12 men | Blue-orange, icons and labels |
| Legend far from the data | Forces readers to memorize colors | Direct labeling |

## Professional judgment

Ask yourself what conclusion someone would draw after looking at the chart for five seconds without reading the numbers. If that conclusion does not match the data, the chart lies, even if every figure is correct.

Scale decisions are documented on the chart itself: "axis from 90%", "log scale", "index base 100 = January". Transparency protects your credibility when someone reviews the analysis.

Accessibility is not an extra: a report for a twelve-person board has a good chance of reaching someone with color blindness, and public reports in the European Union are subject to accessibility requirements. Designing with proven palettes and redundancy beyond color costs little and avoids redoing the work.

## Checklist

- Bars and areas start at zero; cropped line axes are labeled.
- The lie factor of the main differences is close to 1.
- There is no dual axis: aligned panels or base-100 indexes are used.
- Changes are expressed in percentage points or percent, with the correct name.
- The palette matches the data type: categorical, sequential or diverging.
- No information depends on color alone.
- Marks have 3:1 contrast against the background, and text 4.5:1.
- The chart has been reviewed in grayscale or with a color blindness simulator.

:::callout[Key idea]{type="key"}
An honest chart shows differences at the size they have in the data and can be understood without relying on color. Zero baseline for bars, no dual axes, palettes chosen by data type and direct labels.
:::
