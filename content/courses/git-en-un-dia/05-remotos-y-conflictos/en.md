---
title: Remotes, divergence, and conflicts
slug: remotes-and-conflicts
objective: Resolve push rejections and merge conflicts with the remote while preserving teammates' work.
minutes: 55
---

## Real-world situation

It is 6:10 p.m., and tomorrow at 9:00 a.m. you have a live demo with a retail client operating in Mexico and Colombia. You and Lucía are collaborating on the shared branch `feature/checkout-latam`. You just finished subtotal discount logic in `src/pricing/taxes.ts` and run `git push`, but Git rejects it with `rejected (non-fast-forward)`. On top of that, while testing checkout locally you created an untracked `.env.staging` file holding a live gateway test key not yet listed in `.gitignore`. Force-pushing would wipe Lucía's commits, carelessly resolving the conflict would break Colombian VAT, and running `git add .` blindly would leak a secret to the remote repository.

## The concept

Your local Git repository is completely self-contained; the **remote** (conventionally named `origin` on GitHub, GitLab, or Bitbucket) is a separate repository tracked locally via remote-tracking refs (`origin/main`, `origin/feature/...`). Syncing always involves two distinct steps:

1. **Inspect without touching local work (`git fetch`):** downloads new commits from the remote and updates `origin/*` refs while leaving your working tree and current branch untouched. It is always safe to run before deciding how to integrate (`git log HEAD..origin/branch`).
2. **Integrate changes (`git merge` or `git rebase`):** `git pull` runs `fetch` plus integration in one command (`git pull --rebase` replays your local commits on top of incoming ones for a linear log; `git pull --no-rebase` creates a merge commit).

When two teammates edit **different lines**, Git merges both cleanly. A **merge conflict** arises only when two branches edit overlapping lines (or one edits a file the other deleted), because Git refuses to guess business logic. Enabling three-way conflict markers (`git config --global merge.conflictStyle zdiff3`) also displays the **common ancestor** (`|||||||`), making it immediately clear what each side changed relative to the original baseline.

If a `non-fast-forward` rejection occurs on a private branch where **only you** work after an intentional rebase, never use plain `--force`: use `git push --force-with-lease`, which aborts if the remote moved since your last fetch.

## Worked example

Here is the clean workflow when `git push` fails with `non-fast-forward` on `feature/checkout-latam`:

```bash
# 1. Fetch remote state without altering your working tree
git fetch origin

# 2. Inspect what Lucía pushed before integrating
git log --oneline --stat HEAD..origin/feature/checkout-latam
# 7b9d21a feat(pricing): support CO 19% VAT lookup table
#  src/pricing/taxes.ts | 14 ++++++++------
```

You immediately see Lucía updated `src/pricing/taxes.ts`. Next, integrate her commits (when collaborating on already-pushed shared history, `git merge origin/feature/checkout-latam` avoids rewriting shared hashes; when your own commits are strictly local and unpushed, `git rebase origin/feature/checkout-latam` replays them cleanly on top):

```bash
git rebase origin/feature/checkout-latam
# CONFLICT (content): Merge conflict in src/pricing/taxes.ts
```

Opening `src/pricing/taxes.ts` with `zdiff3` enabled shows all three perspectives:

```ts
<<<<<<< HEAD (Lucía's commit on origin)
export const VAT_BY_COUNTRY: Record<string, number> = { MX: 0.16, CO: 0.19 };
||||||| common ancestor
export const VAT = 0.16;
=======
export const VAT = 0.16;
export const MAX_DISCOUNT_PCT = 0.25;
>>>>>>> feat(pricing): add subtotal discount cap (your local commit)
```

Seeing the common ancestor clarifies both goals at once: Lucía replaced the scalar VAT constant with a per-country lookup table, while you introduced a discount cap. Combine **both** changes, update your discount calculation to read `VAT_BY_COUNTRY[country]`, remove all `<<<<<<<`, `|||||||`, `=======`, and `>>>>>>>` markers, and verify with tests:

```bash
pnpm vitest run src/pricing/taxes.test.ts
git status -sb
# Confirm only src/pricing/taxes.ts is modified and .env.staging stays excluded
git add src/pricing/taxes.ts
git rebase --continue
git push
```

If you ever lose your bearings mid-conflict, `git rebase --abort` (or `git merge --abort`) safely restores your branch to its exact pre-conflict state.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Overcoming a rejected push with `git push --force` | Teammates' commits vanish from the remote and open Pull Requests | Integrate via `git fetch` + `merge` or `rebase`; reserve `--force-with-lease` strictly for your own private branch |
| Clicking "Accept Yours" or "Accept Theirs" blindly | Teammates' features silently disappear or TypeScript/tests break on mismatched types | Enable `merge.conflictStyle zdiff3`, align with the other author when business logic overlaps, and combine both intents |
| Leaving conflict markers behind or skipping tests after resolving | Builds fail with syntax errors or CI breaks immediately after pushing | Search for `<<<<<<<`, run the module's full test suite, and review `git diff --staged` before continuing |
| Running `git add .` during conflict resolution with `.env` files on disk | Local credentials get swept into the resolution commit and pushed to the remote | Stage only resolved files explicitly (`git add src/pricing/taxes.ts`) and keep `.env*` in `.gitignore` |
| Deleting a leaked secret in a follow-up commit and assuming it is safe | GitHub/GitLab secret scanning still flags the credential in the earlier commit | Revoke and rotate the credential with the provider immediately; removing a file later does not erase Git history |

## Professional judgment

When should you integrate with **`merge`** versus **`rebase`**? If your commits exist only locally and have never been pushed, `git pull --rebase` (or `git rebase origin/<branch>`) keeps the log clean and linear without noise commits like "Merge branch into branch." Conversely, once two developers have both pushed commits onto a shared branch that others rely on, **`git merge`** is safer because it preserves existing hashes and avoids forcing anyone to reset or force-push.

On remote security, follow one strict rule: **any secret that reached a remote is compromised**. Even if you rewrite local history and force-push, webhooks, CI runners, or forks may have copied it within seconds. Your very first response is always to **revoke and rotate the key** with the provider, and only then fix `.gitignore` and scrub history if required by security policy.

## Checklist

- [ ] Ran `git fetch` and inspected `git log HEAD..origin/<branch>` before integrating teammates' commits.
- [ ] Avoided `git push --force` on shared work (and used `--force-with-lease` only on a private branch after rebasing).
- [ ] Resolved conflicts by combining both business intents and checking with the other author when requirements overlapped.
- [ ] Removed all conflict markers and ran local tests before completing the merge/rebase and pushing.
- [ ] Staged resolved files by explicit path and verified in `git status` that no `.env` or secret entered the commit.

:::callout[Key takeaway]{type="key"}
A rejected push is Git protecting your team's work, not an error to bypass: inspect incoming commits, combine both business intents cleanly, and verify with tests before pushing.
:::
