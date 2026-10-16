---
title: Undo changes without fear
slug: undo-changes
objective: Undo changes with restore, revert and reset by choosing the safe tool for each situation.
minutes: 35
---

## Making mistakes is part of the job

Everyone makes mistakes: you edit the wrong file, commit something you should not have, or push a bug. What sets a professional apart is knowing how to **undo it without causing a bigger problem**. Git gives you several tools, and the key is choosing the right one depending on **where** the mistake is.

## Changes you have not saved yet: `git restore`

If you modified a file and want to go back to the last committed version:

```bash
git restore app.js            # discard changes in the working directory
git restore --staged app.js   # unstage it (keeps the changes)
```

## A commit you already shared: `git revert`

If the mistake is already on `main` and your teammates pulled it, **do not rewrite history**. `git revert` creates a new commit that does exactly the opposite of the problematic one:

```bash
git revert a1b2c3d
```

History stays intact and everyone can sync without conflicts. It is the safe way to undo on shared branches.

## Local commits nobody has seen: `git reset`

`git reset` moves your branch backwards. It is useful for reorganizing commits that **only exist on your machine**:

```bash
git reset --soft HEAD~1   # undo the commit, keep the changes staged
git reset --hard HEAD~1   # undo the commit and DELETE the changes
```

:::callout[Safety rule]{type="warning"}
Never use `reset --hard` followed by `push --force` on a shared branch: you would erase other people's work. If the commit is already public, use `revert`.
:::

## The lifesaver: `git reflog`

Did a `reset --hard` and lost a commit? For a while, Git keeps a log of every place your branch has been. With `git reflog` you find the hash of the "lost" commit and recover it by creating a branch on it: `git switch -c rescue <hash>`.

In the practice you will decide which tool to use in concrete situations. Remember the key question: is the mistake only on my machine, or did I already share it?
