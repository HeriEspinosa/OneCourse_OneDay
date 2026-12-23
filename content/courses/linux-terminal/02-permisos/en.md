---
title: Permissions and chmod
slug: permissions-and-chmod
objective: Convert permissions between symbolic and octal notation and set them with chmod following least privilege.
minutes: 50
---

## The real-world situation

The deployment script fails with `Permission denied`, and a colleague suggests the usual quick fix: `chmod -R 777` on the whole application folder. A few weeks earlier, a security audit found that the `.env` file with the database keys could be read by any user on the server, and that an SSH private key had permissions so open that the SSH client itself refused to use it. You are asked to understand the permission model, fix the failure without opening holes and leave a clear policy for the team.

## The concept

**Owner, group and others.** Every file in Linux has an **owner**, a **group** and permissions for three classes of users. `ls -l` shows them at the start of each line, for example `-rwxr-x---  deploy  www-data  deploy.sh`. The first character is the type: `-` for a file, `d` for a directory and `l` for a symbolic link. The next nine are three `rwx` blocks: the first for the owner (**u**ser), the second for the group (**g**roup) and the third for everyone else (**o**thers). In the example, the owner `deploy` can read, write and execute; the `www-data` group can read and execute; and nobody else can do anything.

**What each letter means.** On a file, `r` allows reading, `w` modifying and `x` running it as a program. On a **directory** the meaning changes: `r` allows listing its contents, `w` creating, renaming or deleting files inside and `x` entering it and accessing its files. That is why a directory without `x` cannot be traversed even if its name is visible.

**Octal notation.** Each permission is worth a number: **r = 4**, **w = 2** and **x = 1**; a dash is 0. They are added per block: `rwx` = 7, `r-x` = 5, `r--` = 4 and `---` = 0. So `rwxr-x---` is **750**. The most common values:

| Octal | Symbolic | Typical use |
|---|---|---|
| `644` | `rw-r--r--` | Regular files: the owner edits, everyone else reads |
| `640` | `rw-r-----` | Configuration read by a service group |
| `600` | `rw-------` | SSH private keys and `.env` files |
| `755` | `rwxr-xr-x` | Scripts and public directories |
| `700` | `rwx------` | The `~/.ssh` directory |

**chmod and chown.** `chmod` changes permissions in two ways. Octal sets all three blocks at once: `chmod 600 ~/.ssh/id_ed25519`. Symbolic adds or removes specific permissions: `chmod u+x deploy.sh` adds execute for the owner, and `chmod go-w config.yaml` removes write from group and others. `chown` changes owner and group and needs `sudo`: `sudo chown deploy:www-data app/`. With `-R`, both act recursively, which should be used with care because it applies the same thing to files and directories.

**Least privilege.** Each user or process should have only the permissions it needs. `chmod 777` gives write access to **any** user or process on the system: if a service is compromised, it can modify your scripts or read your secrets. SSH enforces this rule itself: it rejects a private key that other users can read.

**sudo.** It runs a command with administrative privileges and records who did it. On Ubuntu 26.04 LTS, `sudo` is sudo-rs by default, a Rust reimplementation used the same way. The rule does not change: use it only for what truly requires it.

## Worked example

The failure: `bash: ./deploy.sh: Permission denied`. Instead of trying commands at random:

1. **Who am I?** `whoami` returns `ana`; `id` shows that this user belongs to the `deploy` group.
2. **What permissions does it have?** `ls -l deploy.sh` shows `-rw-r--r-- deploy deploy`: nobody has `x`. The file is readable but not executable.
3. **What does it need?** The owner and group must be able to run it, and everyone else must not be able to modify it. That is `rwxr-x---`, that is, 750: `chmod 750 deploy.sh`.
4. **And the folder?** If the failure persisted, check with `ls -ld` that the directories along the path have `x` for the group, because without it the file cannot be reached.
5. **The `.env`:** `sudo chown app:app .env` and `chmod 600 .env`, so only the user the application runs as can read the secrets.
6. **The SSH key:** `chmod 700 ~/.ssh` and `chmod 600 ~/.ssh/id_ed25519`.

## Common mistakes and anti-patterns

| Mistake | Risk | Fix |
|---|---|---|
| `chmod -R 777` to "fix" a failure | Any process can modify or read everything | Find out which user needs it and give only that |
| `.env` or keys with `644` | Any user on the server reads the secrets | `600` and the right owner |
| Forgetting `x` on directories | `Permission denied` even though the file is fine | Check the path with `ls -ld` |
| `chmod -R` without telling files from folders | Data files marked as executable | Apply permissions by type with `find -type f` and `-type d` |
| Always working with `sudo` | Mistakes affect the whole system | Use `sudo` only when needed |

## Professional judgment

When you hit `Permission denied`, always ask the same questions: who runs the process? What permissions does the file have? And the directories along the path? The answer is almost never to give everyone more permissions, but to adjust the owner, the group or a specific permission.

Define a written policy: which octal value goes with each file type (keys, configuration, scripts, data) and which user each service runs as. That way reviews become mechanical and can be automated.

Treat permissions as part of security, not as a formality: a secrets file readable by everyone is a leak waiting to happen.

## Checklist

- I read the type, owner, group and three blocks in `ls -l` output.
- I convert between symbolic and octal by adding 4, 2 and 1.
- I know what `r`, `w` and `x` mean on files and on directories.
- Private keys and `.env` files have `600` and the right owner.
- `~/.ssh` has `700`.
- I never use `777` as a fix.
- I diagnose with `whoami`, `id`, `ls -l` and `ls -ld` before changing anything.
- I use `sudo` only for what requires it.

:::callout[Key idea]{type="key"}
Every permission is an open door. Read who the owner is and what each user needs, convert with 4, 2 and 1, and give the bare minimum: 600 for secrets, 750 or 755 for scripts and never 777.
:::
