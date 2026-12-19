---
title: Remotes and conflicts
slug: remotes-and-conflicts
objective: Resolve a merge conflict after syncing your branch with the remote, without losing anyone's work.
minutes: 40
---

## Your repository and the remote

Your Git copy lives on your computer. The **remote** (usually called `origin`) is the shared copy on GitHub, GitLab or Bitbucket. Nothing travels on its own: you decide when to send and when to receive.

| Command | What it does |
|---|---|
| `git clone <url>` | Downloads the whole repository and sets up `origin` |
| `git fetch` | **Downloads** what is new on the remote without touching your files |
| `git pull` | `fetch` + **integrates** what was downloaded into your current branch |
| `git push -u origin my-branch` | Uploads your branch the first time and links it to the remote; afterwards `git push` is enough |

`git fetch` is always safe: it lets you see what changed (`git log main..origin/main`) before deciding.

## "Push rejected": someone pushed before you

If a teammate pushed commits to the same branch, your `git push` fails with *rejected (non-fast-forward)*. Git is protecting you: if it accepted your push, it would **erase** the other person's work. The fix is to integrate first:

```bash
git pull --rebase   # replays your commits on top of theirs
git push
```

:::callout[Never "fix" a rejection with --force]{type="warning"}
`git push --force` overwrites the remote with your version and **deletes** other people's commits. If you ever need to rewrite your **own** branch, use `git push --force-with-lease`, which refuses if the remote changed since you last saw it.
:::

## Conflicts: when two people touch the same line

Git merges changes in different parts of a file on its own. If two branches modified **the same lines**, it stops and marks the conflict:

```text
<<<<<<< HEAD
const VAT = 0.16;
=======
const VAT = 0.19;
>>>>>>> origin/main
```

Your version is on top; the incoming one is below. To resolve it:

1. Open each conflicted file (`git status` lists them).
2. Decide the correct result: sometimes one side, sometimes a **combination** of both. If you do not know which is right, **ask** whoever made the other change.
3. Delete the `<<<<<<<`, `=======` and `>>>>>>>` markers.
4. Run the tests, `git add` the file and finish with `git commit` (or `git rebase --continue`).

If you get lost, `git merge --abort` or `git rebase --abort` takes you back to where you started.

## What never gets pushed: `.gitignore`

The `.gitignore` file lists what Git must ignore: dependencies (`node_modules/`), build output (`dist/`) and, above all, **secrets** (`.env`). A secret that reached the remote is considered **leaked** even if you delete the file afterwards: it is still in the history. The right move is to **revoke it and issue a new one** immediately.

In the practice you will face a rejected push and a real conflict on a team in a hurry.
