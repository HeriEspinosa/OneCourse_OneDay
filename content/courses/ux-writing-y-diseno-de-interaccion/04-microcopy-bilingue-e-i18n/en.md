---
title: Bilingual microcopy and internationalization
slug: bilingual-microcopy-and-i18n
objective: Design interface text for several languages with ICU messages, locale formats, translation context, and automated checks.
minutes: 50
---

## The real-world situation

PulseFlow ships every two weeks in English and Spanish. The latest release put three defects into production: the dialog "Delete Q3 Launch and its tasks?" lost the task count in Spanish; the menu showed "Settings" in the Spanish version; and the button "Eliminar definitivamente el proyecto seleccionado" did not fit on mobile. In addition, a customer in Mexico complained that the product talked to them "like in Spain." Irene and Diego want the product to be bilingual by design, not by last-minute translation.

## The concept

**Internationalize and localize.** **Internationalization** (i18n) means preparing the product for any language: text outside the code, date and number formats driven by locale settings and layouts that accept longer text. **Localization** (l10n) means adapting to a specific language and market: translation, tone, currency and cultural references. Without the first, the second becomes a list of patches.

**Complete messages, never concatenated.** Concatenating `"Delete " + n + " file(s)"` breaks word order, gender and plurals in other languages. Write the whole message with variables in **ICU MessageFormat**:

```text
{count, plural,
  one {# task will be deleted}
  other {# tasks will be deleted}
}
```

Each language has its own plural categories under CLDR: English distinguishes `one` and `other`, while Arabic has six. Common libraries (`Intl.PluralRules`, FormatJS, i18next with ICU) apply those rules.

**Locale formats.** Dates, numbers and currencies are formatted with the locale, for example with `Intl.DateTimeFormat` and `Intl.NumberFormat`. The date `03/04/2026` is April 3 in Spain and March 4 in the United States; `1.234,56 €` and `$1,234.56` follow different conventions. Never write a formatted date or amount inside a string.

**Room to grow.** Spanish usually takes 20% to 30% more space than English, and very short strings can double or more ("Save" → "Guardar"). Design with flexible widths, avoid truncating critical text with ellipses and use logical CSS properties (`margin-inline-start`) to support right-to-left languages.

**Context for translators.** A key like `button.close` does not say whether it closes a window or a deal. Every string carries a description, a character limit, the meaning of each variable and, if possible, a screenshot. A **glossary** fixes product terms ("workspace" → "espacio de trabajo") so they do not change between screens.

**One tone decision per market.** In Spanish you must choose between the informal "tú" and the formal "usted," and between neutral Spanish or regional variants. A guide for all Spanish-speaking markets usually chooses neutral Spanish: it avoids local expressions and verbs such as "coger" or "platicar," and uses the same form of address throughout the product.

**Automated checks.** **Pseudolocalization** replaces strings with lengthened, accented versions ("[Ŝéţţîñĝš ~~~]") to detect hard-coded text and truncation before translating. In continuous integration, an audit compares the language files and blocks the release if keys or variables are missing.

## Worked example

1. **Inventory.** Diego extracts 640 strings and finds 37 hard-coded in the code and 12 concatenations.
2. **ICU messages.** Irene rewrites the concatenations as complete messages with plurals, for example "Delete {projectName} and its {taskCount} tasks?"
3. **Context and glossary.** Every new string includes a description and a character limit; the glossary fixes 45 terms.
4. **Tone.** Irene chooses "tú" and neutral Spanish, and reviews 80 strings with Spain-only expressions.
5. **Checks.** Pseudolocalization reveals 9 truncated buttons. An audit in continuous integration blocks the release if a translation or variable is missing, and warns when a string exceeds 30% expansion.

Over the next three months, no untranslated string and no lost variable reaches production.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Concatenating fragments | It breaks grammar and plurals | Complete ICU messages |
| Dates and amounts in the string | Ambiguous formats | `Intl.DateTimeFormat` and `Intl.NumberFormat` |
| Designing only in English | Truncation in other languages | Flexible widths and pseudolocalization |
| Keys without context | Wrong translations | Description, limit and screenshot |
| Different terms on every screen | It confuses | A product glossary |
| Reviewing translations by hand | Defects reach production | An automated audit in CI |

## Professional judgment

People who write for a bilingual product with judgment design text for any language from the start: complete messages with variables, locale formats, room to grow and context for translators. They make explicit tone decisions per market and entrust consistency to tools, such as pseudolocalization and automated audits, not to the team's memory.

## Checklist

- [ ] No text is hard-coded in the code.
- [ ] There are no concatenations; ICU messages are used.
- [ ] Plurals follow each language's rules.
- [ ] Dates, numbers and currencies use the locale.
- [ ] Layouts accept 30% more text.
- [ ] Every string has context and a character limit.
- [ ] There is a glossary and a tone decision per market.
- [ ] Continuous integration blocks missing translations or variables.

:::callout[Key idea]{type="key"}
A bilingual product is designed, not translated at the end: complete messages with variables, locale formats, room to grow, translation context and an automated audit that prevents shipping missing strings or variables.
:::
