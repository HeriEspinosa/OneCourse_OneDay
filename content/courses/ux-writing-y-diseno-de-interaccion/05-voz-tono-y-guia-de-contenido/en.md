---
title: Voice, tone, and content guidelines
slug: voice-tone-and-content-guidelines
objective: Define the product voice, adapt tone to each situation, and document it in content guidelines the team can apply.
minutes: 50
---

## The real-world situation

At PulseFlow, twelve people write interface text: designers, engineers, product and marketing. The result sounds like twelve different products. The service outage notice says "Oops! 🙈 Something broke, but we're on it!" while customers with pending payroll cannot pay. The welcome email uses the formal "usted" and the app uses the informal "tú." The same concept appears as "space," "workspace" and "work area." Irene cannot review every string: the team needs to write well without depending on one person.

## The concept

**Voice and tone.** **Voice** is the product's constant personality: it stays the same on every screen. **Tone** is how that voice is modulated according to the situation and the reader's emotional state. A person has the same voice at a party and at a funeral, but not the same tone.

**Defining the voice.** It is described with three or four traits, each with what it **is** and what it **is not**, plus examples:

| Trait | Is | Is not |
|---|---|---|
| Clear | Short sentences and common words | Technical or corporate jargon |
| Approachable | Informal address and direct language | Slangy or full of forced jokes |
| Confident | Explains what is happening and what to do | Alarmist or condescending |

**The dimensions of tone.** Nielsen Norman Group describes four dimensions for placing tone: funny or serious, formal or casual, respectful or irreverent, and enthusiastic or matter-of-fact. Useful guidelines say where the product sits on each dimension and how far it can move.

**Tone by context.** The more stressed or affected the reader is, the more serious, restrained and useful the text must be:

| Situation | Reader's state | Tone |
|---|---|---|
| Welcome, achievement | Curiosity, satisfaction | Warm; a touch of enthusiasm |
| Form instructions | Concentration | Neutral and direct |
| Payment error | Worry | Serious, empathetic and focused on resolving |
| Outage or security issue | Stress, distrust | Restrained, transparent, no humor or emojis |

**Plain language.** Plain language lets people find, understand and use information the first time: short sentences, active voice, common words, the most important thing first and one message per sentence. Writing plainly is not oversimplifying; it is respecting the reader's time.

**Inclusive language.** Avoid stereotypes and assumptions about gender, age or ability. Prefer forms that do not presume who is reading ("whoever manages the account," "the people on the team") and examples with diverse names and situations.

**The content guidelines.** They document decisions so anyone can apply them:

- **Voice:** traits with do and don't examples.
- **Tone:** a table by situation.
- **Style rules:** formal or informal address, capitalization in buttons, date and amount formats, punctuation and emoji use.
- **Glossary:** product terms and banned words.
- **Patterns:** templates for errors, empty states, confirmations and notices.

Guidelines only work if they are used: they are built into the design system, templates and reviews, and kept alive.

## Worked example

1. **Audit.** Irene collects 300 strings and classifies them, finding three forms of address, five names for the workspace and 14 error messages with jokes.
2. **Voice.** With product and marketing, Irene defines three traits: clear, approachable and confident, each with examples.
3. **Tone.** Irene creates the table by situation. The outage notice becomes: "PulseFlow is unavailable. No data has been lost. We are working to restore the service and will update you here. Next update: 2:30 p.m."
4. **Guidelines and templates.** The guidelines are published in the design system, with 8 message templates and a 45-term glossary.
5. **Adoption.** Every change review gains one question: "Does it follow the content guidelines?" A quarterly review updates the guidelines with new cases.

Six months later, complaints about outage communication disappear and the team resolves 80% of its writing questions with the guidelines.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Humor in errors and outages | It looks like nobody cares | A restrained tone in stressful situations |
| Voice described with vague adjectives | Nobody can apply it | Traits with is, is not and examples |
| Mixing formal and informal address | It looks careless | One documented decision |
| Different terms for the same thing | It confuses | A glossary |
| Guidelines nobody checks | Nothing changes | Templates, reviews and maintenance |
| Writing to impress | It hinders understanding | Plain language |

## Professional judgment

People who define a product's content with judgment separate the constant voice from the tone that changes with the situation, and adapt tone to the reader's state: more restrained the greater the stress. They document decisions in guidelines with examples, a glossary and templates, and build them into daily work so quality does not depend on a single person.

## Checklist

- [ ] The voice has 3 to 4 traits with examples.
- [ ] Each trait says what it is and is not.
- [ ] There is a tone table by situation.
- [ ] Errors and outages use a restrained tone.
- [ ] There is a documented decision on form of address.
- [ ] The glossary fixes product terms.
- [ ] There are templates for frequent messages.
- [ ] The guidelines are part of reviews.

:::callout[Key idea]{type="key"}
The voice does not change; the tone adapts to how the reader feels. The greater the stress, the more restrained and useful the text must be, and guidelines with examples and templates let the whole team write with one voice.
:::
