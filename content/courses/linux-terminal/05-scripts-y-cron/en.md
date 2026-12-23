---
title: Bash scripts and scheduled jobs with cron
slug: bash-scripts-and-cron
objective: Write robust Bash scripts and schedule them with cron or systemd timers, validating the expressions before deploying them.
minutes: 50
---

## The real-world situation

On Monday morning, the team discovers that the database backups did not run on Saturday or Sunday. The script existed and worked when run by hand, but the `crontab` line was `0 3 * * 1-5`: Monday to Friday. On top of that, the previous Thursday the script had failed halfway without anyone noticing, because a middle command returned an error and the rest kept running as if nothing had happened. You are asked to make the server's scheduled jobs reliable, verifiable and documented.

## The concept

**A Bash script is a list of commands with memory.** It starts with the line `#!/usr/bin/env bash` (the *shebang*), which says which interpreter runs it, and it needs execute permission (`chmod 750 backup.sh`). Inside, you use variables (`target="/backups"`), arguments (`$1`, `$2`), conditions (`if [[ -f "$file" ]]; then ... fi`), loops (`for db in sales users; do ... done`) and functions.

**Strict mode.** By default, Bash keeps running even when a command fails. The line `set -euo pipefail` at the top changes that: `-e` stops the script at the first error, `-u` fails if an undefined variable is used (preventing `rm -rf "$DIR/"` from becoming `rm -rf /`) and `-o pipefail` makes a pipeline fail if any of its pieces fails.

**Always quote.** An unquoted variable is split on spaces and expands wildcards: if a file is called `final report.csv`, `rm $file` tries to delete two files. Write `"$file"`. The **ShellCheck** tool detects this and many other common mistakes, and every script should pass it before being deployed.

**Exit codes.** Every command returns 0 on success and another number otherwise; `$?` holds the last one. A script must end with a code that reflects the result, so that cron, systemd or continuous integration know whether it failed.

**cron.** The cron service runs commands according to a five-field expression: **minute** (0–59), **hour** (0–23), **day of month** (1–31), **month** (1–12) and **day of week** (0–7, where 0 and 7 are Sunday). Each field accepts `*` (all), numbers, lists (`1,15`), ranges (`1-5`) and steps (`*/15`, `9-17/2`). Examples: `*/15 * * * *` every 15 minutes; `0 3 * * *` every day at 3:00; `30 2 1 * *` on the 1st of every month at 2:30. Each user's jobs are edited with `crontab -e` and listed with `crontab -l`.

**cron's traps.** The best known: if the day of month **and** the day of week are both restricted (neither is `*`), the job runs when **either** matches, not both. `30 2 1 * 0` runs on the 1st of every month **and** every Sunday. In addition, cron starts with a minimal environment: a reduced `PATH`, none of your variables and your home folder as the working directory. That is why scripts must use absolute paths and redirect their output to a log (`>> /var/log/backup.log 2>&1`); otherwise errors are lost.

**systemd timers.** On distributions with systemd, a *timer* is a more observable alternative: the expression `OnCalendar=Mon..Fri 03:00` is validated with `systemd-analyze calendar`, output goes to `journalctl -u backup`, `Persistent=true` runs missed jobs if the server was off and `systemctl list-timers` shows the next run.

**Avoiding overlaps and idempotency.** If a run takes longer than the interval, two copies can step on each other. `flock -n /tmp/backup.lock script.sh` prevents a second instance from running. And a good script is idempotent: running it twice leaves the same result as running it once.

## Worked example

Fixing the backups:

1. **Script:** `set -euo pipefail` is added, every variable is quoted, absolute paths are used (`/usr/bin/pg_dump`) and the file name includes the date (`sales-$(date +%F).sql.gz`). At the end, backups older than 14 days are deleted with `find /backups -name "*.sql.gz" -mtime +14 -delete`.
2. **Review:** `shellcheck backup.sh` flags an unquoted variable, which is fixed.
3. **Expression:** a daily backup at 3:00 is wanted, so `0 3 * * 1-5` becomes `0 3 * * *`. Before deploying it, you check that it matches a Saturday at 3:00 and not a Saturday at 4:00.
4. **Final crontab line:** `0 3 * * * flock -n /tmp/backup.lock /opt/scripts/backup.sh >> /var/log/backup.log 2>&1`.
5. **Monitoring:** the script sends a signal to a monitoring service when it finishes successfully; if none arrives within 26 hours, an alert fires. That way a silent failure stops being silent.

## Common mistakes and anti-patterns

| Mistake | Consequence | Fix |
|---|---|---|
| Script without `set -euo pipefail` | Keeps running after an error | Strict mode at the top |
| Unquoted variables | Failures with spaces and unexpected deletions | `"$variable"` and ShellCheck |
| Relative paths in cron jobs | "command not found" because of the minimal `PATH` | Absolute paths |
| Output not redirected | Invisible errors | `>> log 2>&1` |
| Restricting day of month and day of week together | Runs more often than expected | Restrict only one or use a timer |
| No lock on long jobs | Overlapping runs | `flock` |
| No success alert | Nobody notices it stopped running | A heartbeat and an alert on absence |

## Professional judgment

Treat production scripts as code: in a repository, reviewed, with ShellCheck in continuous integration and with a comment explaining what they do and who maintains them.

Validate every schedule expression before deploying it, with a tool or by checking specific moments, and document in plain language when it runs ("every day at 3:00 UTC"). Always state the time zone: a daylight-saving change can make a job skip or run twice.

When a script grows beyond a few dozen lines, handles data structures or needs tests, consider moving it to Python or another language. Bash is excellent for chaining commands, not for complex logic.

## Checklist

- Scripts start with a shebang and `set -euo pipefail`.
- Every variable is quoted, and the script passes ShellCheck.
- The script returns an exit code that reflects the result.
- The cron expression is validated and documented in plain language, with its time zone.
- Jobs use absolute paths and redirect their output to a log.
- Day of month and day of week are not both restricted by accident.
- Long jobs use `flock` so they do not overlap.
- There is an alert if the job stops running.

:::callout[Key idea]{type="key"}
A reliable scheduled job combines a strict script (`set -euo pipefail`, quotes, absolute paths), an expression validated before deployment and an alert that fires when it does not run. What fails silently fails twice.
:::
