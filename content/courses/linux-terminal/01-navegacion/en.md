---
title: Navigate and manage files
slug: navigate-and-manage-files
objective: Use the basic terminal commands to move around the file system and create, copy, move and delete files safely.
minutes: 50
---

## The real-world situation

You have just been given access to the server running the company's API. There is no desktop and no file explorer: only a blinking command line. Your first task looks simple: find nginx's configuration file, back it up, change one line and clean up the month-old logs that are filling the disk. A colleague warns you that last year someone ran a wildcard deletion in the wrong folder, and the server had to be restored from a backup. You need to move around fluently and, above all, without breaking anything.

## The concept

**Why the terminal.** The vast majority of servers, containers and continuous integration environments run Linux with no graphical interface. The terminal is how you work on them, and it also lets you repeat, automate and document every step. Today, distributions such as Ubuntu 26.04 LTS even use Rust rewrites of basic tools, but the commands and their options remain the same.

**The file system is a tree.** Everything hangs from the root `/`. The most important folders follow a convention shared by almost every distribution:

| Path | Contents |
|---|---|
| `/etc` | System and service configuration (nginx, ssh) |
| `/var/log` | System and application logs |
| `/home/user` | Personal files; `~` is a shortcut to your folder |
| `/tmp` | Temporary files, which may be deleted on reboot |
| `/usr/bin` | Installed programs |

**Absolute and relative paths.** A path starting with `/` is **absolute** and works from anywhere. Without a leading slash it is **relative** to the folder you are in. The dot `.` is the current folder and `..` the parent, so from `/home/ana/projects/api`, `cd ../..` takes you to `/home/ana`. `pwd` tells you where you are, `cd` moves you and `cd -` takes you back to the previous folder.

**Seeing what is there.** `ls` lists; `ls -lah` shows the long format with permissions, owner and readable size, and includes hidden files, those starting with a dot, such as `.env.example`. To read: `cat` dumps a small file, `less` pages through a large one and lets you search with `/`, `head -n 20` and `tail -n 20` show the start or end, and `tail -f` follows a log's new lines live.

**Creating, copying, moving and deleting.** `mkdir -p a/b/c` creates the whole chain of folders even if they do not exist. `touch` creates an empty file. `cp source destination` copies; with `-r` it copies folders, and with `-a` it also preserves permissions and dates. `mv` moves and also renames. `rm` deletes **with no trash**: what is deleted cannot be recovered from the terminal. `rm -r` deletes whole folders.

**Searching.** `find` locates files by name, type, size or date: `find /var/app -name "*.log" -mtime +30` lists logs modified more than 30 days ago. Adding `-delete` to the same command deletes them, so run it first without that option.

**Wildcards.** The shell expands `*`, `?` and `[...]` **before** running the command: `rm *.log` becomes `rm a.log b.log`. That is why, before any deletion, the professional habit is to run `ls` with the same pattern first.

**Built-in help.** `man command` opens the manual, `command --help` gives a summary, and tools like `tldr` show practical examples. The Tab key autocompletes paths and names, and Ctrl+R searches the command history.

## Worked example

The first day's task, step by step:

1. `pwd` confirms you start in `/home/ana`. `cd /etc/nginx` takes you to the configuration, and `ls -lah` shows `nginx.conf`.
2. Back up before touching anything: `sudo cp -a nginx.conf nginx.conf.bak`. The `-a` option preserves owner, permissions and date.
3. After editing the line, `sudo nginx -t` validates the syntax, and only if it is correct is it applied with `sudo systemctl reload nginx`. If anything fails, the backup lets you roll back in seconds.
4. Log cleanup: `cd /var/app/logs`, `pwd` to confirm the folder, and `find . -name "*.log" -mtime +30` to see the exact list of what would be deleted.
5. With the list reviewed, the same command with `-delete` does the deletion. A final `ls -lah` and `df -h` confirm the result.

## Common mistakes and anti-patterns

| Mistake | Consequence | Right habit |
|---|---|---|
| Deleting with unchecked wildcards | Files in another folder get deleted | `pwd` and `ls` with the same pattern before `rm` |
| Believing `rm` uses a trash | Permanent data loss | Backups and a prior review |
| Editing configuration without a backup | No quick way to roll back | `cp -a file file.bak` before editing |
| Opening a huge log with `cat` or an editor | Frozen terminal or exhausted memory | `less`, `head`, `tail` |
| Confusing relative and absolute paths | The command acts in the wrong folder | Use absolute paths for sensitive operations |
| `cp` without `-r` for folders | The command fails or copies partially | `cp -r` or `cp -a` |

## Professional judgment

Before any destructive operation, check where you are and what you are about to touch. Two seconds with `pwd` and `ls` save hours of restoring.

In scripts and sensitive operations, prefer absolute paths: they do not depend on the folder they run from. And never run as superuser what you can do with your own user: `sudo` amplifies mistakes too.

Learn to read the local documentation. On a server with no internet, `man` and `--help` are your only reference, and understanding a command's options before using it is faster than undoing its effects.

## Checklist

- I know which folder I am in (`pwd`) before creating, moving or deleting.
- I tell absolute from relative paths and use `.`, `..` and `~`.
- I use `ls -lah` to see permissions, sizes and hidden files.
- I read large logs with `less`, `head` or `tail -f`.
- I back up with `cp -a` before editing configuration.
- I test every wildcard with `ls` before using it with `rm`.
- I run `find` without `-delete` before deleting with it.
- I check `man` or `--help` for an unfamiliar command.

:::callout[Key idea]{type="key"}
The terminal has no trash and no undo button. Check where you are, look at what you are about to touch, back up before editing and test every pattern before deleting.
:::
