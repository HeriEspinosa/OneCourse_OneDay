---
title: Critical assumption mapping and the five risk categories
slug: assumption-mapping
objective: Prioritize falsifiable product assumptions across all five risk categories based on business impact and available evidence.
minutes: 50
---

## The real-world situation

Facturia's trio now has three solutions for the opportunity "I'm afraid of sending an invoice with errors." The team's favorite is an automatic check that warns about errors before sending, and engineering estimates six weeks to build it. The head of sales says "obviously customers want it." Marta, the product manager, knows the last "obvious" feature is used by 4 % of accounts. Marta needs to know what must be true for the check to work and what to test first.

## The concept

**Test assumptions, not whole ideas.** Validating an entire feature requires designing, solving edge cases and coding for weeks before knowing whether it adds value. If the trio breaks each solution down into the **assumptions** that must hold for it to work, it can refute or adjust them in days.

**Surface assumptions with a story map.** A practical way to find them is to map step by step what the user and the system do, from the trigger to the outcome. For example: "the user creates the invoice," "the system checks the data," "the user sees the warnings," "the user fixes and sends." Specific assumptions appear at each step.

**The five categories.** Marty Cagan popularized four product risks: value, usability, feasibility and viability. Teresa Torres works with five types of assumptions, adding **ethical** ones:

| Category | Core question | Example |
|---|---|---|
| Desirability | Do they want it, and is it better than their current alternative? | Users prefer warnings before sending to reviewing afterwards |
| Usability | Can they use it without help or serious errors? | They understand what each warning means without reading the help |
| Feasibility | Can we build and operate it? Includes technical, legal and security concerns | The check responds in under a second with current tax rules |
| Viability | Does it make business sense? | It reduces support tickets enough to cover its cost |
| Ethical | Could it cause harm? | A wrong warning does not lead anyone to issue a tax-incorrect invoice |

Desirability is rarely a single assumption. Besides "they want the solution," there are usually others: "they notice it exists," "they prefer it to their current method," "they trust it."

**Write falsifiable assumptions.** A badly written assumption cannot be tested. It must be positive, specific and observable:

- Bad: "Customers will love the automatic check."
- Bad: "The check will not give false warnings."
- Good: "At least 6 in 10 new users who receive a warning fix the data before sending."

**Prioritize: importance versus evidence.** David Bland, in *Testing Business Ideas* (2019), proposes **assumption mapping** with two axes:

- **Importance:** how badly the solution would fail if the assumption were false.
- **Evidence:** how much real data supports it today. Team confidence and leadership opinion do not count as evidence.

| Quadrant | What to do |
|---|---|
| Important with little evidence | **Test it first:** it is a leap of faith |
| Important with strong evidence | Document and monitor it |
| Less important with little evidence | Defer it or learn after launch |
| Less important with strong evidence | Ignore it |

**Compare across solutions.** Doing this exercise for all three solutions at once shows which ones share assumptions. A shared assumption is tested once and helps decide between several options.

## Worked example

The trio maps the automatic check.

1. **Story map.** Create invoice, system check, see warnings, fix and send.
2. **Assumptions by category.**
   - **Desirability:** users read the warnings instead of dismissing them.
   - **Usability:** they understand how to fix VAT from the warning.
   - **Feasibility:** tax rules can be kept up to date without a full-time expert.
   - **Viability:** tickets about corrective invoices go down.
   - **Ethical:** a warning does not lead to issuing something tax-incorrect.
3. **Wording.** The desirability assumption becomes: "At least 6 in 10 users who receive a warning open it and fix the data before sending."
4. **Map.** That assumption is very important and has no evidence: so far there are only opinions. The feasibility one is important but already has evidence: the team maintains similar rules in another module. The viability one has partial support data.
5. **Decision.** The desirability assumption is tested first. It is also shared with the "preview" solution: if users do not look at warnings, they will not look at a preview either.

Instead of six weeks of development, the trio has a concrete question it can answer in days.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Testing the whole idea | Weeks before learning | Break it into assumptions |
| Thinking only about desirability | Legal, business or ethical risks slip through | Review all five categories |
| Vague assumptions | They cannot be refuted | Specific, positive and observable |
| Confusing confidence with evidence | The most dangerous assumption is skipped | Count only real data |
| Testing the comfortable thing first | Little is learned | Start with the leap of faith |
| Mapping a single solution | The comparison is lost | Map all three at once |

## Professional judgment

A good trio does not debate whether an idea is good; it uncovers what would have to be true for it to be good. It surfaces assumptions with a story map, reviews all five categories and words them so they can be refuted. It prioritizes by importance and by the real evidence available, not by team confidence. And it always starts with the assumption that, if false, sinks the solution.

## Checklist

- [ ] There is a story map of the solution.
- [ ] There are assumptions from all five categories.
- [ ] Desirability has several assumptions, not one.
- [ ] Each assumption is specific and observable.
- [ ] Evidence is based on data, not opinions.
- [ ] Assumptions are placed on the importance and evidence map.
- [ ] The leap of faith is tested first.
- [ ] Assumptions shared between solutions are identified.

:::callout[Key idea]{type="key"}
Do not test ideas, test assumptions. Uncover across all five categories what must be true, and start with the most important assumption with the least evidence.
:::
