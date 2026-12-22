---
title: Branches, context switching, and hotfix flow
slug: branches
objective: Create isolated branches to build features and fix urgent bugs without destabilizing main.
minutes: 55
---

## Real-world situation

It is Friday at 5:15 p.m. You work on the product engineering team of an online retailer and have spent three hours on `feature/corporate-coupons`: four files are modified locally and a new migration draft is half written. Suddenly a critical monitoring alert fires: checkout completion dropped 34% after release `v4.12.0` went live ten minutes ago. Support confirms the mobile pay button throws an unhandled error. You must pause your feature without losing a line, isolate the fix from the exact production commit, get a fast peer review, and make sure your feature branch picks up the fix on Monday.

## The concept

In Git, a **branch** is not a heavy copy of project directories: it is simply a **lightweight, movable pointer** to a commit, paired with `HEAD`, which tracks whichever branch you currently have checked out. Creating a branch takes milliseconds and negligible disk space, making isolated lines of work practical for every task.

The main branch (`main`) holds deployable or production code. Modern engineering teams rely on two complementary practices on top of it:

- **Trunk-based development with short-lived branches:** each task lives on a dedicated branch (`feature/...`, `fix/...`, `hotfix/...`) cut from an up-to-date `main` and merged within 1–2 days after CI and code review.
- **Hotfix branches:** during a production incident, the fix always starts from the exact production commit (fresh `main` or the release tag), never from an in-progress feature branch containing unreleased code.

When you need to switch branches while holding unfinished edits, Git protects your workspace by refusing switches that could overwrite uncommitted work. You have two clean ways to preserve context:

1. **A temporary `WIP` commit on your feature branch:** best when the unfinished change is large or spans new files; you can clean it up before opening a Pull Request.
2. **Stashing (`git stash`):** stores local modifications on a stack to leave a clean working tree. Use `git stash push -u -m "description"` so untracked files are included and the entry stays identifiable later.

## Worked example

Here is the end-to-end sequence for resolving an urgent production bug without losing progress on `feature/corporate-coupons`:

```bash
# 1. Inspect everything open on your current branch
git status -sb
# ## feature/corporate-coupons
#  M src/checkout/coupons.ts
# ?? migrations/202612_coupons.sql

# 2. Save your work including untracked files with a clear label
git stash push -u -m "wip: corporate coupons validation"

# 3. Switch to main, fetch the exact production state, and branch the hotfix
git switch main
git pull --ff-only origin main
git switch -c hotfix/pay-button-currency
```

Apply the minimal fix in `src/checkout/pay-button.ts`, add a regression test reproducing the failure, and record an atomic commit:

```bash
git add src/checkout/pay-button.ts src/checkout/pay-button.test.ts
git diff --staged
git commit -m "fix(checkout): guard undefined currency on mobile pay button"
git push -u origin hotfix/pay-button-currency
```

Once the hotfix Pull Request is reviewed and merged into `main`, return to your feature, pull the hotfix into your branch so you do not regress it later, and restore your stashed work:

```bash
git switch main
git pull --ff-only origin main
git branch -d hotfix/pay-button-currency

git switch feature/corporate-coupons
git merge main
git stash list
git stash pop
```

Using lowercase `git branch -d` adds a built-in safety check: Git only deletes the branch if its commits are already merged into `main`.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Fixing a production bug directly inside a `feature/...` branch | The emergency PR diff mixes the bug fix with unfinished feature code | Always cut `hotfix/...` from an updated `main` so only the fix ships |
| Running `git switch --discard-changes` or `git checkout -f` to bypass Git's block | Local edits vanish with no commit and no entry in `git stash list` | Save work first with `git stash push -u -m "..."` or a local WIP commit before switching |
| Running plain `git stash` without `-u` when new files exist | Newly created files stay behind and follow you into `hotfix/`, polluting the fix | Use `git stash push -u` (or make a WIP commit on your feature branch) whenever untracked files exist |
| Cutting a hotfix from a stale local `main` | Your branch diverges from production and triggers avoidable conflicts or outdated code | Run `git pull --ff-only origin main` right before `git switch -c hotfix/...` |
| Forgetting to update `feature/...` after a hotfix lands | Days later your PR conflicts or accidentally reverts the emergency fix | Integrate `main` regularly into your active branch (`git merge main` or `git rebase main`) |

## Professional judgment

Choosing between a **WIP commit** and **`git stash`** depends on how long the interruption will last. For a twenty-minute detour, `git stash push -u -m "..."` keeps your branch log clean. If the interruption could span hours or days, a WIP commit on your private feature branch is safer: it lives visibly in history, never gets lost in a pile of unnamed stashes, and can even be pushed to your remote feature branch as backup.

Keep branches **short-lived** (ideally 1–3 days). Long-running branches drift away from `main`, inflate review load, and multiply merge conflicts. When a large initiative takes longer, slice it into small incremental merges guarded behind a feature flag so you integrate daily without exposing half-built behavior to users.

Finally, resist pushing directly to `main` or bypassing branch protection "because it's an emergency": a focused five-minute peer review on a hotfix prevents secondary outages far faster than recovering from a second broken release.

## Checklist

- [ ] Preserved in-progress work with `git stash push -u -m "..."` or a WIP commit before switching branches.
- [ ] Updated local `main` via `git pull --ff-only` before cutting a new feature or hotfix branch.
- [ ] Named the branch with a clear prefix and intent (`feature/...`, `fix/...`, `hotfix/...`).
- [ ] Kept the hotfix minimal with a regression test and peer review before merging into `main`.
- [ ] Deleted the merged branch with `git branch -d` and synced my active feature branch with the updated `main`.

:::callout[Key takeaway]{type="key"}
Branches provide cheap, reliable isolation: never bundle unfinished feature code into a production fix, and always cut new branches from an up-to-date `main`.
:::
