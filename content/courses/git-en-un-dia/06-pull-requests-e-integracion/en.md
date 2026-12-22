---
title: Pull Requests and merge strategies
slug: pull-requests-and-integration
objective: Merge feature branches through reviewable Pull Requests by selecting the right merge strategy for the team.
minutes: 50
---

## Real-world situation

You work on an eight-person team maintaining a B2B billing platform that deploys from `main` every day. You just finished multi-currency refund exports and open Pull Request `#482`. It modifies 840 lines across 26 files because you also upgraded a date library and reorganized a folder; on top of that, it carries nine commits titled `wip`, `fix lint`, and `try 2`. Three days later nobody has finished reviewing it, `main` has moved four commits ahead, and the product manager asks you to "piggyback" an unrelated report column tweak into the same PR. Knowing how to scope a Pull Request, handle review iterations, and choose the right merge strategy determines whether you ship daily or stay blocked all week.

## The concept

A **Pull Request** (or *Merge Request* in GitLab) is not red tape before clicking a green button: it is the **integration contract** between your branch and `main`. It serves two goals: letting a peer verify design and correctness before code reaches production, and leaving a `main` history the team can audit, revert, and deploy reliably.

Once a Pull Request is approved and CI is green, Git and platforms like GitHub/GitLab offer **three merge strategies** with distinct effects on the commit graph:

| Strategy | What lands on `main` | When it fits best |
|---|---|---|
| **Merge commit (`--no-ff`)** | Keeps every original branch commit and adds a two-parent merge commit | Teams that require polished atomic commits and want full branch grouping preserved |
| **Squash and merge** | Condenses all PR commits into **one single new commit** on `main` using the PR title and body | Branches with multiple review iterations (`wip`, `review fixes`) when aiming for linear "one PR = one atomic change" history |
| **Rebase and merge** | Replays each branch commit one by one onto `main` with new hashes and no merge commit | Teams with strict per-commit atomicity discipline that also require a strictly linear history |

No strategy is universally superior: the professional habit is **aligning how you shape your branch with the merge strategy your team enforces**.

## Worked example

Here is how to turn sprawling PR `#482` into a fast, low-risk merge:

**Step 1 — Separate unrelated work before asking for review.** Split the date-library upgrade and folder rename into a small prerequisite PR (`chore(deps): upgrade date helper`), leaving `#482` focused exclusively on multi-currency refund exports (280 lines including tests).

**Step 2 — Write a reviewable description.** Include three concrete blocks in the PR body:
- **Context:** ticket link and the business problem solved.
- **What changed:** three direct bullets covering logic and edge cases.
- **Verification:** exact test command (`pnpm vitest run src/refunds/`) and manual verification notes.

**Step 3 — Respond to review feedback without erasing reviewer context.** Diego reviews `#482` and flags two edge cases. Instead of running `rebase -i` + `push --force` mid-review (which breaks GitHub/GitLab's "changes since your last review" diff), push a clear forward commit:

```bash
git add src/refunds/export.ts src/refunds/export.test.ts
git commit -m "fix(refunds): handle zero-decimal currencies like JPY"
git push
```

**Step 4 — Sync with `main` and merge using the agreed strategy.** Because `main` moved ahead during review and your team uses **Squash and merge** with Conventional Commits for automated release notes:

```bash
git fetch origin
git merge origin/main
# Resolve any conflict, run tests, and git push
```

In the PR interface, confirm CI passes on the updated merge state, edit the final squash commit title to match the convention (`feat(refunds): export multi-currency refund reports (#482)`), merge, and delete the remote branch.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Opening giant PRs (> 500–800 lines) mixing refactors with features | The PR sits unreviewed for days or gets rubber-stamped ("LGTM") without catching bugs | Split into small, single-purpose PRs (ideally ≤ 300–400 logic lines) |
| Accepting unrelated scope creep inside an open PR | The diff swells with extra tickets, failing new checks or needing extra reviewers | Log a separate ticket and follow-up PR for the new request and ship the current PR cleanly |
| Force-pushing rebased history mid-review | Reviewers lose "changes since last review" tracking and must re-read the entire PR | Push forward commits during active review; with Squash and merge, `main` still gets one clean commit |
| Clicking Squash and merge with a generic title like `feature/refunds` | `git log main` loses clarity and automated changelog tools ignore the release item | Always edit the squash commit subject and body before confirming the merge |
| Merging an outdated branch without re-running CI against current `main` | Branch checks were green, yet combining with newer `main` commits breaks the build | Enforce *Require branches to be up to date* (or a merge queue) and sync with `origin/main` before merging |

## Professional judgment

When recommending a merge strategy for a team, weigh **team size** against **commit discipline**. For fast-moving teams shipping small PRs (1–2 days), **Squash and merge** is usually the most pragmatic default: it guarantees a linear `main` history, makes rolling back an entire feature a single `git revert <hash>`, and lets engineers push review-response commits freely without cluttering `main`.

Conversely, if a PR deliberately contains several substantial, self-contained commits that benefit from individual auditing or partial reverts, **Merge commit** or **Rebase and merge** preserves that granularity—provided the author curates local commits before requesting review (and remembers that reverting a merge commit requires `git revert -m 1`).

One high-leverage habit: **always self-review your full diff on the hosting platform before assigning reviewers**. Catching a stray file, debug statement, or missing test note yourself cuts review turnaround in half.

## Checklist

- [ ] Scoped the Pull Request to one reviewable intent, splitting refactors or unrelated tickets into separate PRs.
- [ ] Self-reviewed the full diff and documented context, key changes, and concrete verification steps.
- [ ] Addressed review feedback with forward commits without breaking the reviewer's incremental diff.
- [ ] Updated the branch against `origin/main` and verified green CI on the final state prior to merging.
- [ ] Merged using the team's agreed strategy with a clean commit message and deleted the merged branch.

:::callout[Key takeaway]{type="key"}
A small, well-documented Pull Request integrated with the team's chosen strategy speeds up code reviews and keeps `main` linear, auditable, and effortless to revert.
:::
