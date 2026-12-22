---
title: Atomic commits and the staging area
slug: commits
objective: Save atomic changes using the staging area and clear messages that document each technical decision.
minutes: 50
---

## Real-world situation

You work as a web developer on an e-commerce platform that deploys to production twelve times a day. On Tuesday afternoon you fix a rounding bug in the cart VAT calculation and, while editing the file, you also rename three variables in a shipping module and run your formatter across imports. You bundle everything into one commit titled `cart fixes`. Two hours later, operations reports broken international shipping rates. Your tech lead tries to revert your commit, but rolling it back also reintroduces the VAT bug in production. A three-minute rollback turns into a two-hour incident because two unrelated changes were trapped inside the same snapshot.

## The concept

**Git** does not store loose file patches: it stores a chain of complete **snapshots** called **commits**, each identified by a cryptographic hash (SHA-1 or SHA-256 in modern repositories) and linked to its parent commit. To control exactly what enters every snapshot, Git divides your workspace into **three areas**:

1. **Working tree:** the actual files you edit on disk.
2. **Staging area (or index):** the exact draft of the next commit. `git add` copies changes from the working tree into the index without modifying history yet.
3. **Repository (`.git/`):** the immutable history of recorded commits.

An **atomic commit** captures **one complete logical change**: it builds cleanly, passes its tests, and can be reviewed or reverted without collateral damage. The staging area exists specifically so you can craft atomic commits even when you edited multiple files in parallel. With patch-level staging (`git add -p`), you can stage specific hunks of a file for one commit and leave the remaining hunks for the next.

Your commit message records **what** changed and **why** the decision was made, because the diff alone only shows *how*. Professional teams combine imperative phrasing (a subject line of up to 50 characters, a blank line, and an optional body wrapped around 72 characters) with structured formats such as **Conventional Commits 1.0.0** (`fix(checkout): ...`, `feat(pricing): ...`, `refactor(shipping): ...`), which also power automated changelogs and semantic releases.

## Worked example

Suppose you modified `src/pricing/tax.ts` (both a rounding bug fix and formatting tweaks in another function) and `src/shipping/rates.ts` (a helper rename). Before saving anything, inspect the workspace state:

```bash
git status -sb
# ## feature/tax-rounding
#  M src/pricing/tax.ts
#  M src/shipping/rates.ts
# ?? .env.local
```

Notice the untracked `.env.local` file that must never enter history. Make sure `.gitignore` excludes it before staging anything, and never run `git add .` blindly.

Next, stage only the VAT rounding hunk inside `src/pricing/tax.ts`:

```bash
git add -p src/pricing/tax.ts
# Git displays each hunk and prompts:
# Stage this hunk [y,n,q,a,d,s,e,?]?
# Choose 'y' for the rounding hunk and 'n' for the formatting tweak.
```

Before committing, audit the exact snapshot queued in the staging area:

```bash
git diff --staged
```

Record the first atomic commit explaining both the change and its business reason:

```bash
git commit -m "fix(pricing): round VAT line items half-up to 2 decimals" \
  -m "Prevents 1-cent invoice mismatches reported by accounting on multi-unit orders."
```

Then stage the formatting cleanup and variable rename in a separate commit:

```bash
git add src/pricing/tax.ts src/shipping/rates.ts
git diff --staged
git commit -m "refactor(shipping): rename zoneWeight helper for clarity"
```

Finally, verify that the log tells two clean, independently reversible stories:

```bash
git log --oneline -n 3
# 8e4a1f2 refactor(shipping): rename zoneWeight helper for clarity
# 3c90b7d fix(pricing): round VAT line items half-up to 2 decimals
# 1a72d04 feat(checkout): add invoice summary endpoint
```

If shipping breaks tomorrow, any teammate can revert `8e4a1f2` without undoing the tax fix `3c90b7d`.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Running `git add .` or `git add -A` blindly | `git diff --staged` includes unrelated files, temporary logs, or local credentials | Stage explicit file paths or use `git add -p`, and always check `git status` and `git diff --staged` before committing |
| Mixing bug fixes with bulk formatting | A bug-fix commit alters hundreds of lines in files unrelated to the defect | Isolate formatting or renames into a separate `style:` or `refactor:` commit distinct from the `fix:` commit |
| Writing vague subjects like `updates` or `fix` | `git log --oneline` hides what changed unless you open `git show` on every commit | Write an imperative subject stating action and scope, and add a short body explaining the rationale when non-obvious |
| Assuming `git add` freezes future edits automatically | You edit a file after `git add` and the newer edit is missing from the commit | Re-stage the file after your final edit and verify with `git status` that it is not modified in both zones |
| Saving commits that fail to compile or break tests | Walking history or bisecting regressions hits broken intermediate states | Run local tests and linters against the staged change before running `git commit` |

## Professional judgment

Atomicity does not mean micro-committing every single line you type: overly fragmented commits ("add import", "declare variable", "fix typo") create just as much noise as a giant commit. The right unit is **one coherent change that leaves the repository in a working state**.

When is a commit body worth writing? Whenever an engineer six months from now might wonder *why* an unusual decision exists—such as a workaround for a third-party gateway timeout or a regulatory rounding rule. When the intent is obvious from the subject and diff, skip the body.

Regarding `.gitignore`, keep one critical rule in mind: `.gitignore` only prevents **untracked** files from being added. If a local config file was already committed in the past, adding it to `.gitignore` does not stop Git from tracking it; you must untrack it with `git rm --cached <file>` and commit that removal.

## Checklist

- [ ] Checked `git status` to ensure no temporary files, build artifacts, or secrets are staged.
- [ ] Staged only one logical unit of change using explicit paths or `git add -p`.
- [ ] Reviewed the full output of `git diff --staged` before running `git commit`.
- [ ] Wrote an imperative, concise subject (≤ 50 characters) with clear scope, plus a body whenever the rationale is non-obvious.
- [ ] Verified that the committed state compiles and passes its relevant tests independently.

:::callout[Key takeaway]{type="key"}
A professional commit is the smallest coherent, reversible unit of change: the staging area lets you isolate the "what," and the message documents the "why" for your future team.
:::
