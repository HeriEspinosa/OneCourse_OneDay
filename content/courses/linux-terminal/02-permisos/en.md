---
title: Permissions and chmod
slug: permissions-and-chmod
objective: Convert permissions between symbolic and octal notation and set them with chmod following least privilege.
minutes: 45
---

## Who can do what

Every file in Linux has an **owner**, a **group** and permissions for three classes of users. `ls -l` shows them like this:

```text
-rwxr-x---  1 deploy  www-data  4096 Dec 17 10:12 deploy.sh
```

The first character is the type (`-` file, `d` directory). The next nine are three `rwx` blocks:

| Block | For whom | In the example |
|---|---|---|
| 1st | **u**ser, the owner (`deploy`) | `rwx`: read, write, execute |
| 2nd | **g**roup (`www-data`) | `r-x`: read and execute |
| 3rd | **o**thers, everyone else | `---`: nothing |

On a **directory**, `r` lets you list its contents, `w` create or delete files inside and `x` enter it.

## Octal notation: add 4, 2 and 1

Each permission is worth a number: **r = 4, w = 2, x = 1**, and `-` is 0. They are added per block:

- `rwx` = 4 + 2 + 1 = **7**
- `r-x` = 4 + 0 + 1 = **5**
- `r--` = **4**, `---` = **0**

So `rwxr-x---` is **750**. The most common values:

| Octal | Symbolic | Typical use |
|---|---|---|
| `644` | `rw-r--r--` | Regular files: the owner edits, everyone else reads |
| `755` | `rwxr-xr-x` | Scripts and public directories |
| `600` | `rw-------` | Private SSH keys, `.env` files |
| `700` | `rwx------` | The `~/.ssh` directory |

## chmod and chown

```bash
chmod 600 ~/.ssh/id_ed25519      # octal: sets all three blocks
chmod u+x deploy.sh              # symbolic: adds execute for the owner
chmod go-w config.yaml           # removes write from group and others
sudo chown deploy:www-data app/  # changes owner and group
```

:::callout[777 is never the answer]{type="warning"}
`chmod 777` gives write access to **any** user or process on the system. If something fails because of permissions, find out which user runs it and give it only what it needs: the principle of **least privilege**. SSH, in fact, refuses a private key whose permissions are too open.
:::

In the practice you will write the function that converts `ls -l` output to octal.
