---
title: Account attacks, attempt limits and secure recovery
slug: account-attacks-and-recovery
objective: Design defenses against credential stuffing and account takeover with progressive limits, challenges and account recovery without back doors.
minutes: 50
---

## The real-world situation

Clara leads security at a marketplace with two million customers. One Sunday night, the system receives 2.1 million sign-in attempts from about 40,000 residential IPs. They are username and password combinations leaked from other sites: the attackers are testing whether customers reuse passwords. 0.06% succeed, and 1,260 accounts fall into the attackers' hands; they change the shipping address and buy gift cards with stored balances.

The policy in place locked an account after five failures, which made things worse: thousands of legitimate customers woke up locked out. On top of that, in several accounts the attackers used email recovery to change the email address and then the password, without the owner receiving any notice. Clara needs to stop these attacks without punishing users.

## The concept

**Types of account attack.**

| Attack | How it works | Typical signal |
|---|---|---|
| ***Credential stuffing*** | Tries credentials leaked from other services | Many different accounts, abnormal global success rate |
| ***Password spraying*** | Tries a few common passwords against many accounts | The same attempt repeated across accounts |
| **Brute force** | Many passwords against one account | Failures concentrated on one user |
| **MFA fatigue** | Sends *push* notifications until the user accepts | Bursts of approval requests |
| **Recovery abuse** | Uses the "forgot password" flow or support | Email or phone changes followed by access |

**Why hard lockout is a bad idea.** Locking an account after N failures sounds safe, but it lets anyone lock a victim out, and it does not stop credential stuffing, which tries each account once or twice. A layered defense works better:

- **Progressive delays** per account: each recent failure doubles the wait.
- **Extra challenges** past a threshold: a CAPTCHA, a *passkey* or a code, instead of a lockout.
- **Per-IP limits** and detection of an IP failing on many different accounts.
- **Risk signals**: new device, unusual country or a sharp drop in the global success rate.
- **Breached passwords**: reject at sign-up or change any password that appears in known breaches, and force a change if detected later.

Attackers spread attempts across thousands of IPs, so per-IP limits are just one layer. The deep defense is *passkeys* or MFA, which make stolen passwords useless.

**MFA fatigue.** "Is this you?" *push* notifications get accepted out of tiredness. Number matching (the user types the number shown on screen) and request limits mitigate it; *passkeys* remove it.

**Secure recovery.** It is the most attacked path, because it is usually the weakest:

- Generic messages ("if the account exists, we will send you a link") so you do not reveal which accounts exist.
- Single-use links with a short expiry, for example 15 minutes.
- Notices to the **previous** email and phone when they change.
- A waiting period before sensitive operations after a credential or contact change.
- Re-authentication for critical actions such as changing the email or withdrawing balance.

## Worked example

Clara redesigns sign-in. Account lockout is replaced by exponential delays (1, 2, 4, 8 seconds, up to 30) and, from five recent failures, a challenge is required. IPs that fail on ten different accounts within fifteen minutes are temporarily blocked. An alert fires when the global sign-in success rate drops below 50%: on a normal day it is around 85%, and during the attack it fell to 4%.

The 1,260 affected accounts are forced to change their password, all their sessions are closed and their address changes are reviewed. From then on, every new password is checked against a database of breached passwords through a hash-prefix query, so the full password never leaves the server.

For recovery, any email change sends a notice to the previous address with a link to revert it, and blocks the use of balances and gift cards for 24 hours. Sensitive actions ask for the password or *passkey* again.

Three weeks later another wave of 1.8 million attempts arrives. 92% is cut off at the IP level, the rest meets delays and challenges and only three accounts without MFA are compromised; none can use the balance thanks to the waiting period.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Locking the account after N failures | Denial of service against victims | Progressive delays and challenges |
| Messages revealing whether the user exists | Account enumeration | Generic, identical responses |
| Per-IP limits only | Useless against thousands of IPs | Layers per account, IP and global signals |
| Changing the email without notifying the old one | Silent account takeover | Notice and revert from the previous contact |
| *Push* MFA without number matching | Approval out of fatigue | Number matching or *passkeys* |

## Professional judgment

Think like an attacker with millions of credentials and thousands of IPs: they will not try one account many times, but many accounts once. That is why the most valuable signal is often global, like the system success rate, and the most effective defense is making leaked passwords insufficient to get in.

Choose responses that do not punish the legitimate user. A delay or a challenge bothers the owner little and a *bot* a lot; an account lockout does exactly the opposite.

Review recovery as strictly as sign-in. If changing the email is easier than signing in, attackers will come in that way. Notices to the previous contact, waiting periods and re-authentication close the back door.

## Checklist

- [ ] There is no hard account lockout: progressive delays and challenges are used.
- [ ] IPs failing on many accounts and drops in the global success rate are detected.
- [ ] New passwords are checked against breached lists.
- [ ] Sign-in and recovery messages do not reveal whether an account exists.
- [ ] Contact changes notify the previous contact and trigger a waiting period.

:::callout[Key idea]{type="key"}
Stop account takeover in layers: delays and challenges instead of lockouts, detection of IPs trying many accounts and of drops in the success rate, rejection of breached passwords and a recovery flow that notifies, waits and re-authenticates.
:::
