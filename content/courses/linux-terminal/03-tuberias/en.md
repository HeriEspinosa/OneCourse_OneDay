---
title: Pipes, redirections and grep
slug: pipes-redirections-and-grep
objective: Combine commands with pipes and redirections to filter, count and summarize a log file.
minutes: 50
---

## The real-world situation

The API has been returning intermittent errors for two hours. There is no observability dashboard configured on that server: only nginx's access log, with 3 million lines, and the terminal. The product lead asks what percentage of requests fail, from which addresses and on which routes. Opening the file in an editor would freeze the session. You need answers in minutes by combining small tools that read, filter, count and sort text.

## The concept

**The Unix philosophy.** Each tool does one thing well and reads text from its standard input. The **pipe** `|` connects one command's output to the next command's input, so simple pieces can be chained to solve complex problems without writing a program. Data flows line by line, so it works the same with 100 lines as with 3 million.

**The three streams.** Every process has a standard input (0), a standard output (1) and an error output (2). **Redirections** connect them to files:

| Operator | Effect |
|---|---|
| `> file` | Writes the output to the file, **overwriting** it |
| `>> file` | Appends the output to the end of the file |
| `2> file` | Writes only the errors |
| `> file 2>&1` | Writes output and errors to the same file |
| `2>/dev/null` | Discards the errors |
| `< file` | Uses the file as input |

A detail that causes data loss: `sort names.txt > names.txt` leaves the file **empty**, because the shell truncates it before `sort` reads it. Write to a temporary file and rename it afterwards.

**The filtering tools.** `grep` selects lines containing a pattern: `-i` ignores case, `-v` inverts the search, `-c` counts matches, `-n` shows the line number, `-r` searches folders and `-E` accepts extended regular expressions. `awk '{print $1}'` extracts space-separated fields, and `cut -d',' -f2` does the same with a fixed separator. `sort` sorts (numerically with `-n` and in reverse with `-r`), `uniq -c` counts **consecutive** identical lines (which is why it always comes after `sort`), `wc -l` counts lines, `head` and `tail` trim, `sed 's/old/new/g'` replaces text and `tee` copies the output to the screen and to a file at the same time.

**Chaining with logic.** `&&` runs the next command only if the previous one succeeded (`pnpm test && pnpm deploy`), `||` only if it failed and `;` always. A pipeline's exit code is the **last** command's, so a failure in the middle can go unnoticed; in scripts, `set -o pipefail` makes the pipeline fail if any of its pieces fails.

## Worked example

Each line of the nginx log has the IP in field 1, the route in field 7 and the status code in field 9.

1. **How many requests are there?** `wc -l access.log` returns 3,012,450.
2. **How many fail with 5xx?** `awk '$9 ~ /^5/' access.log | wc -l` returns 45,186, that is, 1.5%.
3. **Which codes appear and how often?** `awk '{print $9}' access.log | sort | uniq -c | sort -nr` shows the codes sorted by frequency: 200, 304, 502 and 404 at the top.
4. **Which routes concentrate the 502s?** `awk '$9 == 502 {print $7}' access.log | sort | uniq -c | sort -nr | head -5` reveals that 90% are on `/api/checkout`.
5. **From which IP?** The same pipeline with `$1` instead of `$7` shows there is no dominant IP: it is not an attack, it is a service failure.
6. **Saving the report:** the last pipeline ends in `| tee report-502.txt` to see it and attach it to the incident.

In six commands you have the percentage, the affected route and confirmation that it is not malicious traffic.

## Common mistakes and anti-patterns

| Mistake | Consequence | Fix |
|---|---|---|
| `uniq -c` without `sort` first | Wrong counts, because it only groups consecutive lines | `sort` before `uniq -c` |
| `sort` without `-n` for numbers | '900' ends up ahead of '1200' | `sort -n` or `sort -nr` |
| Redirecting to the same input | The file ends up empty | A temporary file and `mv` |
| Using `>` instead of `>>` | The previous content is lost | `>>` to append |
| Errors that never reach the log | Missing information for debugging | `> log 2>&1` |
| Pipelines without `pipefail` in scripts | A middle failure passes as success | `set -euo pipefail` |

## Professional judgment

Build pipelines step by step: run the first piece with `head` at the end to see the format, add the next one and check the result before going on. It is faster than debugging a long line that does not give what you expect.

When a pipeline answers a recurring question, save it in a script with `set -euo pipefail` and a comment explaining what it answers. If the analysis repeats daily or needs to cross complex data, it is time to move to a programming language or an observability tool.

Be careful with sensitive data: logs can contain IP addresses, emails or tokens. Before sharing a result, trim or anonymize whatever is not needed.

## Checklist

- I know what `|`, `>`, `>>`, `2>`, `2>&1` and `<` do.
- I never redirect output to the same file I am reading.
- I use `grep` with `-i`, `-v`, `-c`, `-n` and `-r` depending on the question.
- I extract fields with `awk` or `cut`.
- I put `sort` before `uniq -c` and use `sort -n` for numbers.
- I build each pipeline piece by piece, checking with `head`.
- I use `tee` when I want to see and save at the same time.
- In scripts, I use `set -euo pipefail` and `&&` to chain dependent steps.

:::callout[Key idea]{type="key"}
Small pieces that chain together: extract with `awk`, filter with `grep`, group with `sort` and `uniq -c`, and rank with `sort -nr`. That way you answer questions about millions of lines in minutes without opening an editor.
:::
