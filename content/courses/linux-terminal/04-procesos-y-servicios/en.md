---
title: Processes, services and system resources
slug: processes-services-and-resources
objective: Detect the cause of a slow server with top, ps, ss and journalctl, and manage services and signals safely with systemctl and kill.
minutes: 50
---

## The real-world situation

It is 9:00 on Monday, and the API takes 8 seconds to respond. The incident channel fills up with messages, and someone suggests rebooting the server "just in case". A blind reboot would erase the clues and, if the cause is a process that starts again or a full disk, the problem would return within minutes. In addition, last week the service did not come back after a scheduled reboot because nobody had enabled it. You are asked to find the cause with data and manage the services properly.

## The concept

**Processes and PIDs.** Every running program is a process with a numeric identifier (PID), an owning user and CPU and memory usage. `ps aux` shows a snapshot of every process; `pgrep -a name` searches by name; `top` (or `htop`) shows the heaviest ones in real time, sorted by CPU (`P`) or memory (`M`).

**Load and resources.** `uptime` shows the 1, 5 and 15-minute **load average**: the number of processes running or waiting for CPU or disk. It is read relative to the cores (`nproc`): a load of 12 on 4 cores means there is about three times more work than can be handled. `free -h` shows memory (the "available" column is the one that matters), `df -h` the space on each file system and `du -sh folder` how much a folder takes. When memory runs out, the kernel's **OOM killer** kills processes and logs it in `journalctl -k`.

**Signals.** `kill` sends signals to a process. With no options it sends **SIGTERM (15)**, which asks it to exit and lets it close connections and save state. **SIGKILL (9)**, with `kill -9`, kills it with no chance to clean up and is the last resort, because it can leave corrupt files or locks. Ctrl+C sends **SIGINT (2)** to the foreground process, and Ctrl+Z **suspends** it; `fg` and `bg` resume it in the foreground or background.

**Jobs that outlive the session.** A process started from SSH dies when the connection closes. For long tasks, use `tmux` or `screen`, which keep the session alive and let you reattach, or turn the task into a systemd service.

**systemd and systemctl.** In most current distributions, systemd starts and supervises services. `systemctl status api` shows whether it is active, since when, its PID and its last log lines. `start`, `stop` and `restart` act now; `reload` reloads the configuration without dropping connections if the service supports it. `enable` makes it start at boot, and `enable --now` starts and enables it at once. Starting and enabling are different things: forgetting `enable` is the classic cause of a service that does not come back after a reboot.

**journalctl.** Service logs are read with `journalctl -u api`; `--since "1 hour ago"` bounds the time, `-p err` filters by priority and `-f` follows new messages. `journalctl --disk-usage` shows how much space the journal takes.

**Ports.** `ss -tlnp` lists listening TCP ports with the owning process (it replaces the old `netstat`). It is how you resolve an "Address already in use".

## Worked example

Diagnosing the slow API:

1. `uptime` shows a load of 11.8 on a 4-core server: it is saturated.
2. `top`, sorted by CPU, shows a `python report.py` process at 390% CPU, started by an analytics user: a heavy report running on the production server.
3. `free -h` and `df -h` rule out lack of memory or disk. `journalctl -u api --since "1 hour ago" -p warning` shows timeouts from 8:52, exactly when the report started.
4. The person responsible for the report is notified, and it is stopped with `kill 28311` (SIGTERM). After a few seconds, `pgrep -a report` confirms it has exited; `kill -9` is not needed.
5. The load drops to 1.2 within two minutes, and responses return to 120 ms.
6. For last week's problem: `systemctl is-enabled api` returns `disabled`; `sudo systemctl enable api` fixes it, and the next scheduled reboot is tested in staging.

Follow-up action: heavy reports will move to an analytics server or be scheduled outside peak hours.

## Common mistakes and anti-patterns

| Mistake | Consequence | Fix |
|---|---|---|
| Rebooting without looking | The clues are lost and the cause returns | `uptime`, `top`, `free`, `df` and `journalctl` first |
| Starting with `kill -9` | Corrupt data or locks | SIGTERM, wait, and only then SIGKILL |
| `start` without `enable` | The service does not return after a reboot | `enable --now` |
| Long tasks run in the SSH session | They die if the connection drops | `tmux`, `screen` or a service |
| Reading load without checking cores | Wrong conclusions | Compare with `nproc` |
| Confusing "free" and "available" memory | False memory alarms | Look at "available" |

## Professional judgment

When a server is slow, go from general to specific: load, processes, memory, disk and logs. Each step rules out hypotheses and gives you evidence for the incident report.

Act with the least destructive tool that solves the problem: `reload` before `restart`, restarting a service before rebooting the machine, SIGTERM before SIGKILL. Each step up carries more risk and less information.

Turn what you find into prevention: alerts for load, memory and disk, resource limits for services and a policy on what may run in production.

## Checklist

- I find processes with `ps aux`, `pgrep -a` and `top`.
- I interpret the load average by comparing it with the number of cores.
- I check memory with `free -h` and disk with `df -h` and `du -sh`.
- I stop processes with SIGTERM and use SIGKILL only as a last resort.
- I know the difference between `start`, `restart`, `reload` and `enable`.
- I read logs with `journalctl -u`, `--since`, `-p` and `-f`.
- I find which process holds a port with `ss -tlnp`.
- I run long tasks inside `tmux` or as a service.

:::callout[Key idea]{type="key"}
Evidence first, action second: load, processes, memory, disk and logs. Stop with SIGTERM before SIGKILL, reload before restarting and remember that starting a service is not the same as enabling it.
:::
