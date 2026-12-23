---
title: Configuración fail-fast, probes y cierre limpio
slug: configuracion-y-cierre-limpio
objective: Validar la configuración al arranque, diferenciar probes de salud e implementar un cierre limpio ante SIGTERM.
minutes: 50
---

## Situación real

Valeria lidera el backend de una plataforma de citas médicas que despliega varias veces al día en Kubernetes. Tres síntomas se repiten desde hace semanas. En cada despliegue *rolling*, el panel registra entre 40 y 80 errores `502 Bad Gateway`. Un viernes, la base de datos sufre un corte de 20 segundos durante un mantenimiento y, en lugar de degradarse, toda la API cae durante 6 minutos porque Kubernetes reinicia los pods una y otra vez. Y la semana pasada una réplica arrancó con `DATABASE_URL` mal escrita, pasó los probes y falló solo cuando el primer paciente intentó reservar.

Las tres causas tienen la misma raíz: el servicio no sabe arrancar, no sabe informar de su estado y no sabe apagarse. Esta lección convierte el ciclo de vida del proceso en algo explícito: validar antes de escuchar, responder la pregunta correcta en cada probe y drenar el tráfico antes de salir.

## El concepto

**Configuración fail-fast.** Un proceso nunca debe abrir el puerto HTTP con variables de entorno ausentes o mal formadas. Toda la configuración se valida en un único módulo de arranque: se convierten tipos (`PORT`, `SHUTDOWN_TIMEOUT_MS`), se exigen URLs y secretos, se aplican valores por defecto documentados y, si algo falla, el proceso termina con código `1` informando solo de los **nombres** de las variables inválidas, nunca de sus valores. El resto del código recibe un objeto de configuración tipado y no vuelve a leer `process.env`.

**Probes con preguntas distintas.** Los orquestadores consultan endpoints con propósitos opuestos y confundirlos convierte una degradación en una caída:

| Probe | Pregunta | Qué comprueba | Efecto de un fallo |
|---|---|---|---|
| **Startup** | ¿Terminó de arrancar? | Configuración cargada y servidor escuchando | Kubernetes espera antes de activar los demás probes |
| **Liveness** (`/healthz`) | ¿El proceso sigue vivo? | Solo salud interna: el event loop responde | El orquestador **reinicia el contenedor** |
| **Readiness** (`/readyz`) | ¿Puede recibir tráfico ahora? | Dependencias críticas y estado distinto de `draining` | El balanceador **deja de enviarle tráfico nuevo** |

**Cierre limpio ante SIGTERM.** En un despliegue o un escalado hacia abajo, el orquestador envía `SIGTERM` y concede una ventana de gracia (30 s por defecto con `terminationGracePeriodSeconds`) antes de `SIGKILL`. El cierre es una máquina de estados idempotente:

1. **`ready`**: el servidor atiende tráfico.
2. **`SIGTERM` o `SIGINT`**: si no hay peticiones en vuelo, se cierran recursos y el proceso pasa a `stopped` con código `0`. Si hay trabajo activo, transiciona **una sola vez** a `draining`; un segundo `SIGTERM` no reinicia el temporizador.
3. **`draining`**: `/readyz` responde `503`, `server.close()` deja de aceptar conexiones nuevas, las peticiones nuevas reciben `503` con `Connection: close` y las activas terminan.
4. **Fin del drenaje**: con `inFlight` en `0`, se cierran pools, colas y exportadores de telemetría y el proceso sale con `0`.
5. **Temporizador de seguridad**: si `SHUTDOWN_TIMEOUT_MS` se agota con peticiones colgadas, se registra el incidente y se fuerza la salida con código `1`, siempre antes de que llegue `SIGKILL`.

## Ejemplo trabajado

Valeria empieza por el arranque. Sustituye las lecturas dispersas de `process.env` por un esquema único:

```ts
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1024).max(65535),
  DATABASE_URL: z.url().refine((u) => u.startsWith('postgres')),
  SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120_000).default(20_000),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const names = parsed.error.issues.map((i) => i.path.join('.'));
  logger.fatal({ invalidVars: names }, 'invalid configuration');
  process.exit(1);
}
export const config = parsed.data;
```

La réplica con `DATABASE_URL` mal escrita ahora muere en el arranque, el despliegue se detiene y nadie recibe un error en producción.

Después separa los probes. El liveness ya no ejecuta `SELECT 1`: solo responde `200` si el event loop atiende. El readiness comprueba el estado del proceso y un indicador del pool de base de datos que se actualiza en segundo plano. Durante el siguiente corte de 20 segundos, los pods dejan de recibir tráfico nuevo, pero ninguno se reinicia; al volver la base de datos, el servicio se recupera solo en 3 segundos.

Por último, ajusta los tiempos del apagado. El balanceador tiene un *idle timeout* de 60 s, así que fija `server.keepAliveTimeout` en 65 s para que nunca sea el servidor quien cierre primero una conexión reutilizable. Añade un hook `preStop` de 5 s para que el balanceador retire el pod antes de que empiece el drenaje y deja `SHUTDOWN_TIMEOUT_MS` en 20 s, de modo que 5 + 20 = 25 s queda por debajo de los 30 s de gracia. En los diez despliegues siguientes, los errores `502` pasan de una media de 60 a cero.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Leer `process.env` dentro de los controladores | El fallo aparece minutos después, ante un usuario real | Módulo de configuración validado al arranque |
| Imprimir `process.env` completo en un log de error | Filtra secretos a la plataforma de logs | Informar solo los nombres de las variables inválidas |
| Consultar la base de datos en el liveness probe | Un corte de la base de datos reinicia todos los pods (*crash loop*) | Dependencias solo en readiness |
| Llamar a `process.exit(0)` al recibir `SIGTERM` | Corta peticiones en vuelo y produce `502` | Drenar con `server.close()` y salir al llegar a cero |
| `SHUTDOWN_TIMEOUT_MS` mayor que la ventana de gracia | `SIGKILL` llega antes de cerrar pools y telemetría | Timeout + `preStop` por debajo de `terminationGracePeriodSeconds` |
| `keepAliveTimeout` menor que el del balanceador | El servidor cierra conexiones que el balanceador reutiliza | `keepAliveTimeout` unos segundos por encima |

## Criterio profesional

Piensa en el ciclo de vida como parte de la funcionalidad, no como infraestructura. Un servicio que no sabe apagarse rompe la promesa de despliegues sin interrupción, y uno que arranca con configuración inválida traslada el error al peor momento posible. El criterio es simple: fallar pronto y en voz alta al arrancar, y fallar despacio y con orden al apagarse.

Cada probe responde a una única pregunta. Si una dependencia externa puede caer sin que tu proceso esté roto, esa dependencia nunca va en el liveness. Revisa los tiempos como un presupuesto: `preStop` más drenaje más cierre de recursos debe caber con margen en la ventana de gracia, y el keep-alive del servidor debe superar al del balanceador.

Por último, prueba el apagado de forma automática. Un test que envía `SIGTERM` con peticiones en vuelo y comprueba que terminan con éxito detecta regresiones que de otro modo solo verías en el siguiente despliegue con tráfico real.

## Checklist

- [ ] La configuración se valida en un único módulo antes de abrir el puerto.
- [ ] Los errores de configuración muestran nombres de variables, nunca valores.
- [ ] El liveness no depende de servicios externos; el readiness sí refleja el drenaje.
- [ ] `SIGTERM` inicia un drenaje idempotente con temporizador de seguridad.
- [ ] Los tiempos de apagado caben en la ventana de gracia del orquestador.

:::callout[Idea clave]{type="key"}
Un servicio profesional falla pronto al arrancar y se apaga despacio: valida la configuración antes de escuchar, responde a cada probe solo su pregunta y drena las peticiones en vuelo antes de salir.
:::
