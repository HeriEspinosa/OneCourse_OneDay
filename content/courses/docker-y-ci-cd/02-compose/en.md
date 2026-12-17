---
title: Docker Compose for the whole environment
slug: docker-compose-whole-environment
objective: Configure a compose.yaml with an app and a database, persistent volumes and ordered startup through healthchecks.
minutes: 45
---

## One file, the whole environment

A real application needs several services: the API, PostgreSQL, Redis… **Docker Compose** describes them in a single file, `compose.yaml`, and starts them with one command. Anyone on the team clones the repository and has the same environment within minutes.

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

## What to read carefully

- **`ports: "8080:3000"`** is `host:container`. You open `localhost:8080` on your machine and it reaches port 3000 in the container.
- **Internal network:** inside Compose, each service is reached by its **name**. The API connects to `db:5432`, not `localhost`: inside the container, `localhost` is the container itself.
- **Named volumes:** PostgreSQL's data lives in `pgdata` and survives `docker compose down`. Without a volume, recreating the container loses the database.
- **`depends_on` + `service_healthy`:** the API waits until the database **responds**, not just until its container starts. It requires a `healthcheck` on the `db` service.
- **Variables:** `${DB_PASSWORD}` is read from the environment or from a `.env` file next to `compose.yaml`, which is **not** committed (a `.env.example` is).
- The `version:` key at the top of the file is **obsolete**: Compose v2 ignores it and prints a warning.

## Everyday commands

| Command | What for |
|---|---|
| `docker compose up -d --build` | Builds and starts everything in the background |
| `docker compose ps` · `logs -f api` | Status and live logs of a service |
| `docker compose exec db psql -U app` | Runs a command inside a service |
| `docker compose down` | Stops and removes containers and network; **keeps** volumes |

:::callout[down -v deletes your data]{type="warning"}
`docker compose down -v` also removes named volumes: the local database disappears. Use it only when you deliberately want to start from scratch.
:::
