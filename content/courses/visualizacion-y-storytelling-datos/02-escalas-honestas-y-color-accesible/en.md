---
title: Honest scales, accessible color and direct labeling
slug: honest-scales-accessible-color-direct-labels
objective: Detect distortions from truncated or dual axes and design charts with colorblind-safe palettes, WCAG contrast and direct labels.
minutes: 45
---

## When truncating the Y-axis distorts the data

Whether a Y-axis must start at zero depends on how the chart encodes magnitude:

- **Bar and stacked area charts:** values are decoded from **length or area starting at the baseline**. Truncating the Y-axis breaks visual proportionality. If Plan A retains 96% and Plan B retains 98%, starting the axis at 94% makes Bar B appear twice as tall as Bar A—a +100% visual jump for a real difference of just +2.1%. Edward Tufte quantifies this distortion as the **Lie Factor** (visual % change ÷ actual % change).
- **Line charts:** values are encoded through **position and slope**, not filled bar area. Starting a line chart's Y-axis above zero is legitimate when small shifts around a high baseline carry operational meaning—such as SLA uptime between 99.0% and 100.0%, body temperature between 36 °C and 40 °C, or monthly inflation—provided the axis bounds are unmistakable and do not dramatize statistical noise.

## The dual Y-axis trap

Plotting two series with unrelated units on left and right Y-axes lets the author rescale either side freely, manufacturing fake intersections and spurious visual correlations. When two lines cross on separate axes, the intersection has no mathematical meaning—it is purely an artifact of the chosen bounds.

| Common pitfall | Why it misleads readers | Honest, accessible alternative |
|---|---|---|
| Truncated Y-axis on a bar chart | Exaggerates minor differences visually | Always start at 0; switch to a dot plot if values sit close together |
| Dual Y-axis with different units | Produces artificial crossings and fake correlations | Stacked **small multiples** sharing the X-axis, or a **Base 100 index** |
| Red-green traffic-light encoding alone | Fails for red-green color vision deficiency | **Okabe-Ito** or blue-orange palette paired with labels or shapes |
| Rainbow / jet color scale | Introduces false visual bands and breaks in grayscale | Perceptually uniform sequential scale (**Viridis** or **Cividis**) |
| Detached corner legend | Forces constant eye ping-pong between lines and box | **Direct labeling** right next to the end of each line or bar |

## Accessible color and WCAG 2.2 AA contrast

Roughly **1 in 12 men (8%)** and **1 in 200 women (0.5%)** experience some form of color vision deficiency, most commonly red-green (deuteranopia and protanopia). Apply four concrete safeguards to every chart:

1. **Tested palettes:** use **Okabe-Ito** for categorical series (8 hues distinct across CVD types), **Viridis** or **Cividis** for sequential gradients, and **blue–orange** for diverging scales.
2. **Never color alone (WCAG 2.2 criterion 1.4.1):** pair hue with direct text labels, line styles (solid vs dashed), or distinct marker shapes.
3. **Text contrast (criterion 1.4.3 AA):** at least **4.5:1** for normal axis ticks, titles, and callouts, and **3:1** for large text (≥ 24 px or ≥ 18.66 px bold).
4. **Non-text contrast (criterion 1.4.11 AA):** at least **3:1** between bars, lines, or data markers and the chart background.

## Direct labeling versus legends

- ✗ **Detached legend:** five colored lines paired with a top legend box forces readers to memorize hues and collapses when printed in black and white.
- ✓ **Direct labeling:** place each series name and latest value right beside the end of its line in matching accessible ink. Reserve legends for dense charts where direct labels would inevitably collide.

:::callout[The grayscale test]{type="warning"}
Before sharing a chart, convert it to grayscale or run a deuteranopia simulator. If two series blend together, separate their lightness, vary line patterns, or add direct labels.
:::
