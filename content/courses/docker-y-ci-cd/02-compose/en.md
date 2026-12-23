---
title: Docker Compose for the whole environment
slug: docker-compose-whole-environment
objective: Configure a compose.yaml with an app and a database, persistent volumes and ordered startup through healthchecks.
minutes: 50
---

## The real-world situation

Every new team member takes two days to get the environment working: installing PostgreSQL and Redis in the right version, creating users, tweaking variables, and figuring out why the API starts before the database and fails. On top of that, someone accidentally wiped their local database with a misremembered command. You are asked to make it possible for anyone to clone the repository and have the whole environment running in minutes, with no manual steps.

## The concept

**One file, the whole environment.** A real application needs several services: the API, PostgreSQL, Redis… **Docker Compose** describes them in a single file, `compose.yaml`, and starts them with one command.

```yaml
services:
  api:
    build: .
    ports:
      - "8080:3000"
    environment:
      DATABASE_URL: postgres://app:${DB_PASSWORD}@db:5432/app
    depends_on:
      db:
        condition: service_healthy
    develop:
      watch:
        - action: sync
          path: ./src
          target: /app/src
        - action: rebuild
          path: package.json

  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      retries: 10

volumes:
  pgdata:
```

**What to read carefully:**

- **`ports: "8080:3000"`** is `host:container`: you open `localhost:8080` and reach port 3000 in the container. On a server, the database publishes no ports: the API reaches it over the internal network.
- **Internal network:** each service is reached by its **name**. The API connects to `db:5432`, not `localhost`, because inside the container `localhost` is the container itself.
- **Named volumes:** PostgreSQL data lives in `pgdata` and survives `docker compose down`. For code in development you use a bind mount or `watch`, which reflect your files instantly.
- **`depends_on` with `service_healthy`:** the API waits for the database to **respond**, not just for its container to start. It requires a `healthcheck` on `db`.
- **Variables:** `${DB_PASSWORD}` is read from the environment or from a `.env` next to `compose.yaml`, which is **not** pushed to the repository; a `.env.example` is. For file-based secrets there is the `secrets` section, which mounts them at `/run/secrets/`.
- **`docker compose watch`:** with the `develop.watch` section, it syncs code without rebuilding and rebuilds only when dependencies change.
- **Profiles and overrides:** `profiles` marks optional services, such as a test mail server, and `compose.override.yaml` adds local tweaks without touching the base file.
- The `version:` key at the top of the file is **obsolete**: Compose v2 ignores it.

**Everyday commands:**

| Command | What for |
|---|---|
| `docker compose up -d --build` | Builds and starts everything in the background |
| `docker compose ps` · `logs -f api` | Status and live logs of a service |
| `docker compose exec db psql -U app` | Runs a command inside a service |
| `docker compose config` | Shows the configuration with variables resolved |
| `docker compose down` | Stops and removes containers and network; **keeps** volumes |

**Restarts and resources.** On a single server, `restart: unless-stopped` brings a service back after a crash or a reboot, and resource limits keep one container from starving the others of memory. These settings help with small deployments, but they do not replace a real orchestrator when you need several machines.

## Worked example

**Step 1. Services.** `api`, `db`, and `redis` are described, with pinned image versions.

**Step 2. Ordered startup.** `db` and `redis` have healthchecks, and the API depends on both with `service_healthy`. Connection errors at startup disappear.

**Step 3. Persistent data.** PostgreSQL uses the `pgdata` volume. The team documents that `down -v` deletes the data and is only used on purpose.

**Step 4. Variables.** `.env.example` is versioned with names and sample values. The real `.env` stays in `.gitignore`.

**Step 5. Fast development.** With `docker compose watch`, every code change shows up within seconds. A new team member goes from two days to fifteen minutes to get the environment running.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Connecting to `localhost` from another container | Connection refused | Use the service name |
| `depends_on` with no condition | The API fails at startup | `service_healthy` and a healthcheck |
| A database without a volume | Data lost when recreated | A named volume |
| Passwords in the versioned `compose.yaml` | Secrets in the git history | A local `.env` or `secrets` |
| Publishing the database port on a server | It shows up in external scans | Internal network only |
| `down -v` out of habit | An empty local database | Use it only on purpose |

## Professional judgment

- **The environment is code.** If it is not in `compose.yaml`, someone will do it differently.
- **Wait until it is ready, not until it exists.** Healthchecks avoid arbitrary waits.
- **Separate the base from the differences.** One common file plus overrides and profiles, instead of several near-identical files.
- **Compose is not a production orchestrator at scale.** For several servers and high availability, use a platform such as Kubernetes.

## Checklist

- [ ] Every service uses a pinned image version.
- [ ] Services connect by name on the internal network.
- [ ] Persistent data lives in named volumes.
- [ ] Dependencies wait with `service_healthy`.
- [ ] Secrets are not in the repository, and a `.env.example` exists.
- [ ] The team uses `watch` or bind mounts to develop without rebuilding.

:::callout[Key idea]{type="key"}
Docker Compose turns the environment into code: services connected by name, data in named volumes, ordered startup with healthchecks, and secrets kept out of the repository. A new team member clones and starts in minutes.
:::
