---
title: Governance, versioning and adoption at scale
slug: governance-and-adoption
objective: Plan core-inclusion criteria, semantic versioning and safe migrations for a multi-team design system.
minutes: 50
---

## The real-world situation

Acme's design system is used by six product teams. The core team, three people, has 47 pending requests and takes six weeks to respond. Two teams have given up and maintain their own buttons. Another asks to add a tax breakdown component that only its checkout screen uses. And the latest release renamed a token without warning: four apps broke in production on the same day. Rubén, a system engineer, must make the system scale without becoming a bottleneck or chaos.

## The concept

**Three governance models.**

- **Centralized:** only the core team designs and builds. Consistent, but it becomes a bottleneck.
- **Distributed without review:** every team contributes what it wants. Fast at first, but it fragments APIs and accessibility within months.
- **Federated:** a small core team maintains token architecture, primitives, accessibility and publishing. Product teams propose and build new patterns with a short proposal and a joint review.

To keep federated contribution from becoming bureaucratic, it relies on three light practices: a one-page proposal (RFC) template with API and accessibility criteria, automatic Storybook previews per pull request with visual regression, and weekly office hours to resolve questions before coding.

**Core versus local: the rule of three.** Putting every business component into the system bloats it and forces maintenance of short-lived decisions:

| Layer | When | Owner |
|---|---|---|
| Local | A pattern specific to one team | That team, composing with tokens and primitives |
| Experimental | Shared by two teams and still iterating | The promoting teams, with light support |
| Core | Stable, used by three or more teams or critical, tested and accessible | The core team, with versioning and migrations |

**Semantic versioning.** In a UI package, tokens, props and appearance are public API. SemVer applies:

- **PATCH:** fixes that do not break contracts, such as faulty contrast.
- **MINOR:** new components, variants or tokens, and marking old tokens `$deprecated` while keeping compatible aliases.
- **MAJOR:** removing deprecated tokens or props and incompatible visual changes.

**Migrate in two steps.** First, in a MINOR release, publish the new name, mark the old one deprecated and provide a **codemod** that updates code automatically. Then, in the next announced MAJOR release, remove the alias.

```json
{
  "color": {
    "action": { "primary": { "$type": "color", "$value": "{color.brand.500}" } },
    "brandPrimary": {
      "$type": "color",
      "$value": "{color.action.primary}",
      "$deprecated": "Use color.action.primary; removed in v3.0.0"
    }
  }
}
```

**Measure health.** Useful metrics are not "components published" but:

- **Adoption in production:** use of system components and tokens versus custom CSS.
- **Detached instances in Figma.**
- **Override frequency.**

Overrides are information: when a team uses `!important` or detaches a component again and again, a variant is usually missing or the API is too rigid.

## Worked example

Rubén changes how the system is governed.

1. **Federated model.** Rubén publishes a one-page proposal template and opens office hours on Tuesdays. Within a month, the 47-request queue drops to 12: many are solved by composing what already exists.
2. **Rule of three.** The tax breakdown stays a local component of the checkout team, built with system tokens and primitives. A date picker, used by five teams, moves into the core.
3. **Versioning.** The renamed token returns as a `$deprecated` alias in a MINOR release and ships with a codemod. Removal is announced for the next MAJOR, six months out.
4. **Overrides.** An audit finds 230 overrides of the card component, almost all to remove the border. A borderless variant is added and 90 % of them disappear.
5. **Metrics.** A monthly dashboard shows adoption per app: from 54 % to 78 % in two quarters. The two teams with their own buttons migrate to the system.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Everything goes through the core team | A bottleneck | A federated model |
| Every team contributes without review | Fragmentation | A short proposal and joint review |
| Single-team components in the core | The system bloats | The rule of three |
| Renaming tokens without warning | Broken apps | A deprecated alias and a codemod |
| Measuring components published | A vanity metric | Adoption and overrides |
| Banning overrides with no alternative | Teams leave | Evolve the API |

## Professional judgment

People who govern a design system with judgment combine a small core team with federated contributions and clear rules. They use the rule of three to decide what enters the core, treat tokens and props as public API under SemVer and migrate in two steps with codemods. They measure real adoption and treat overrides as signals to improve the system.

## Checklist

- [ ] The governance model is federated.
- [ ] There is a one-page proposal template.
- [ ] There are automatic previews per pull request.
- [ ] Components enter the core by the rule of three.
- [ ] The package follows SemVer.
- [ ] Removals go through `$deprecated` and a codemod.
- [ ] Adoption in production is measured.
- [ ] Overrides are audited as a signal.

:::callout[Key idea]{type="key"}
Scale with a federated model: a small core, contributions with clear rules, the rule of three for the core and SemVer with two-step migrations. Measure adoption and listen to overrides.
:::
