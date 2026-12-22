---
title: Undo changes and recover commits
slug: undo-changes
objective: Undo local or shared changes by choosing restore, revert, reset, or reflog based on scope.
minutes: 50
---

## Real-world situation

It is Wednesday at 11:30 a.m. at a B2B SaaS company. Your team just merged commit `a7d4c10` into `main` to speed up an export query, and five minutes later Grafana alerts a spike of HTTP 500 errors on the export dashboard. Four teammates have already pulled that commit into their local branches. Earlier this morning, you also made two local commits on a private branch you have not pushed yet and accidentally modified `package.json`. You need to roll back production safely without breaking teammates' history and clean up your local workspace without losing valid code.

## The concept

Almost every Git mistake is recoverable, provided you answer one question before typing a command: **does this change live only on my machine, or has it already been shared with the team?**

That boundary determines which of Git's four undo tools is safe:

1. **`git restore` (uncommitted edits):** operates strictly on your working tree and staging area without touching commit history.
   - `git restore --staged <file>` unstages a file while preserving your edits on disk.
   - `git restore <file>` discards local edits and restores the file to the last committed snapshot (irreversible for never-committed edits).
2. **`git revert` (already-shared commits):** creates a **brand-new commit** that applies the exact inverse patch of the faulty commit. No existing hashes are deleted or rewritten, so teammates pull cleanly with zero history conflicts. When reverting a merge commit, specify which parent line to keep using `-m 1`.
3. **`git reset` (strictly local commits):** moves your current branch pointer backward to an earlier commit. Its three modes control what happens to your local zones:
   - `--soft`: moves the branch pointer and leaves the changes staged (ideal for combining or rewording local commits).
   - `--mixed` (default): moves the branch pointer and leaves the changes unstaged in the working tree.
   - `--hard`: moves the branch pointer, clears staging, and **erases** tracked changes in the working tree.
4. **`git reflog` (local safety net):** a chronological log of every commit `HEAD` pointed to on your machine (retained by default for 90 days for reachable refs and 30 days for unreachable commits). It lets you rescue commits "lost" to `reset --hard` or a bad rebase, as long as those changes were committed at least once.

## Worked example

Here is how to handle all three situations cleanly:

**Scenario A — Rolling back a shared bug on `main` without rewriting history:**

```bash
git switch main
git pull --ff-only origin main
git switch -c fix/revert-export-query
git revert a7d4c10
# Git opens the editor with: Revert "perf(reports): cache export query"
# Add the incident link in the commit body and save.
git push -u origin fix/revert-export-query
```

Once merged, `main` gains one clean forward commit that restores service while keeping the full audit trail intact.

**Scenario B — Cleaning up local edits before pushing a private branch:**

```bash
# Unstage package.json while keeping your edits on disk
git restore --staged package.json
# Confirm you want to discard that experimental edit on disk
git restore package.json

# Combine your last two unpushed local commits into one clean commit
git reset --soft HEAD~2
git diff --staged
git commit -m "feat(reports): add CSV column delimiter selector"
```

**Scenario C — Rescuing a local commit wiped by an accidental `reset --hard`:**

```bash
git reflog -n 6
# 91e4a02 HEAD@{0}: reset: moving to HEAD~1
# 4f8c210 HEAD@{1}: commit: feat(reports): add delimiter parser
# 91e4a02 HEAD@{2}: commit: feat(reports): add selector UI

# Create a rescue branch pointing directly at the "lost" commit 4f8c210
git switch -c rescue/delimiter-parser 4f8c210
```

Using `git switch -c` recovers your committed work safely without disturbing your current branch.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Running `git reset --hard` + `git push --force` on `main` or shared branches | Teammates hit diverged histories and their next pulls reintroduce the bug or trigger massive conflicts | Always use `git revert <hash>` for commits already pushed to shared branches |
| Running `git commit --amend` on a commit already shared with teammates | The commit hash changes and `git push` fails as non-fast-forward | Restrict `--amend` to unpushed local commits; once shared, add a new forward commit |
| Expecting `git reflog` to recover uncommitted edits | After `git restore file.ts` or `reset --hard` on uncommitted work, nothing appears in `reflog` | Create a WIP commit or `git stash` before destructive commands; `reflog` only records commits |
| Running `git revert` on a merge commit without `-m` | Git aborts with `error: commit ... is a merge but no -m option was given` | Inspect parents with `git show <hash>` and run `git revert -m 1 <hash>` to preserve the mainline |
| Running `git reset --hard HEAD~1` just to fix a typo or include a missed file | Your last commit's edits disappear from disk and require `reflog` rescue | Use `git reset --soft HEAD~1` or `git commit --amend` (only when strictly local) |

## Professional judgment

The golden rule is the **public history rule**: once a commit lands on `main` or any branch another developer depends on, treat its history as **immutable** and move forward with `git revert` or a new `fix:` commit. Reserve history rewriting (`reset`, `--amend`, `rebase`) strictly for private local commits or personal branches nobody else has based work on.

When rolling back a multi-commit batch on a shared branch without littering the log with five separate reverts, use `git revert --no-commit <oldest>^..<newest>` and commit the complete rollback atomically with incident context.

One senior edge case worth knowing: if you revert a merged PR with `git revert -m 1 <merge-hash>` and later fix the original branch and try re-merging it, Git considers those commits already merged and skips their changes. To re-introduce the feature properly, revert the revert commit (`git revert <revert-hash>`) on a new branch and apply your fix on top.

## Checklist

- [ ] Verified whether the faulty commit exists only locally or has already been shared with teammates.
- [ ] Used `git restore --staged` or `git restore` strictly for uncommitted work, knowing `git restore` discards disk edits.
- [ ] Used `git revert` (with `-m 1` for merge commits) to undo commits already merged into `main`.
- [ ] Used `git reset --soft` when reorganizing local unpushed commits while keeping staged work intact.
- [ ] Verified that commits accidentally dropped by `reset --hard` can be recovered cleanly through `git reflog`.

:::callout[Key takeaway]{type="key"}
The line between `reset` and `revert` is collaborative, not merely technical: rewrite only private local history, and always undo shared commits moving forward with `git revert`.
:::
