---
title: Proxy, configuration and deployment
slug: proxy-configuration-and-deployment
objective: Configure proxy.ts, environment variables, security headers and observability to deploy a Next.js app to production.
minutes: 50
---

## The real-world situation

The store goes to production on Monday. Friday's rehearsal surfaced four problems: the payment secret key was in a `NEXT_PUBLIC_` variable, the admin dashboard was protected only by a redirect, the application started without the shipping service URL and failed three hours later, and nobody knew which errors users were seeing. You are asked for the configuration list and the deployment process so the launch does not depend on luck.

## The concept

**`proxy.ts`: the layer in front of the application.** In Next.js 16, `proxy.ts` replaces `middleware.ts`. It runs before each route is resolved and, by default, on the Node.js runtime. It is used to redirect, rewrite routes, add headers, or run quick checks:

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  if (!request.cookies.has('session')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/admin/:path*'] };
```

The `matcher` limits which routes it runs on: without it, it also runs for every static file. And a security rule: the proxy runs an **optimistic check**. Real authorization is repeated next to the data and in every Server Action, because they are the last barrier.

**Environment variables.**

| Type | When it is read | Who sees it |
|---|---|---|
| No prefix, such as `DATABASE_URL` | At runtime, on the server | Only the server |
| `NEXT_PUBLIC_*` | Inlined into the JavaScript during the **build** | Any visitor |

Changing a public variable requires a rebuild. No secret carries the public prefix. Also, variables are **validated at startup** with a Zod schema: if one is missing, the application does not start, instead of failing in the middle of a purchase.

**Security headers.** The `headers()` function in `next.config.ts` adds headers such as `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and a **Content Security Policy** to every response. If the CSP uses a different nonce per request, it is generated in `proxy.ts`, and those pages are rendered per request, because a cached nonce would protect nothing.

**Observability.** `instrumentation.ts` exports `register()`, which runs when each server instance starts and is the place to initialize OpenTelemetry, and `onRequestError`, which receives server errors to send them to your monitoring system. For secondary work, such as analytics or logging, `after()` runs it after the response is sent, without delaying the user.

**Deploying.** Next.js deploys to managed platforms or as your own Node.js server. For containers, `output: 'standalone'` produces a minimal server with only the dependencies it needs. Either way, the flow is the same: continuous integration, build, migrations, preview, production, and monitoring.

## Worked example

**Step 1. Secrets.** The payment secret key loses its `NEXT_PUBLIC_` prefix and is rotated, because it was already exposed in a build. Only the publishable key remains on the client.

**Step 2. Validation at startup.** An `env.ts` module validates every variable with Zod. In the next rehearsal, the missing shipping URL stops the deployment at the preview stage, not in production.

**Step 3. Proxy and authorization.** `proxy.ts` redirects to login without a session on `/admin`, with a matcher that only covers those routes. Every Server Action in the dashboard also checks the user's role.

**Step 4. Headers and observability.** HSTS, `nosniff`, `Referrer-Policy`, and the CSP are added. `instrumentation.ts` sends errors, with their route and version, to the monitoring system.

**Step 5. Pipeline.** Lint, types, and tests; build; migrations; preview with a smoke test; promotion to production; and one hour of watching errors and metrics after each launch.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Secrets with the `NEXT_PUBLIC_` prefix | The key shows up in public JavaScript | Remove the prefix and rotate the key |
| Relying only on the proxy to authorize | Actions reachable without permission | Also verify next to the data |
| A proxy without a `matcher` | Latency on static files | Limit it to the routes that need it |
| Unvalidated variables | Failures hours after startup | A Zod schema at startup |
| Silencing type errors in the build | Errors that reach production | Fix them before deploying |
| Deploying without observability | You learn about failures from customers | `instrumentation.ts` and alerts |

## Professional judgment

- **Defense in depth.** The proxy filters early, but each layer checks its own part.
- **Fail early and loudly.** A stopped deployment beats a failed purchase.
- **Secrets have a lifecycle.** If a secret is exposed, it is rotated; deleting it from the code is not enough.
- **Launching is when observing begins.** A deployment is not done until errors and metrics are checked.

## Checklist

- [ ] No secret carries the `NEXT_PUBLIC_` prefix.
- [ ] Environment variables are validated at startup.
- [ ] `proxy.ts` has a `matcher`, and authorization is repeated next to the data.
- [ ] Security headers are configured for every route.
- [ ] Server errors are sent to a monitoring system.
- [ ] The pipeline includes tests, migrations, preview, and monitoring.

:::callout[Key idea]{type="key"}
Deploying Next.js at a professional level is configuration, not luck: secrets only on the server, variables validated at startup, `proxy.ts` as a quick filter rather than the only barrier, security headers, and observability from day one.
:::
