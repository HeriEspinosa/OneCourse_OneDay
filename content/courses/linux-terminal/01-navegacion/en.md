---
title: Navigate and manage files
slug: navigate-and-manage-files
objective: Use the basic terminal commands to move around the file system and create, copy, move and delete files safely.
minutes: 35
---

## Why the terminal

Almost every server in the world runs Linux and has no graphical interface. Docker containers, CI pipelines and cloud servers are operated by typing commands. The terminal is also faster and, above all, **repeatable**: whatever you type can be saved in a script.

## Paths: where you are and where you go

The file system is a tree that starts at `/` (the root). Your home folder is `~` (for example `/home/ana`).

- **Absolute path:** starts at `/`, for example `/var/log/nginx`.
- **Relative path:** starts from where you are. `.` is the current folder and `..` the parent folder.

| Command | What it does |
|---|---|
| `pwd` | Prints the current folder |
| `ls -la` | Lists everything, including hidden files (starting with `.`), with permissions and sizes |
| `cd /var/log` · `cd ..` · `cd ~` · `cd -` | Changes folder (`cd -` goes back to the previous one) |
| `mkdir -p projects/api/src` | Creates folders, including the intermediate ones |
| `touch notes.txt` | Creates an empty file (or updates its timestamp) |
| `cp -r source target` | Copies; `-r` copies whole folders |
| `mv old.txt new.txt` | Moves or renames |
| `rm file` · `rm -r folder` | Deletes, **with no trash bin** |
| `cat`, `less`, `head -n 20`, `tail -f` | Read files; `tail -f` follows a log live |

The **Tab** key autocompletes names and **↑** recalls previous commands. `man ls` or `ls --help` shows the help of any command.

:::callout[rm does not forgive]{type="warning"}
There is no trash bin in the Linux terminal. Before an `rm -r`, run `ls` with the same path to see what you are about to delete, and be wary of wildcards such as `rm -r *` in a folder you have not checked with `pwd`. With `rm -ri` the system asks for confirmation file by file.
:::

In the practice you will solve real server tasks by choosing the exact command.
