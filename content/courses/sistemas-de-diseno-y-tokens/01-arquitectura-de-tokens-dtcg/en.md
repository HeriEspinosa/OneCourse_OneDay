---
title: Design Token architecture with W3C DTCG
slug: dtcg-token-architecture
objective: Structure 3-tier tokens under W3C DTCG 2025.10 and resolve aliases into CSS variables without circular references.
minutes: 50
---

## The real-world situation

Rubén is an engineer on Acme's design system team; the company has four web apps and two mobile apps. The brand is changing from blue to green, and a dark mode must launch. Reviewing the code, Rubén finds 340 distinct hex values, 28 of them "almost" the same blue. There are variables named like `--new-button-blue` and design files with loose colors. Estimating the cost of the change is impossible: every screen uses colors its own way. Rubén wants a single source of visual decisions.

## The concept

**From fixed value to token.** A **design token** replaces a literal value with a name-decision pair stored in JSON and compiled for web, iOS and Android from one source. Changing the decision changes every platform.

**The W3C DTCG 2025.10 standard.** In October 2025, the W3C's Design Tokens Community Group published the first stable version of its format. Its reserved properties carry a `$` prefix to distinguish them from groups:

- **`$value`:** the value or an alias in braces, such as `{color.brand.500}`.
- **`$type`:** the type (`color`, `dimension`, `duration`, `fontFamily`, `number`, `shadow`…). It can be declared on a group and inherited.
- **`$description`** and **`$deprecated`:** documentation and retirement notice.

It also standardizes colors with an explicit color space (`srgb`, `oklch`, `display-p3`) and composite tokens, such as `typography`, `shadow` or `border`.

**Three tiers.** Separating values from decisions avoids touching dozens of components when the brand or theme changes:

| Tier | What it expresses | Example | Who uses it |
|---|---|---|---|
| 1. Primitives | A base scale with no context | `color.blue.600`, `space.4` | Only semantic tokens |
| 2. Semantic | Intent in the interface; the theme pivot | `color.action.primary`, `color.surface.page` | Components and screens |
| 3. Component | A contract for one specific pattern | `button.primary.bg` | Only that component, if it must diverge |

Creating hundreds of component tokens from day one is a mistake. That tier is added only when an element needs to depart from the semantic token without affecting the rest.

**Names by intent.** A semantic token is named by its function, not its appearance: `color.action.primary`, not `button-blue`. That way it survives a rebrand: the name stays true even when the color changes.

**Resolve aliases safely.** A DTCG document chains aliases: the component token points to the semantic one, which points to the primitive. When compiling to CSS variables, the resolver must:

- **Walk the groups** ignoring keys that start with `$`.
- **Follow aliases** to a final value.
- **Fail clearly** on two defects: **broken references**, when the target does not exist, and **cycles**, such as `a → b → a` or a token pointing to itself.

Cycles are detected by keeping the set of visited paths during each resolution. If a cycle reaches production, naive compilers recurse forever or emit empty variables.

```json
{
  "color": {
    "$type": "color",
    "brand": { "500": { "$value": "#1d4ed8" } },
    "action": { "primary": { "$value": "{color.brand.500}" } }
  },
  "button": { "primary": { "bg": { "$type": "color", "$value": "{color.action.primary}" } } }
}
```

## Worked example

Rubén builds the architecture before the rebrand.

1. **Inventory.** The 340 hex values are grouped: the 28 near-identical blues are reduced to a 10-step primitive scale.
2. **Semantic tokens.** 24 intent tokens are defined: primary action, surface, text, border, error and success, among others.
3. **Components.** Only the button and the text field need their own tokens, because they diverge in dark mode.
4. **Contract.** Everything lives in a DTCG JSON in the repository. A resolver generates the CSS variables and fails in continuous integration on a broken reference or a cycle. On day one it catches two: `color.surface.card`, which pointed to a deleted primitive, and a cycle between `color.text.muted` and `color.text.subtle`.
5. **Rebrand.** Moving from blue to green requires changing 10 primitives and 2 semantic aliases. Dark mode is solved with a second set of values for the same semantic tokens.

The change nobody dared to estimate takes two days.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Using primitives directly in components | A theme change touches everything | Consume semantic tokens |
| Naming by appearance ("button-blue") | The name lies after a rebrand | Name by intent |
| Hundreds of component tokens from the start | Costly maintenance | Add them only when there is divergence |
| A proprietary format per tool | No interoperability | W3C DTCG JSON |
| Resolving aliases without cycle detection | Infinite recursion or empty values | Visited paths and a CI failure |
| Hand-editing generated CSS | The single source is lost | Regenerate from the JSON |

## Professional judgment

Engineers who design token architecture with judgment separate values from decisions in three tiers. They name semantic tokens by intent and add component tokens only when needed. The contract lives in versioned DTCG JSON, and every platform is compiled from it. Continuous integration also checks that there are no broken references or cycles.

## Checklist

- [ ] Literal values live in primitive tokens.
- [ ] Components consume semantic tokens.
- [ ] Names express intent, not appearance.
- [ ] Component tokens exist only where there is divergence.
- [ ] The contract uses the W3C DTCG format.
- [ ] `$` keys are treated as metadata.
- [ ] Continuous integration fails on broken references and cycles.
- [ ] CSS is generated, never hand-edited.

:::callout[Key idea]{type="key"}
Separate values and decisions in three tiers, name by intent and keep everything in a W3C DTCG contract. Resolve aliases safely and block broken references and cycles in CI.
:::
