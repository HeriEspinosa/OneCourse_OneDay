---
title: Model Context Protocol (MCP)
slug: model-context-protocol-mcp
objective: Distinguish MCP roles and primitives to connect an assistant to tools, resources and prompts safely.
minutes: 45
---

## The problem it solves

Without a standard, every AI application would need a custom integration with every system: N assistants × M services. The **Model Context Protocol (MCP)**, published by Anthropic in November 2024 as an open standard, defines a common way to connect assistants to tools and data: you write **one MCP server** and it works with any compatible application. In December 2025 the protocol moved to the **Agentic AI Foundation**, under the Linux Foundation, and the main assistants and editors support it.

## Roles

| Role | What it is | Example |
|---|---|---|
| **Host** | The AI application the person works with | A desktop assistant, a code editor |
| **Client** | The connector, inside the host, that keeps a session with one server | One per connected server |
| **Server** | The program that exposes capabilities | A GitHub server, your database's, your CRM's |

Messages travel as **JSON-RPC 2.0** over two transports: **stdio** (a local server, run as a child process) and **Streamable HTTP** (a remote server). For remote servers, authorization is based on **OAuth 2.1**.

## The server's three primitives

- **Tools:** functions the **model** decides to invoke (create a ticket, look up an order).
- **Resources:** data the **application** can read and pass as context (a file, a database schema).
- **Prompts:** reusable templates **the person** chooses (for example, "review this Pull Request").

This very platform offers its own MCP server at `/mcp`, with tools to search courses and paths.

## Security: an MCP server is code with access

| Risk | Defense |
|---|---|
| Malicious or compromised third-party server | Install only servers from trusted sources and pin versions |
| **Tool poisoning**: descriptions with hidden instructions for the model | Review descriptions; show them to the person; distrust unexpected changes |
| Prompt injection from resources (a document saying "ignore your instructions") | Treat content as untrusted data; confirm sensitive actions |
| Excessive permissions | Least-privilege credentials per server; never pass the user's token through to other services |

:::callout[The host must ask for permission]{type="tip"}
A good host shows which tool is about to run and with which arguments, and asks for approval for actions with side effects. That confirmation is your last line of defense.
:::
