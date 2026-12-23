---
title: Docker Compose para el entorno completo
slug: docker-compose-entorno-completo
objective: Configurar un compose.yaml con aplicación y base de datos, volúmenes persistentes y arranque ordenado mediante healthchecks.
minutes: 50
---

## Situación real

Cada persona nueva del equipo tarda dos días en tener el entorno funcionando: instalar PostgreSQL y Redis en la versión correcta, crear usuarios, ajustar variables y descubrir por qué la API arranca antes que la base de datos y falla. Además, alguien borró sin querer su base de datos local con un comando mal recordado. Te piden que cualquier persona pueda clonar el repositorio y tener el entorno completo funcionando en minutos, sin pasos manuales.

## El concepto

**Un archivo, todo el entorno.** Una aplicación real necesita varios servicios: la API, PostgreSQL, Redis… **Docker Compose** los describe en un solo archivo, `compose.yaml`, y los levanta con un comando.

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

**Lo que hay que leer bien:**

- **`ports: "8080:3000"`** es `anfitrión:contenedor`: abres `localhost:8080` y llegas al puerto 3000 del contenedor. La base de datos no publica puertos en un servidor: la API la alcanza por la red interna.
- **Red interna:** cada servicio se alcanza por su **nombre**. La API se conecta a `db:5432`, no a `localhost`, porque dentro del contenedor `localhost` es el propio contenedor.
- **Volúmenes con nombre:** los datos de PostgreSQL viven en `pgdata` y sobreviven a `docker compose down`. Para el código en desarrollo se usa un *bind mount* o `watch`, que reflejan tus archivos al instante.
- **`depends_on` con `service_healthy`:** la API espera a que la base de datos **responda**, no solo a que su contenedor arranque. Requiere un `healthcheck` en `db`.
- **Variables:** `${DB_PASSWORD}` se lee del entorno o de un `.env` junto al `compose.yaml`, que **no** se sube al repositorio; sí se sube un `.env.example`. Para secretos en archivo existe la sección `secrets`, que los monta en `/run/secrets/`.
- **`docker compose watch`:** con la sección `develop.watch`, sincroniza el código sin reconstruir y reconstruye solo cuando cambian las dependencias.
- **Perfiles y overrides:** `profiles` marca servicios opcionales, como un servidor de correo de pruebas, y `compose.override.yaml` añade ajustes locales sin tocar el archivo base.
- La clave `version:` al principio del archivo está **obsoleta**: Compose v2 la ignora.

**Comandos del día a día:**

| Comando | Para qué |
|---|---|
| `docker compose up -d --build` | Construye y levanta todo en segundo plano |
| `docker compose ps` · `logs -f api` | Estado y registros en vivo de un servicio |
| `docker compose exec db psql -U app` | Ejecuta un comando dentro de un servicio |
| `docker compose config` | Muestra la configuración con las variables resueltas |
| `docker compose down` | Para y elimina contenedores y red; **conserva** los volúmenes |

**Reinicios y recursos.** En un solo servidor, `restart: unless-stopped` vuelve a levantar un servicio tras un fallo o un reinicio de la máquina, y los límites de recursos evitan que un contenedor deje sin memoria a los demás. Estos ajustes ayudan en despliegues pequeños, pero no sustituyen a un orquestador real cuando hacen falta varias máquinas.

## Ejemplo trabajado

**Paso 1. Servicios.** Se describen `api`, `db` y `redis`, con imágenes de versión fija.

**Paso 2. Arranque ordenado.** `db` y `redis` tienen healthchecks y la API depende de ambos con `service_healthy`. Los errores de conexión al arrancar desaparecen.

**Paso 3. Datos persistentes.** PostgreSQL usa el volumen `pgdata`. El equipo documenta que `down -v` borra los datos y que solo se usa a propósito.

**Paso 4. Variables.** Se versiona `.env.example` con nombres y valores de ejemplo. El `.env` real queda en `.gitignore`.

**Paso 5. Desarrollo ágil.** Con `docker compose watch`, cada cambio de código aparece en segundos. Una persona nueva pasa de dos días a quince minutos para tener el entorno.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Conectar a `localhost` desde otro contenedor | Conexión rechazada | Usar el nombre del servicio |
| `depends_on` sin condición | La API falla al arrancar | `service_healthy` y healthcheck |
| Base de datos sin volumen | Datos perdidos al recrear | Volumen con nombre |
| Contraseñas en el `compose.yaml` versionado | Secretos en el historial de git | `.env` local o `secrets` |
| Publicar el puerto de la base de datos en un servidor | Aparece en escaneos externos | Solo red interna |
| `down -v` por costumbre | Base de datos local vacía | Usarlo solo a propósito |

## Criterio profesional

- **El entorno es código.** Si no está en el `compose.yaml`, alguien lo hará distinto.
- **Espera a que esté listo, no a que exista.** Los healthchecks evitan esperas arbitrarias.
- **Separa base y diferencias.** Archivo común más overrides y perfiles, en lugar de varios archivos casi iguales.
- **Compose no es un orquestador de producción a escala.** Para varios servidores y alta disponibilidad se usa una plataforma como Kubernetes.

## Checklist

- [ ] Todos los servicios usan imágenes con versión fija.
- [ ] Los servicios se conectan por nombre en la red interna.
- [ ] Los datos persistentes están en volúmenes con nombre.
- [ ] Las dependencias esperan con `service_healthy`.
- [ ] Los secretos no están en el repositorio y existe `.env.example`.
- [ ] El equipo usa `watch` o bind mounts para desarrollar sin reconstruir.

:::callout[Idea clave]{type="key"}
Docker Compose convierte el entorno en código: servicios conectados por nombre, datos en volúmenes con nombre, arranque ordenado con healthchecks y secretos fuera del repositorio. Una persona nueva clona y arranca en minutos.
:::
