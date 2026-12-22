---
title: Model Context Protocol (MCP)
slug: model-context-protocol-mcp
objective: Configure a remote MCP server by choosing the right roles, primitives, transport, and authorization, with controls against malicious servers and tools.
minutes: 55
---

## The real-world situation

You are a platform engineer at a company that sells a CRM to 2,000 organizations. Its customers use different AI assistants (desktop, inside the code editor, inside their intranet), and they all ask for the same thing: "let my assistant look up my opportunities and create tasks in the CRM". Until now the team built a custom integration per assistant: three projects, three authentication models, and three ways to fail. Leadership wants **a single remote MCP server**, deployed on six replicas, and security requires that no customer can see another's data and that nothing gets created without confirmation.

## The concept

Without a standard, connecting N assistants to M services takes N × M integrations. The **Model Context Protocol (MCP)**, released as an open standard in November 2024 and governed since December 2025 by the Agentic AI Foundation (Linux Foundation), defines a common way: you write **one MCP server** and it works with any compatible application.

| Role | What it is | Example |
|---|---|---|
| **Host** | The AI application the person works with | A desktop assistant or an editor |
| **Client** | The connector, inside the host, that talks to one server | One per connected server |
| **Server** | The program that exposes capabilities | The CRM's MCP server |

The server offers three **primitives**, distinguished by who decides to use them:

- **Tools**: functions the **model** decides to call (create a task, search contacts).
- **Resources**: data the **application** reads and adds as context (the sales pipeline schema).
- **Prompts**: templates the **person** picks ("prepare the meeting with this customer").

Messages are **JSON-RPC 2.0** over two transports: **stdio** for local servers and **Streamable HTTP** for remote ones, with authorization based on **OAuth 2.1**. The old HTTP+SSE transport is deprecated, with a one-year off-ramp.

The current revision, **2026-07-28**, changed the protocol at its core:

- **Stateless core.** The `initialize` exchange and the `Mcp-Session-Id` header are gone. Every request carries its protocol version, client identity, and capabilities in `_meta`, so any replica can serve it. An optional `server/discover` lets clients learn capabilities up front.
- **Multi round-trip requests.** If the server needs something from the person (confirming an action, choosing between options), it replies with `resultType: "input_required"`, and the client retries the original call with the answers in `inputResponses`. This replaces server-initiated requests.
- **Header-based routing.** HTTP requests include `Mcp-Method` and `Mcp-Name`, so a gateway can rate-limit or audit per tool without reading the body.
- **Cacheable lists**: responses from `tools/list` and similar carry `ttlMs` and `cacheScope`.
- **Hardened authorization**: the client validates the issuer (`iss`) of the authorization response (RFC 9207), credentials are bound to the issuer that minted them, and dynamic client registration is deprecated in favor of Client ID Metadata Documents.
- **Extensions**: long-running tasks, MCP Apps, and enterprise-managed authorization. **Roots, Sampling, and Logging** are deprecated: they keep working for at least twelve months, but new implementations should not adopt them.

## Worked example

**Step 1. Primitives.** Tools: `search_contacts` and `get_deal` (read) and `create_task` (write). Resource: the pipeline stage schema. Prompt: "prepare customer meeting".

**Step 2. Deployment.** Streamable HTTP behind a load balancer, six replicas with no sticky sessions: the stateless protocol makes this possible. If a tool needs continuity, it returns an explicit identifier the model passes in the next call.

**Step 3. Authorization.** OAuth 2.1 with the CRM's authorization server, minimal scopes (`crm.read` and `crm.tasks.write`), and tokens issued for the MCP server's audience. When the server calls the CRM's internal API, it uses its own credentials or a token exchange; it **never forwards** the user's token to another service.

**Step 4. Confirmation.** `create_task` replies `input_required` with a summary ("Create task 'Send proposal' for Acme, due 01/15") and only creates the task when the client retries the call with the confirmation.

**Step 5. Operations.** The gateway applies per-tool limits using `Mcp-Method` and `Mcp-Name`, and every call is logged with organization, tool, and result.

This platform offers its own MCP server at `/mcp`, with tools for searching courses and paths.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Keeping session state in one replica's memory | Random errors when scaling to several replicas | A stateless protocol and explicit identifiers |
| Forwarding the user's token to other APIs | A compromised server acts as the user everywhere | Its own credentials or a token exchange with the right audience |
| Installing third-party servers without review | Tools with hidden instructions in their descriptions | Trusted sources, pinned versions, and description review |
| Accepting description changes silently | An approved tool changes behavior after an update | Detect changes and require re-approval |
| Admin credentials for everything | One flaw exposes every organization | Minimal scopes per tool and per organization |
| Adopting Sampling in a new server | Dependence on a deprecated capability | Use multi round-trip requests or your own model |

## Professional judgment

- **MCP or direct integration?** If your tool will only be used by your own application, a direct tool call is simpler. MCP pays off when you want **many hosts** to use your capabilities without custom integrations.
- **An MCP server is code with access.** Treat it like any dependency: review, pinned versions, least privilege, and monitoring.
- **The host is the last line of defense**: it should show which tool runs and with which arguments, and ask for approval for actions with side effects.
- **Track the specification.** Pin your SDK version, read each revision's changelog, and plan migrations within the transition window.

## Checklist

- [ ] I chose the right primitive based on who decides: model, application, or person.
- [ ] The remote server uses stateless Streamable HTTP and scales without sticky sessions.
- [ ] Authorization uses OAuth 2.1, minimal scopes, and issuer validation, with no token forwarding.
- [ ] Actions with side effects ask for confirmation through `input_required`.
- [ ] Third-party servers are reviewed, version-pinned, and alert on description changes.
- [ ] I do not adopt deprecated capabilities (Roots, Sampling, Logging) in new servers.

:::callout[Key idea]{type="key"}
MCP turns N × M integrations into one standard server, but an MCP server is code with access: stateless to scale, least-privileged, never forwarding tokens, and with human confirmation for anything that has side effects.
:::
