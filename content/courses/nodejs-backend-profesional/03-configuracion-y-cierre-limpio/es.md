---
title: Configuración fail-fast, probes y cierre limpio
slug: configuracion-y-cierre-limpio
objective: Validar la configuración al arranque, diferenciar probes de salud e implementar un cierre limpio ante SIGTERM.
minutes: 45
---

## Configuración fail-fast al arrancar el proceso

Un backend en producción jamás debe iniciar con variables de entorno ausentes o mal formadas para fallar minutos después ante una petición real. El patrón **fail-fast** valida `process.env` en el arranque antes de abrir el puerto HTTP: convierte tipos (`PORT`, `SHUTDOWN_TIMEOUT_MS`), exige URLs y secretos obligatorios, y aborta con código de salida `1` si algo falta.

- `✗` Leer `process.env.DATABASE_URL` dentro de un controlador bajo demanda o imprimir `process.env` completo en un log de error.
- `✓` Parsear toda la configuración en un módulo de arranque único (por ejemplo con Zod 4) y reportar únicamente los **nombres** de las variables inválidas, nunca sus valores.

```ts
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1024).max(65535),
  DATABASE_URL: z.url().refine((u) => u.startsWith('postgres')),
  SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120_000).default(30_000),
});
```

## Separar probes de liveness y readiness

Los orquestadores como Kubernetes consultan dos endpoints con propósitos opuestos. Confundirlos convierte una degradación temporal en una caída total.

| Probe | Pregunta que responde | Qué debe comprobar | Efecto de devolver `503` |
|---|---|---|---|
| **Liveness** (`/healthz`) | ¿El proceso sigue vivo y responde su event loop? | Solo salud interna del proceso | El orquestador **reinicia el contenedor** |
| **Readiness** (`/readyz`) | ¿Esta réplica puede recibir tráfico ahora? | Dependencias listas y estado `!== draining` | El balanceador **deja de enrutar tráfico nuevo** |

- `✗` Ejecutar `SELECT 1` contra PostgreSQL dentro del **liveness** probe: si la base de datos sufre un corte de 15 segundos, Kubernetes entra en *crash loop* reiniciando todos tus pods a la vez.
- `✓` Mantener **liveness** en `200` incluso durante el drenaje (`draining`) y cambiar **readiness** a `503` en cuanto comienza el apagado.

## Máquina de estados de graceful shutdown ante SIGTERM

Durante un despliegue *rolling* o escalado hacia abajo, el orquestador envía `SIGTERM` y concede una ventana de gracia (habitualmente 30 segundos) antes de matar el proceso con `SIGKILL`. Un cierre ordenado sigue una máquina de estados estricta e idempotente:

1. **`starting` → `ready`**: valida configuración, conecta pools y comienza a escuchar tráfico.
2. **Llegada de `SIGTERM` o `SIGINT`**: si no hay peticiones en vuelo (`inFlight === 0`), cierra recursos y pasa a `stopped` (`exitCode = 0`). Si hay trabajo en curso, transiciona una sola vez a **`draining`** (un segundo `SIGTERM` se ignora para no reiniciar el temporizador).
3. **Durante `draining`**: `/readyz` responde `503`, `server.close()` deja de aceptar nuevas conexiones y cualquier solicitud nueva recibe `503` con `Connection: close`, mientras las peticiones activas concluyen.
4. **Fin del drenaje**: al llegar `inFlight` a `0`, se cierran pools de base de datos, colas y exportadores de telemetría → **`stopped`** (`exitCode = 0`).
5. **Temporizador de seguridad**: si se agota `SHUTDOWN_TIMEOUT_MS` con solicitudes colgadas, se registra el incidente y se fuerza salida **`forced`** (`exitCode = 1`).

:::callout[Propagación del balanceador y keep-alive]{type="info"}
En Kubernetes, el apagado del pod y la actualización de endpoints en el balanceador ocurren en paralelo: durante unos segundos aún pueden llegar peticiones por conexiones `keep-alive` existentes. Mantener `/readyz` en `503`, rechazar tráfico nuevo con `Connection: close` y fijar `server.keepAliveTimeout` por encima del *idle timeout* del balanceador evita errores `502 Bad Gateway` en despliegues.
:::
