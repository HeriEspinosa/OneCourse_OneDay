---
title: Imágenes, contenedores y Dockerfile
slug: imagenes-contenedores-y-dockerfile
objective: Escribir un Dockerfile multietapa que aproveche la caché de capas, no ejecute como root y no incluya secretos.
minutes: 50
---

## Imagen y contenedor

- Una **imagen** es una plantilla de solo lectura: sistema base, dependencias y tu código, en **capas**.
- Un **contenedor** es una imagen en ejecución, aislada, con su propia capa escribible. De una imagen puedes lanzar muchos contenedores idénticos.

Por eso Docker elimina el «en mi máquina funciona»: lo que corre en producción es exactamente la imagen que probaste.

## Un Dockerfile profesional

```dockerfile
# Etapa 1: construir
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# Etapa 2: ejecutar
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

Cuatro decisiones que marcan la diferencia:

1. **Orden de capas.** Docker reutiliza una capa si no cambió nada de lo anterior. Copiar primero los manifiestos y luego el código hace que `pnpm install` solo se repita cuando cambian las dependencias.
2. **Multietapa.** Compiladores y dependencias de desarrollo se quedan en la etapa `build`; la imagen final es más pequeña y tiene menos superficie de ataque.
3. **Sin root.** `USER node` hace que un fallo en tu aplicación no dé control de root dentro del contenedor.
4. **Versiones fijas.** `node:24-alpine` y no `node:latest`: el build de mañana debe ser igual al de hoy. En entornos exigentes se fija incluso el *digest* (`@sha256:…`).

## Lo que nunca va en la imagen

Añade un `.dockerignore` con `node_modules`, `.git` y `.env`. Una imagen se puede descargar y desarmar capa a capa: un `COPY .env` o un `ENV API_KEY=...` expone el secreto a cualquiera que tenga la imagen. Los secretos se inyectan **al ejecutar** (variables del orquestador, gestores de secretos) o, si hacen falta en el build, con `RUN --mount=type=secret`.

:::callout[Una capa no se puede borrar después]{type="warning"}
Si una capa copia un secreto y la siguiente lo elimina con `rm`, el secreto sigue dentro de la capa anterior. La única corrección es reconstruir la imagen sin él y **rotar** la credencial.
:::
