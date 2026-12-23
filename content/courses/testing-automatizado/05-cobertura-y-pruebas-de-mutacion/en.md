---
title: Coverage and mutation testing
slug: coverage-and-mutation-testing
objective: Measure the real quality of a suite with branch coverage and mutation testing, and integrate sensible thresholds into CI.
minutes: 50
---

## The real-world situation

Gabriel works at Seguros Atalaya, on the module that calculates car insurance premiums. CI required 90% coverage and the module had 95%. Even so, a bug reached production: the rule "drivers **older than** 25" had been written with `>=` instead of `>`, and drivers aged exactly 25 paid the wrong rate.

The test existed and executed that line, so coverage counted it as tested. But it only checked a 40-year-old driver and a 19-year-old one: no value at the boundary. Coverage said the code was *executed*; nobody had measured whether the tests would *detect* a change in it.

## The concept

### What coverage measures

**Coverage** tells you which parts of the code ran during the tests. Vitest computes it with `@vitest/coverage-v8` or with Istanbul and distinguishes several kinds:

| Kind | What it counts | What it misses |
|---|---|---|
| **Lines and statements** | Executed instructions | Branches not taken within a line |
| **Branches** | Each path of an `if`, `?:`, `&&` or `??` | Whether the result was checked |
| **Functions** | Functions called at least once | Which data they were called with |

Branch coverage is the most useful of the three, but none of them says whether the tests check anything. A test with no `expect` can score 100%.

### Mutation testing

**Mutation testing** measures whether your suite detects bugs. A tool such as **Stryker** introduces small changes into the code (**mutants**): it swaps `>` for `>=`, `+` for `-`, `true` for `false` or empties a block. Then it runs the tests against each mutant:

- **killed:** some test fails; the suite detected the change.
- **survived:** every test passes; a bug like that would reach production.
- **no_coverage:** no test executes that code.
- **timeout:** the mutant causes an infinite loop; it counts as detected.
- **compile_error** or **runtime_error:** the mutant is invalid and does not count.

The **mutation score** is detected (killed + timeout) over valid (detected + survived + no_coverage). Stryker also reports a score over covered code, which excludes `no_coverage` and answers a different question: of what you test, how much do you check properly?

```json
{
  "testRunner": "vitest",
  "mutate": ["src/pricing/**/*.ts"],
  "thresholds": { "high": 80, "low": 60, "break": 70 },
  "incremental": true
}
```

The `break` threshold fails CI below that value. `incremental` mode reuses previous results and only retests what changed.

### Cost and where it pays off

Mutation testing is expensive: it runs the suite many times. Use it on code where a bug costs money or trust (prices, taxes, permissions and calculations) and run it incrementally on *pull requests* or in full overnight. It makes no sense to apply it to all interface code.

## Worked example

Gabriel ran Stryker on `src/pricing`. With 95% coverage, the mutation score was 64%. Among the 41 surviving mutants was exactly the production bug: changing `>=` to `>` in the age rule did not make any test fail.

Gabriel reviewed the survivors per file, starting with the worst score. Most were untested boundaries: age 25, 0 kilometers and the last day of the policy. Cases were added with `it.each` at the exact limits, with checks on the amount instead of "returns a number". Twelve mutants survived in logging code with no effect on the result: they were marked as ignored with a justification.

The score rose to 86%. The team set `break: 70` for the pricing module and added the incremental run to every *pull request* touching `src/pricing`. The 90% coverage rule stayed as a warning, not a blocker.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Treating coverage as proof of quality | Code executed but not checked | Mutation testing on critical code |
| Requiring 100% coverage | Empty tests written to hit the number | A sensible threshold and review of critical branches |
| Mutation on all code on every *commit* | Painfully slow CI | Incremental mode and a narrow scope |
| Killing mutants with tests that pin the implementation | Brittle tests | Check the observable result at the boundaries |
| Ignoring mutants without justification | The score lies | Justify every exclusion in the code |

## Professional judgment

Use coverage to find untested code and mutation testing to know whether the tests you have would catch a bug. They complement each other: low coverage shows gaps; a low mutation score with high coverage shows tests that execute without checking.

Every surviving mutant is a question: what behavior am I not checking? Sometimes the answer is a new test, sometimes dead code that should go and, now and then, an equivalent mutant that does not change behavior.

## Checklist

- [ ] I look at branch coverage, not just line coverage.
- [ ] Critical code has mutation tests.
- [ ] I review survivors starting with the worst-scoring file.
- [ ] I test the exact values at the limits of each rule.
- [ ] CI uses a sensible `break` threshold and incremental runs.
- [ ] Every ignored mutant has a justification.

:::callout[Key idea]{type="key"}
Coverage tells you which code runs; mutation testing tells you whether your tests would catch a bug in it. Apply mutation where a failure is costly and treat every surviving mutant as a missing test.
:::
