---
title: SSRF and safe outbound requests
slug: ssrf-and-outbound-requests
objective: Validate outbound URLs against SSRF with scheme, credential, port, IP and host allowlist checks.
minutes: 50
---

## The real-world situation

An invoicing platform lets you import a company's logo by entering its URL: the server downloads and stores it. In a penetration test, someone entered `http://169.254.169.254/latest/meta-data/`, and the application returned the cloud account's temporary credentials. With them, you could read every company's storage. You are asked to make sure the server can only send requests to safe destinations.

## The concept

**What SSRF is.** In an **SSRF** (Server-Side Request Forgery) attack, the attacker gets **your server** to send a request to a destination of their choosing. The server sits inside your network: it can reach internal services, databases without passwords, admin panels, or the **cloud metadata service**, which hands credentials to anyone who queries it from the machine. Since 2025, the OWASP Top 10 includes SSRF under **A01, broken access control**, because the attacker reaches resources they should not.

**Where it shows up.** In any feature that downloads something from a user-supplied URL: image imports, link previews, configurable webhooks, document converters, or integrations with external services.

**Why blocklists fail.** Blocking "127.0.0.1" or "localhost" does not work, because the same address can be written in many ways: `2130706433`, `0x7f.0.0.1`, `[::1]`, or a domain that resolves to an internal IP. Also, `https://api.example.com@evil.com/` looks like it points to the allowed domain, but the real host is `evil.com`: what comes before the at sign is a user name. The solid defense is an **allowlist**, applied to the URL **after parsing** it with a standard parser, never with regular expressions over the text.

**URL-level checks**, which you will implement in the practice:

1. It can be parsed, and the port is valid.
2. Only the `https` scheme: no `file:`, `gopher:`, or `http:`.
3. It has a host and carries no user name or password.
4. Only the default port.
5. The host is not an IP, in any numeric format.
6. The host exactly matches a domain on the allowlist.

**Network-level checks.** Validating the URL is not enough, because a domain can resolve to an internal IP, or change IP between validation and the request, which is known as DNS rebinding. That is why you also:

- Resolve the name, reject private, loopback, or metadata IPs, and send the request **to that already-checked IP**.
- Do not follow redirects automatically, or validate every hop.
- Limit the timeout and the response size.
- Send requests through an **egress proxy** or from a network with no access to internal services.
- In the cloud, require the version of the metadata service that needs a session token, such as IMDSv2 on AWS, which blocks simple requests.

## Worked example

**Step 1. Contain.** URL import is disabled, and the cloud role credentials that may have leaked are rotated.

**Step 2. Allowlist.** Logos can only be imported from known storage domains; every other company uploads the file directly.

**Step 3. Validate the URL.** A function, like the one in the practice, rejects schemes, credentials, ports, IPs, and hosts outside the list, and logs every rejection with its reason.

**Step 4. Validate the network.** Before connecting, the name is resolved and the IP is checked to be public; redirects are not followed, and the download is limited to 2 MB and 5 seconds.

**Step 5. Harden the cloud.** IMDSv2 is required on every machine, and the application's role loses permissions it does not need. The next penetration test does not manage a single internal request.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| An address blocklist | Bypassed with `2130706433` or `[::1]` | A host allowlist |
| Validating the text with a regex | Bypassed with `@` or uppercase | A standard URL parser |
| Validating only the URL | DNS that resolves to an internal IP | Resolve and check the IP |
| Following redirects | A 302 into the internal network | Disable them or validate each hop |
| An unprotected metadata service | Credentials reachable with a GET | Metadata with a session token |
| Unlimited responses | Huge or slow downloads | Maximum time and size |

## Professional judgment

- **Every user URL is a request from the attacker.** Design assuming they will try to reach your internal network.
- **Allowlist over blocklist.** It is impossible to enumerate every way of writing an internal address.
- **Validate in several layers.** URL, name resolution, network, and cloud permissions complement each other.
- **Avoid the feature if you can.** Uploading a file is safer than downloading it from an arbitrary URL.

## Checklist

- [ ] URLs are parsed with a standard parser.
- [ ] Only `https`, the default port, and hosts on a list are allowed.
- [ ] Credentials in the URL and numeric hosts are rejected.
- [ ] The resolved IP is checked before connecting.
- [ ] Redirects, timeouts, and size are controlled.
- [ ] The metadata service requires a token, and the role has least privilege.

:::callout[Key idea]{type="key"}
In SSRF, your server sends the request the attacker chooses, from inside your network. It is prevented with allowlists over the parsed URL, checking the resolved IP, no automatic redirects, and protected internal and metadata services.
:::
