---
title: Circuit Breakers y Rate Limiting
slug: circuit-breakers-y-rate-limiting
objective: Implementar un Circuit Breaker y un limitador de tasa por cubeta de tokens para frenar fallos en cascada y picos abusivos.
minutes: 50
---

## Fallos en cascada: por qué los timeouts no bastan

Cuando una dependencia externa empieza a fallar o tarda 8 segundos por respuesta, cada petición entrante retiene un *socket*, memoria y conexiones de tu *pool* hasta agotar el timeout. Si el tráfico continúa llegando, tu servicio se satura y provoca la caída de los servicios que dependen de él: un **fallo en cascada**.

Para aislar el daño se combinan dos barreras complementarias: **Rate Limiting** en el borde de entrada (protege tu servicio frente a picos o clientes abusivos) y **Circuit Breaker** en las llamadas salientes (protege tu servicio y a la dependencia degradada fallando rápido).

## Máquina de estados del Circuit Breaker

Un **Circuit Breaker** envuelve las llamadas hacia una dependencia remota y transita entre tres estados:

| Estado | Comportamiento | Condición de transición |
|---|---|---|
| `closed` | Tráfico normal; cuenta fallos consecutivos (o tasa en ventana) | Si los fallos alcanzan `failureThreshold` → pasa a `open` y registra `openedAt` |
| `open` | Falla rápido sin llamar a la dependencia (`circuit_open`) | Al transcurrir `resetTimeoutSec` desde `openedAt` → el siguiente intento pasa a `half_open` |
| `half_open` | Deja pasar sondas limitadas para comprobar si la dependencia se recuperó | `successThreshold` éxitos seguidos → `closed`; cualquier fallo → vuelve a `open` reiniciando `openedAt` |

Al fallar rápido en `open`, liberas tus recursos de inmediato y das margen a la dependencia para recuperarse en lugar de inundarla con reintentos sincronizados.

## Algoritmos de Rate Limiting

Cuando un cliente supera su cuota, la API responde `HTTP 429 Too Many Requests` junto a la cabecera `Retry-After`. Elegir el algoritmo correcto determina cómo absorbes ráfagas y cuánta memoria consumes:

| Algoritmo | Memoria | Comportamiento en ráfagas | Caso ideal |
|---|---|---|---|
| **Ventana fija** (*fixed window*) | O(1) | Permite hasta 2× el límite en el borde entre dos ventanas | Contadores aproximados donde el pico de borde no importa |
| **Ventana deslizante** (*sliding window counter*) | O(1) | Pondera ventana previa y actual; elimina el pico de 2× | Cuotas estrictas por minuto/hora con bajo consumo de RAM |
| **Cubeta de tokens** (*token bucket*) | O(1) | Permite ráfagas hasta `capacity` y recarga a `refillPerSec` | APIs interactivas con tráfico legítimo en ráfagas cortas |
| **Cubeta con fuga** (*leaky bucket*) | O(1) | Alisa la salida a tasa constante | Protección de escrituras hacia sistemas lentos sin tolerancia a picos |

```js
// Recarga exacta por tiempo transcurrido en cubeta de tokens
tokens = Math.min(capacity, tokens + elapsedSec * refillPerSec);
if (tokens < 1) return { allowed: false, reason: 'rate_limited' };
tokens -= 1;
```

## Ejecución distribuida y antipatrones

En producción con múltiples réplicas de Node.js, un contador local en memoria multiplica el límite efectivo por el número de réplicas. El estado del *rate limiter* debe vivir en Redis/Valkey ejecutado dentro de un **script Lua atómico** (o Redis Functions) para evitar condiciones de carrera entre leer el saldo y descontar el token.

Antipatrones habituales:

- ✗ **Comprobar el *circuit breaker* antes que el *rate limiter*** → ✓ Aplica *rate limiting* primero para que tráfico abusivo no consuma sondas en `half_open`.
- ✗ **Usar `GET` seguido de `SET` sin atomicidad en Redis/Valkey** → ✓ Agrupa recarga y descuento en un único script Lua.

:::callout[Cuota local vs cuota global]{type="info"}
Mientras el *rate limiter* suele ser compartido por cliente/tenant en Redis o Valkey, muchos equipos mantienen el *circuit breaker* por instancia de servicio (o por zona de disponibilidad) para evitar un punto único de fallo que abra todos los circuitos a la vez por un problema de red local.
:::
