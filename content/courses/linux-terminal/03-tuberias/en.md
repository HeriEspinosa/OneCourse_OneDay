---
title: Pipes, redirections and grep
slug: pipes-redirections-and-grep
objective: Combine commands with pipes and redirections to filter, count and summarize a log file.
minutes: 45
---

## The Unix philosophy: small pieces that chain together

Each command does **one thing well**, reads text from its **standard input** (stdin) and writes to its **standard output** (stdout). Errors go to a third channel, **stderr**. The pipe `|` connects one command's output to the next one's input:

```bash
grep " 500 " access.log | wc -l
```

This counts how many requests in the access log ended in a 500 error, without opening any editor.

## Redirections

| Operator | Effect |
|---|---|
| `>` | Sends stdout to a file, **overwriting it** |
| `>>` | Appends to the end of the file |
| `2>` | Sends stderr to a file |
| `> output.log 2>&1` | Sends stdout to the file and stderr to the same place |
| `< data.txt` | Uses the file as stdin |
| `cmd1 && cmd2` | Runs `cmd2` only if `cmd1` succeeded (exit code 0) |

## The filtering tools

- `grep "text" file`: lines containing the text. `-i` ignores case, `-v` inverts, `-c` counts, `-r` searches folders, `-E` uses extended regular expressions.
- `cut -d' ' -f1`: extracts the first space-separated field.
- `sort`: sorts; `sort -nr` sorts numerically from highest to lowest.
- `uniq -c`: counts **consecutive** identical lines (which is why it comes after `sort`).
- `head -n 5` / `tail -n 5`: first or last lines.
- `wc -l`: counts lines.

## A real analysis in one line

Which five IPs send the most requests to the server?

```bash
cut -d' ' -f1 access.log | sort | uniq -c | sort -nr | head -n 5
```

Extract the IP, sort to group, count, sort by amount and keep the top five. It is the same logic as a `GROUP BY ... ORDER BY count DESC LIMIT 5` in SQL.

:::callout[> truncates before writing]{type="warning"}
`sort data.txt > data.txt` leaves the file **empty**: the shell truncates it before `sort` reads it. Write to a new file and rename it afterwards.
:::
