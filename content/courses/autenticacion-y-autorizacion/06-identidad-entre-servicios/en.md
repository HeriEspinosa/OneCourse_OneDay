---
title: Service-to-service identity and delegated tokens
slug: service-to-service-identity
objective: Configure workload identity, client credentials, token exchange and sender-constrained tokens with mTLS or DPoP between services.
minutes: 50
---

## The real-world situation

Marcos is an architect at an insurance platform with 25 microservices. To call each other, they all use the same API key, stored in an environment variable of each deployment. In addition, the gateway forwards the user's token to any internal service that needs it: the same token works for policies, payments, documents and notifications.

A vulnerability in the document generation service lets an attacker read its environment variables. With the shared key, the attacker calls the payments service directly and queries customers' bank accounts. Reviewing the logs, the team also discovers that the notifications service logged full user tokens, and that those tokens could be reused from any machine during their hour of validity. Marcos needs each service to have its own identity and a stolen token to be worth as little as possible.

## The concept

**Workload identity.** Each service should have its own identity, issued and rotated automatically by the platform, instead of shared secrets. Examples: Kubernetes *service accounts* with short-lived, audience-scoped projected tokens, cloud provider workload identity or **SPIFFE/SPIRE**, the CNCF standard that gives each workload a verifiable identifier such as `spiffe://insurance/ns/payments/sa/api`.

**mTLS between services.** With mutual TLS, both ends present a certificate: the server knows which service is calling, not just that the connection is encrypted. Service meshes automate issuing and rotating those certificates, and allow a policy such as "only `gateway` and `policies` may call `payments`".

**Tokens for machines.** When a service calls an API on its own behalf, with no user behind it, it uses the OAuth **client credentials** flow: it authenticates to the authorization server and receives a token with just the right **audience** (`aud`) and **permissions** (`scope`) for that API.

**Token exchange to propagate the user.** When the call is made on behalf of a user, forwarding the original token widens the risk: it works everywhere. With **token exchange** (RFC 8693), the service hands over the user's token and receives a new, narrower one: a different audience, fewer permissions, a shorter life and an `act` claim stating which service acts on the user's behalf.

| Pattern | When to use it | Risk if the token is stolen |
|---|---|---|
| Shared API key | Never between internal services | Access to everything that accepts it |
| Forwarding the user token | Only if the target is the intended audience | Works for every service that accepts it |
| Exchanged token | Calls on behalf of the user | Limited to one service, some permissions and minutes |
| Client credentials | The service's own calls | Limited to the granted audience and permissions |

**Sender-constrained tokens.** A *bearer* token can be used by anyone who holds it. **Constrained** tokens only work if the presenter proves possession of a key: with **mTLS** (RFC 8705), the token is bound to the client certificate; with **DPoP** (RFC 9449), the client signs a proof on every request with its private key. A token copied from a log is useless without that key.

## Worked example

Marcos plans the migration in three steps.

**Identities and mTLS.** A service mesh gives each of the 25 services a SPIFFE identity with certificates that rotate every few hours. The shared key is replaced by an authorization policy listing the 41 allowed calls between services; any other call is rejected. If the document service is compromised again, it can no longer call payments: it is not on the list.

**Delegated tokens.** The gateway stops forwarding the user's token. For each internal call, it exchanges it for one with the target service `aud`, only the needed `scope` values (for example, `policies:read`) and a 5-minute life, with the `act` claim identifying the gateway. The payments service only accepts tokens whose audience is itself.

**Partner bank integration.** For the external payments API, which accepts access tokens, Marcos uses client credentials with DPoP: every request carries a signed proof, so a leaked token cannot be used from another machine.

Finally, the team fixes logging: logs store only the token identifier, never the full token. After the migration, an internal penetration test confirms that compromising one service no longer grants access to the others.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| One API key shared by everyone | One compromised service compromises all | A dedicated identity per service |
| Forwarding the user token everywhere | One token works for every service | Token exchange with reduced audience and permissions |
| Not validating the audience | Tokens issued for others are accepted | Check `aud` in every service |
| Long-lived *bearer* tokens | Reusable from anywhere | Short life and tokens bound with mTLS or DPoP |
| Logging full tokens | Credential theft from the logs | Log identifiers only |

## Professional judgment

Apply the same distrust inside your network as outside it. Being on the internal network proves nothing: every call must authenticate the calling service and authorize what it asks for.

Design tokens to be worth as little as possible: one audience, few permissions, few minutes and, when the risk justifies it, bound to a key. That way, the day one leaks, the damage is limited to one service, one set of permissions and a short window.

Automate identity. Secrets that someone has to create, copy and rotate by hand end up shared and stale. Platform-issued identities rotate on their own and disappear with the service.

## Checklist

- [ ] Each service has its own identity issued and rotated by the platform.
- [ ] Calls between services use mTLS and a list of allowed calls.
- [ ] Calls on behalf of the user use token exchange with reduced audience and permissions.
- [ ] Every service validates `aud`, `scope` and expiry.
- [ ] Sensitive tokens are sender-constrained and logs do not store full tokens.

:::callout[Key idea]{type="key"}
Give each service its own identity with mTLS, replace shared keys with explicit permissions between services, exchange the user's token for one limited to a single target and a few minutes, and bind sensitive tokens to a key so that copying them is not enough.
:::
