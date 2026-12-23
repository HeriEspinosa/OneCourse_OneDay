---
title: Secure SSH and server incident diagnosis
slug: secure-ssh-and-server-diagnosis
objective: Configure key-based SSH access and diagnose a full-disk or downed-service incident with evidence and without losing data.
minutes: 50
---

## The real-world situation

Friday, 18:40, in the middle of a campaign: the online store returns 502 errors, and you are on call. To save time, someone pastes the root password into the chat, and someone else suggests opening password SSH to the whole internet so the entire team can help. When you get in, the disk is at 100% because of a 38 GB debug log, and deleting it does not free the space. Within an hour you must restore the service without opening security holes or losing the logs that will explain what happened.

## The concept

**SSH with keys, not passwords.** SSH encrypts the connection to the server and lets you authenticate with a key pair: the private key stays on your machine, and the public key is copied to the server in `~/.ssh/authorized_keys`. The recommended algorithm today is **Ed25519**: `ssh-keygen -t ed25519 -C "ana@laptop"` generates the pair, with a passphrase that protects the private key, and `ssh-copy-id user@server` installs the public one. Current OpenSSH versions (10 and later) have removed DSA keys and use a hybrid post-quantum key exchange by default (`mlkem768x25519-sha256`), so keeping client and server up to date is part of security.

**Client configuration.** The `~/.ssh/config` file stores the alias, user, key and port for each server, and `ProxyJump` lets you go through a bastion server. `ssh-agent` keeps the unlocked key during the session so you do not retype the passphrase.

**Hardening the server.** In `/etc/ssh/sshd_config`: `PasswordAuthentication no` (keys only), `PermitRootLogin no` (each person logs in with their own user and uses `sudo`, so there is a record of who did what) and, where possible, access restricted to a VPN or known addresses with the firewall. Password SSH open to the internet receives thousands of brute-force attempts within minutes.

**Changing the configuration without locking yourself out.** Before reloading SSH, validate with `sudo sshd -t`: a syntax error can stop the service from starting. Keep the current session open and test access from a second terminal before closing it. If you get locked out, the provider's emergency console is the last resort.

**Copying files.** `scp file user@server:/path` copies single files, and `rsync -avz source/ target/` synchronizes folders by transferring only the differences.

**Evidence-based diagnosis.** When a service is down, the order is always the same: `systemctl status service`, `journalctl -u service --since "30 min ago"`, `uptime`, `free -h` and `df -h`. A "No space left on device" message leads you to find what is using the space with `sudo du -sh /var/log/* | sort -h`.

**Ghost space.** In Linux, a deleted file that a process still holds open **keeps taking up space** until the process closes it. `sudo lsof +L1` lists those files. That is why, to free a log in use, it is better to empty it with `sudo truncate -s 0 file.log`, or to restart the service cleanly after deleting it.

**Prevention.** `logrotate` rotates, compresses and removes old logs according to a policy (for example, daily with 7 copies). `SystemMaxUse` in journald's configuration caps the journal's size. A disk alert at 80% turns an outage into a warning. And secrets, such as the `.env` file, must have `600` permissions and belong to the service user.

**Closing the incident.** A **blameless postmortem** records the timeline, the root cause, the commands used and actions with an owner and a date. The goal is to improve the system, not to point at people.

## Worked example

The Friday on-call shift, handled well:

1. **Access:** you log in with your user and your Ed25519 key (`ssh store-prod`, defined in `~/.ssh/config`) and ask for the root password that circulated in the chat to be changed.
2. **Evidence:** `systemctl status tienda` shows continuous restarts; `journalctl -u tienda` repeats "No space left on device"; `df -h` shows `/` at 100%.
3. **Cause:** `sudo du -sh /var/log/* | sort -h` points to `/var/log/tienda`, and inside it, `debug.log` at 38 GB: someone left the DEBUG level on.
4. **Freeing space:** `sudo truncate -s 0 /var/log/tienda/debug.log` frees the 38 GB instantly even though the process holds the file open. `df -h` confirms it. The level is lowered to INFO, and the service is restarted with `systemctl restart tienda`.
5. **Prevention:** a `logrotate` rule for `/var/log/tienda/*.log`, a journal size cap and a disk alert at 80%. Along the way, `.env` goes from `777` to `600` owned by `tienda`.
6. **Closing:** a postmortem with the 35 minutes of downtime, the root cause (an unrotated log with DEBUG on) and four actions with owners.

## Common mistakes and anti-patterns

| Mistake | Risk | Fix |
|---|---|---|
| Sharing the root password | No traceability and an exposed credential | Personal keys and `sudo` |
| Password SSH open to the internet | Brute force within minutes | `PasswordAuthentication no` and restricted access |
| Reloading `sshd` without validating | Locking yourself out of the server | `sshd -t` and an open session |
| Rebooting without diagnosing | The cause returns and clues are lost | `status`, `journalctl` and `df` first |
| `rm` on an open log | The space is not freed | `truncate -s 0`, or a restart after `lsof +L1` |
| `rm -rf /var/log/*` | Audit logs are lost | Empty only the offending file |
| Looking for culprits | The team hides mistakes | A blameless postmortem |

## Professional judgment

In an incident, pressure pushes you to act fast; experience teaches you to look first. Two minutes of diagnosis save an hour of useless reboots and give you the evidence to explain what happened.

Do not trade security for urgency: a door opened during an incident tends to stay open for weeks. If you must make an exception, write it down and review it when you close.

Every incident should leave the system better: log rotation in the base image, alerts before the failure and a written runbook that lets the next on-call person resolve it in ten minutes.

## Checklist

- I log in with my own user and an Ed25519 key protected by a passphrase.
- The server has `PasswordAuthentication no` and `PermitRootLogin no`.
- I validate with `sshd -t` and keep a session open before reloading SSH.
- I diagnose with `systemctl status`, `journalctl`, `uptime`, `free` and `df` before acting.
- I free logs in use with `truncate -s 0` and check with `df -h`.
- I use `lsof +L1` when space is not freed after deleting.
- I configure `logrotate`, the journal cap and a disk alert.
- Secrets have `600` permissions and the right owner.
- I close with a blameless postmortem and actions with owners.

:::callout[Key idea]{type="key"}
Log in with your key, never with a shared password; look before you touch; free space without destroying evidence; and close every incident with prevention and a blameless postmortem.
:::
