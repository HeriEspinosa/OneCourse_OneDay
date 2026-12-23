---
title: Images, containers and the Dockerfile
slug: images-containers-and-dockerfile
objective: Write a multi-stage Dockerfile that uses the layer cache, does not run as root and contains no secrets.
minutes: 50
---

## The real-world situation

A fintech's API is deployed by copying the code to three servers and running `npm install` on each one. Every server ends up with different dependency versions, the build takes twelve minutes, and the last audit found a 1.4 GB test image that ran as root and contained the `.env` file with the payment gateway key. You are asked to package the API into a small, reproducible, secure image.

## The concept

**Image and container.** An **image** is a read-only template with the base system, the dependencies, and your code, organized in **layers**. A **container** is a running image, isolated, with its own writable layer. You can launch many identical containers from one image. That is why Docker eliminates "it works on my machine": what runs in production is exactly the image you tested.

**A professional Dockerfile:**

```dockerfile
# syntax=docker/dockerfile:1
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,target=/root/.local/share/pnpm/store \
    corepack enable && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build && pnpm prune --prod

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

Five decisions make the difference:

1. **Layer order.** Docker reuses a layer if nothing before it changed. Copying the manifests first and the code afterwards means installation only repeats when dependencies change. The cache mount keeps the package store between builds without putting it in the image.
2. **Multi-stage.** Compilers and development dependencies stay in the `build` stage. The final image is smaller and has less attack surface. For static binaries, such as Go ones, the final stage can be `distroless` or even `scratch`.
3. **No root.** `USER node` means a flaw in your application does not give root control inside the container. When running it, `--cap-drop ALL` and not using `--privileged` reduce privileges even further.
4. **Pinned versions.** `node:24-alpine` and not `node:latest`, so tomorrow's build is the same as today's. In demanding environments the **digest** (`@sha256:…`) is pinned and updated deliberately with Dependabot or Renovate.
5. **Exec form.** `CMD ["node", "dist/server.js"]` makes Node receive the SIGTERM signal directly so it can shut down gracefully. In shell form, the signal stays with the shell.

**What never goes in the image.** A `.dockerignore` excludes `node_modules`, `.git`, and `.env`, which also shrinks the context sent to the build. An image can be downloaded and taken apart layer by layer: a `COPY .env` or an `ENV API_KEY=...` exposes the secret to anyone who has the image. Secrets are injected **at runtime** or, if needed during the build, with `RUN --mount=type=secret`, which leaves no trace in any layer.

**Automated review.** `docker build --check` evaluates the Dockerfile with BuildKit's checks and warns about bad practices without building the image. It is a cheap and very useful CI step.

## Worked example

**Step 1. Diagnosis.** `docker history` shows that the test image copies the whole repository, including `.env`, in a 600 MB layer, and that it has no `USER`.

**Step 2. Reorganize.** The build and runtime stages are separated, and the manifests are copied before the code.

**Step 3. Clean the context.** A `.dockerignore` is added. The build context drops from 900 MB to 3 MB.

**Step 4. Secrets.** The payment key is removed from the image and **rotated**, because it was already exposed. The private package registry token is passed with `--mount=type=secret`.

**Step 5. Result.** The image goes from 1.4 GB to 180 MB, the cached build takes 40 seconds, and all three servers run exactly the same image, identified by its digest.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| `COPY . .` before installing dependencies | Every change reinstalls everything | Copy the manifests first |
| Final image with compilers | Images over 1 GB | Multi-stage build |
| No `USER` | The process runs as root | `USER` with an unprivileged user |
| `FROM image:latest` | Different builds with no code changes | A pinned version or digest |
| Secrets in `COPY`, `ENV`, or `ARG` | Visible in `docker history` | Secret mounts and runtime variables |
| `CMD` in shell form | The app does not receive SIGTERM | Exec form with brackets |

## Professional judgment

- **The image is the artifact.** It is built once, and the same one is deployed to every environment.
- **Small is secure.** Every package that is not there is a vulnerability you do not have to patch.
- **An exposed secret gets rotated.** Rebuilding the image without it is not enough: someone may have downloaded it.
- **Automate the review.** Build checks and image scanning belong in the pipeline, not in the team's memory.

## Checklist

- [ ] Layers that rarely change come first.
- [ ] The build is multi-stage, and the final image only has what it needs.
- [ ] The process does not run as root.
- [ ] The base image has a pinned version or digest.
- [ ] There is a `.dockerignore`, and no layer contains secrets.
- [ ] `CMD` uses the exec form.

:::callout[Key idea]{type="key"}
A good Dockerfile produces a small, reproducible, unprivileged image: layers ordered for the cache, a multi-stage build, a non-root user, pinned versions, and no secrets inside. If a secret reached a layer, it gets rotated.
:::
