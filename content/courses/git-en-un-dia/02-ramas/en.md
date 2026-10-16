---
title: Branches to work without fear
slug: branches
objective: Create branches to build features and fix urgent bugs without breaking the main branch.
minutes: 40
---

## A branch is an independent line of work

A **branch** is a pointer to a commit that moves forward every time you save new work. The main branch (usually `main`) holds the stable version, the one in production. Branches let you experiment, build a new feature or fix a bug **without touching `main`** until the change is ready and reviewed.

```bash
git switch -c feature/cart   # create a branch and switch to it
git switch main              # go back to main
git branch                   # list branches
```

## The professional workflow

Most teams follow the same flow:

1. Update `main` (`git pull`).
2. Create a branch with a descriptive name: `feature/...` for new features or `hotfix/...` for urgent fixes.
3. Make small commits on that branch.
4. Open a **Pull Request** so someone reviews the change.
5. Merge into `main` and delete the branch.

## Switching branches with unfinished work

Git will not let you switch branches if that would lose unsaved changes. You have two safe options:

- **Make a commit** on your branch (even a temporary one, with a message like "WIP").
- **Store it temporarily** with `git stash` and get it back later with `git stash pop`.

:::callout[What you should never do]{type="warning"}
`git checkout -f` or `git switch --discard-changes` throw away your local changes without asking. Use them only if you truly want to lose that work.
:::

## Keeping your branch up to date

While you work, `main` keeps moving: teammates merge changes and fixes get released. Bring `main` into your branch often (`git merge main` or `git rebase main`) so that the final merge is small and free of surprises. If an urgent fix was released, updating your branch prevents you from accidentally "undoing" it.

In the practice you will live a real situation: you are halfway through a feature when an urgent production bug arrives. Every decision has consequences, just like on a real team.
