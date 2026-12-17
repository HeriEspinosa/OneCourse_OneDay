---
title: Images, containers and the Dockerfile
slug: images-containers-and-dockerfile
objective: Write a multi-stage Dockerfile that uses the layer cache, does not run as root and contains no secrets.
minutes: 50
---

## Image and container

- An **image** is a read-only template: base system, dependencies and your code, in **layers**.
- A **container** is a running image, isolated, with its own writable layer. From one image you can launch many identical containers.

That is why Docker removes "it works on my machine": what runs in production is exactly the image you tested.

## A professional Dockerfile

```dockerfile
# Stage 1: build
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# Stage 2: run
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

Four decisions that make the difference:

1. **Layer order.** Docker reuses a layer if nothing before it changed. Copying the manifests first and the code afterwards means `pnpm install` only reruns when dependencies change.
2. **Multi-stage.** Compilers and development dependencies stay in the `build` stage; the final image is smaller and has less attack surface.
3. **Non-root.** `USER node` means a flaw in your application does not hand out root control inside the container.
4. **Pinned versions.** `node:24-alpine`, not `node:latest`: tomorrow's build must match today's. Demanding environments even pin the *digest* (`@sha256:…`).

## What never goes in the image

Add a `.dockerignore` with `node_modules`, `.git` and `.env`. An image can be downloaded and taken apart layer by layer: a `COPY .env` or an `ENV API_KEY=...` exposes the secret to anyone who has the image. Secrets are injected **at run time** (orchestrator variables, secret managers) or, if the build needs them, with `RUN --mount=type=secret`.

:::callout[A layer cannot be erased later]{type="warning"}
If one layer copies a secret and the next one deletes it with `rm`, the secret is still inside the earlier layer. The only fix is to rebuild the image without it and **rotate** the credential.
:::
