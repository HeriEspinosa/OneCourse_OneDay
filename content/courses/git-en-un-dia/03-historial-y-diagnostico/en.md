---
title: Investigate history and isolate regressions
slug: history-and-diagnostics
objective: Diagnose regressions and historical changes using git log, git blame, and binary search with git bisect.
minutes: 50
---

## Real-world situation

You are a data analyst and developer at a fintech company computing monthly enterprise commissions. On Friday morning finance flags that November reports are 2.4% lower on Euro-denominated accounts. The last verified run happened on release `v3.8.0` three weeks ago; since then, 148 commits from nine teammates have landed on `main`. Reading all 148 commits one by one would take all afternoon, and accounting closes at 4:00 p.m. You need to pinpoint the exact commit that introduced the defect and understand why it was written in under ten minutes.

## The concept

Git history is more than a backup archive: it is an **auditing and debugging database** that answers three operational questions with precision:

1. **What changed and when?** Use `git log` filtered by path, commit range, author, or diff content (the pickaxe `-S` for literal additions/removals and `-G` for regex matches), paired with `git show <hash>` to inspect an exact commit.
2. **Why does this line exist?** Use `git blame` (line-by-line annotation linking every line to the latest commit that touched it). On real codebases, combine it with `-w` (ignore whitespace edits) or `--ignore-revs-file .git-blame-ignore-revs` so bulk formatting commits do not mask the original logic author.
3. **Which commit broke the system?** Use **`git bisect`**, which runs a **binary search** between a known good commit and a broken commit. Instead of checking *N* commits linearly, `git bisect` halves the suspect range at every step and locates the culprit in at most ⌈log₂(*N*)⌉ checks: across 148 commits, it takes at most **8 checks** (2⁷ = 128 < 148 ≤ 256 = 2⁸).

Better yet, if you have an automated test or shell command that exits `0` when behavior passes and non-zero when it fails, `git bisect run <command>` executes the entire binary search hands-free.

## Worked example

Start by checking what changed in the commissions module between the last good tag `v3.8.0` and `HEAD`:

```bash
git log --oneline v3.8.0..HEAD -- src/billing/commissions.ts
# f81a20c refactor(billing): format currency helpers
# c40e91b fix(billing): adjust rounding for GBP invoices
# 91b3e42 feat(billing): add tiered commission discounts
```

To discover which commit added or removed the symbol `convertEurRate` anywhere in the repo, run a pickaxe search:

```bash
git log -S "convertEurRate" --oneline
git show c40e91b --stat
```

When the regression is not limited to an obvious file and spans 148 suspect commits, launch `git bisect`:

```bash
# 1. Start binary search marking current HEAD as bad and v3.8.0 as good
git bisect start
git bisect bad HEAD
git bisect good v3.8.0
# Bisecting: 74 revisions left to test after this (roughly 7 steps)

# 2. Test the bug at each midpoint and label the result:
pnpm vitest run src/billing/commissions.test.ts
# If it fails:
git bisect bad
# If it passes:
git bisect good
```

To automate the entire search in one step:

```bash
git bisect start HEAD v3.8.0
git bisect run pnpm vitest run src/billing/commissions.test.ts
# c40e91b7d2... is the first bad commit
```

Once `git bisect` identifies culprit commit `c40e91b`, inspect its full diff and rationale with `git show c40e91b`, and **always end the session** so your workspace returns to its normal branch:

```bash
git bisect reset
```

When you want the full evolution of a single function over time without file-wide noise, `git log -L :calculateFee:src/billing/commissions.ts` traces every change ever made to that function.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Forgetting to run `git bisect reset` afterward | `git status` shows `HEAD detached` or an active bisect state and new commits land off-branch | Always run `git bisect reset` as soon as you record the culprit commit hash |
| Running `git blame` without filtering formatting commits | Every line points to a bulk `style: prettier` commit instead of the real author of the logic | Run `git blame -w` or maintain `.git-blame-ignore-revs` with `--ignore-revs-file` |
| Searching for code changes with `git log --grep` | Returns no matches because `--grep` searches commit **messages**, not code diffs | Use `git log -S "text"` (exact occurrence count changes) or `git log -G "regex"` (diff lines matching regex) |
| Marking an unbuildable commit as `bad` | `git bisect` blames a broken intermediate build unrelated to the regression you are hunting | Run `git bisect skip` on unbuildable commits (or exit with code `125` in `bisect run` scripts) |
| Modifying tracked files mid-bisect | Git refuses to check out the next midpoint due to uncommitted local edits | Keep temporary reproduction scripts untracked (e.g., in `/tmp`) and leave tracked files untouched during bisect |

## Professional judgment

Choosing the right diagnostic tool saves hours during real outages:

- Use **`git blame -w`** or **`git log -L`** when you **already know which line or function** looks wrong and need the original business rationale (commit message and PR reference).
- Use **`git log -S` / `-G`** when you know **which identifier, flag, or query string** appeared or vanished, without knowing which file or date changed it.
- Use **`git bisect`** when you can reliably reproduce a symptom (a failing test, wrong metric, or performance drop), but **do not know which file or commit** caused the regression across dozens or hundreds of changes.

Notice how `git bisect` directly rewards atomic commit discipline: in a repository where every commit compiles and passes tests, `bisect run` pinpoints a regression in seconds. In a repository full of broken or sprawling commits, frequent `git bisect skip` calls weaken the search and leave you hunting through hundreds of unrelated lines even after finding the culprit.

## Checklist

- [ ] Narrowed the commit range first (e.g., `v3.8.0..HEAD`) before scanning the full repository history.
- [ ] Picked the right tool: `git blame -w` for known lines, `git log -S/-G` for symbols, and `git bisect` for reproducible regressions.
- [ ] Used a deterministic pass/fail check during `git bisect` and skipped unbuildable commits with `git bisect skip` (or exit code `125`).
- [ ] Inspected the culprit commit with `git show <hash>` to understand the original intent before fixing or reverting.
- [ ] Closed the session with `git bisect reset` and confirmed via `git status` that I am back on my branch.

:::callout[Key takeaway]{type="key"}
Do not guess when a regression started: clean commit history lets you isolate the exact culprit among hundreds of changes in minutes with `git log`, `git blame`, and `git bisect`.
:::
