---
title: Imágenes, contenedores y Dockerfile
slug: imagenes-contenedores-y-dockerfile
objective: Escribir un Dockerfile multietapa que aproveche la caché de capas, no ejecute como root y no incluya secretos.
minutes: 50
---

## Situación real

La API de una fintech se despliega copiando el código a tres servidores y ejecutando `npm install` en cada uno. Cada servidor acaba con versiones distintas de las dependencias, el build tarda doce minutos y en la última auditoría apareció una imagen de prueba de 1,4 GB que se ejecutaba como root y contenía el archivo `.env` con la clave de la pasarela de pagos. Te piden empaquetar la API en una imagen pequeña, reproducible y segura.

## El concepto

**Imagen y contenedor.** Una **imagen** es una plantilla de solo lectura con el sistema base, las dependencias y tu código, organizada en **capas**. Un **contenedor** es una imagen en ejecución, aislada, con su propia capa escribible. De una imagen puedes lanzar muchos contenedores idénticos. Por eso Docker elimina el «en mi máquina funciona»: lo que corre en producción es exactamente la imagen que probaste.

**Un Dockerfile profesional:**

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

Cinco decisiones marcan la diferencia:

1. **Orden de capas.** Docker reutiliza una capa si no cambió nada de lo anterior. Copiar primero los manifiestos y después el código hace que la instalación solo se repita cuando cambian las dependencias. El montaje de caché conserva el almacén de paquetes entre builds sin meterlo en la imagen.
2. **Multietapa.** Compiladores y dependencias de desarrollo se quedan en la etapa `build`. La imagen final es más pequeña y tiene menos superficie de ataque. Para binarios estáticos, como los de Go, la etapa final puede ser `distroless` o incluso `scratch`.
3. **Sin root.** `USER node` hace que un fallo en tu aplicación no dé control de root dentro del contenedor. Al ejecutarla, `--cap-drop ALL` y no usar `--privileged` reducen todavía más los privilegios.
4. **Versiones fijas.** `node:24-alpine` y no `node:latest`, para que el build de mañana sea igual al de hoy. En entornos exigentes se fija el **digest** (`@sha256:…`) y se actualiza a propósito con Dependabot o Renovate.
5. **Forma exec.** `CMD ["node", "dist/server.js"]` hace que Node reciba directamente la señal SIGTERM y pueda cerrar de forma ordenada. En forma shell, la señal se queda en la shell.

**Lo que nunca va en la imagen.** Un `.dockerignore` excluye `node_modules`, `.git` y `.env`, lo que además reduce el contexto que se envía al build. Una imagen se puede descargar y desarmar capa a capa: un `COPY .env` o un `ENV API_KEY=...` expone el secreto a cualquiera que tenga la imagen. Los secretos se inyectan **al ejecutar** o, si hacen falta en el build, con `RUN --mount=type=secret`, que no deja rastro en ninguna capa.

**Revisión automática.** `docker build --check` evalúa el Dockerfile con las comprobaciones de BuildKit y avisa de malas prácticas sin construir la imagen. Es un paso de CI barato y muy útil.

## Ejemplo trabajado

**Paso 1. Diagnóstico.** `docker history` muestra que la imagen de prueba copia todo el repositorio, incluido `.env`, en una capa de 600 MB, y que no tiene `USER`.

**Paso 2. Reorganizar.** Se separan las etapas de build y ejecución, y los manifiestos se copian antes que el código.

**Paso 3. Limpiar el contexto.** Se añade `.dockerignore`. El contexto del build baja de 900 MB a 3 MB.

**Paso 4. Secretos.** La clave de pagos se elimina de la imagen y se **rota**, porque ya estuvo expuesta. El token del registro privado de paquetes se pasa con `--mount=type=secret`.

**Paso 5. Resultado.** La imagen pasa de 1,4 GB a 180 MB, el build con caché tarda 40 segundos y los tres servidores ejecutan exactamente la misma imagen, identificada por su digest.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `COPY . .` antes de instalar dependencias | Cada cambio reinstala todo | Copiar primero los manifiestos |
| Imagen final con compiladores | Imágenes de más de 1 GB | Build multietapa |
| Sin `USER` | El proceso corre como root | `USER` con un usuario sin privilegios |
| `FROM imagen:latest` | Builds distintos sin cambios en el código | Versión fija o digest |
| Secretos en `COPY`, `ENV` o `ARG` | Visibles en `docker history` | Montajes de secretos y variables al ejecutar |
| `CMD` en forma shell | La app no recibe SIGTERM | Forma exec con corchetes |

## Criterio profesional

- **La imagen es el artefacto.** Se construye una vez y se despliega la misma en todos los entornos.
- **Pequeña es segura.** Cada paquete que no está es una vulnerabilidad que no tienes que parchear.
- **Un secreto expuesto se rota.** Reconstruir la imagen sin él no basta: alguien pudo haberla descargado.
- **Automatiza la revisión.** Las comprobaciones de build y el escaneo de la imagen van en el pipeline, no en la memoria del equipo.

## Checklist

- [ ] Las capas que cambian poco van primero.
- [ ] El build es multietapa y la imagen final solo tiene lo necesario.
- [ ] El proceso no corre como root.
- [ ] La imagen base tiene versión fija o digest.
- [ ] Existe un `.dockerignore` y no hay secretos en ninguna capa.
- [ ] `CMD` usa la forma exec.

:::callout[Idea clave]{type="key"}
Un buen Dockerfile produce una imagen pequeña, reproducible y sin privilegios: capas ordenadas para la caché, build multietapa, usuario sin root, versiones fijas y ningún secreto dentro. Si un secreto llegó a una capa, se rota.
:::
