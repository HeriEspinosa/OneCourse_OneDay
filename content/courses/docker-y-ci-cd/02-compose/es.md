---
title: Docker Compose para el entorno completo
slug: docker-compose-entorno-completo
objective: Configurar un compose.yaml con aplicación y base de datos, volúmenes persistentes y arranque ordenado mediante healthchecks.
minutes: 45
---

## Un archivo, todo el entorno

Una aplicación real necesita varios servicios: la API, PostgreSQL, Redis… **Docker Compose** los describe en un solo archivo, `compose.yaml`, y los levanta con un comando. Cualquier persona del equipo clona el repositorio y tiene el mismo entorno en minutos.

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

## Lo que hay que leer bien

- **`ports: "8080:3000"`** es `anfitrión:contenedor`. Abres `localhost:8080` en tu máquina y llega al puerto 3000 del contenedor.
- **Red interna:** dentro de Compose, cada servicio se alcanza por su **nombre**. La API se conecta a `db:5432`, no a `localhost`: dentro del contenedor, `localhost` es el propio contenedor.
- **Volúmenes con nombre:** los datos de PostgreSQL viven en `pgdata` y sobreviven a `docker compose down`. Sin volumen, al recrear el contenedor se pierde la base de datos.
- **`depends_on` + `service_healthy`:** la API espera a que la base de datos **responda**, no solo a que su contenedor arranque. Requiere un `healthcheck` en el servicio `db`.
- **Variables:** `${DB_PASSWORD}` se lee del entorno o de un archivo `.env` junto al `compose.yaml`, que **no** se sube al repositorio (sí un `.env.example`).
- La clave `version:` al principio del archivo está **obsoleta**: Compose v2 la ignora y muestra un aviso.

## Comandos del día a día

| Comando | Para qué |
|---|---|
| `docker compose up -d --build` | Construye y levanta todo en segundo plano |
| `docker compose ps` · `logs -f api` | Estado y logs en vivo de un servicio |
| `docker compose exec db psql -U app` | Ejecuta un comando dentro de un servicio |
| `docker compose down` | Para y elimina contenedores y red; **conserva** volúmenes |

:::callout[down -v borra tus datos]{type="warning"}
`docker compose down -v` elimina también los volúmenes con nombre: la base de datos local desaparece. Úsalo solo cuando quieras empezar de cero a propósito.
:::
