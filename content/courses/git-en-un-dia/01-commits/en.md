---
title: Intentional commits
slug: commits
objective: Save your work in small commits with a single logical change and a clear message.
minutes: 35
---

## Git is a time machine

**Git** records the history of your project as a series of snapshots called **commits**. Each commit stores the state of the files at a moment, who made it, when and, above all, **why**. With that history you can go back, compare versions and work as a team without stepping on each other.

## The three areas

To understand Git you need three places:

1. **Working directory**: the files you edit.
2. **Staging area**: what will go into the next commit.
3. **Repository**: the history of saved commits.

```bash
git status                 # what changed and what is staged?
git add cart.js            # stage a file
git commit -m "Fix tax calculation in the cart"
git log --oneline          # short history
```

`git add` does **not** save anything into history: it only chooses what goes into the next snapshot. The commit is what takes it.

## One commit, one logical change

A good commit tells a single story. If you fix a bug and also reformat ten files, make two commits. That way, if the fix causes a problem, it can be undone without losing the formatting, and reviewers will understand each change on its own.

:::callout[How to write the message]{type="tip"}
Use the imperative and describe the **what** in the first line (about 50 characters max): "Fix tax calculation in the cart". If needed, leave a blank line and explain the **why**.
:::

## Messages that help (and don't)

| Message | Useful? |
|---|---|
| `Fix tax calculation in the cart` | Yes: says what and where |
| `changes` | No: says nothing |
| `misc friday fixes` | No: mixes changes |

Six months from now, the history will be the most honest documentation of your project. Write it for that person, who will probably be you.

Before every commit, check with `git status` and `git diff --staged` what you are about to save. It is the habit that separates a beginner from a professional.
