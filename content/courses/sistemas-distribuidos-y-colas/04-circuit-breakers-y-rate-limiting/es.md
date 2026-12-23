---
title: Circuit Breakers y Rate Limiting
slug: circuit-breakers-y-rate-limiting
objective: Implementar un Circuit Breaker y un limitador de tasa por cubeta de tokens para frenar fallos en cascada y picos abusivos.
minutes: 50
---

## Situación real

Beatriz es responsable de fiabilidad en una tienda online. El checkout consulta a un proveedor externo el coste del envío. Un viernes, el proveedor empieza a tardar 30 segundos en responder. Cada petición del checkout espera esos 30 segundos, ocupando un hilo y una conexión. En cuatro minutos se agotan todos los hilos del servicio, y el checkout deja de responder también para los pedidos que no necesitan envío. El fallo de un proveedor secundario ha tumbado la función más importante de la tienda.

Para colmo, los clientes reintentan al ver errores y la aplicación móvil reintenta automáticamente tres veces, así que la carga se multiplica justo cuando el sistema está más débil. Esa misma semana, un integrador mal configurado lanza 2 000 peticiones por segundo contra la API pública. Beatriz necesita contener los fallos y los abusos antes de que se propaguen.

## El concepto

**Fallos en cascada.** Un servicio lento es más peligroso que uno caído: las peticiones se acumulan esperando y consumen recursos (hilos, conexiones, memoria) hasta agotarlos. Los reintentos sin control amplifican el problema. Las defensas básicas son:

- **Tiempos límite** en cada llamada, ajustados a lo que el negocio tolera.
- **Presupuesto de reintentos:** pocos, con backoff y solo para errores transitorios.
- **Compartimentos (*bulkheads*):** pools separados por dependencia para que una no agote los recursos de todas.

**Circuit Breaker.** Vigila las llamadas a una dependencia y deja de llamarla cuando falla repetidamente:

| Estado | Comportamiento | Transición |
|---|---|---|
| **Cerrado** | Las llamadas pasan; se cuentan los fallos consecutivos | Al alcanzar el umbral de fallos, pasa a abierto |
| **Abierto** | Las llamadas fallan al instante, sin llegar a la dependencia | Tras el tiempo de espera, pasa a semiabierto |
| **Semiabierto** | Deja pasar llamadas de prueba | Con suficientes éxitos, se cierra; ante un fallo, vuelve a abierto |

Fallar rápido libera recursos y da tiempo a la dependencia para recuperarse. Mientras el circuito está abierto, la aplicación usa una **alternativa**: un valor por defecto, una caché o una función degradada.

**Rate limiting con cubeta de tokens.** Una cubeta tiene una capacidad máxima y se rellena a un ritmo fijo. Cada petición consume un token; si no hay, se rechaza. La capacidad permite ráfagas cortas y el ritmo de recarga fija la media sostenida. Las peticiones rechazadas reciben `429 Too Many Requests` con la cabecera `Retry-After`.

**Limitar antes de proteger.** En el orden de comprobación, el limitador va primero: una petición rechazada por exceso no debe contar como fallo de la dependencia ni alterar el estado del circuito.

## Ejemplo trabajado

Beatriz aplica las defensas por capas. Primero, un tiempo límite de 800 ms a la llamada de envío y un pool de conexiones propio de 20, separado del resto del checkout.

Después, un Circuit Breaker con umbral de 5 fallos consecutivos, 30 segundos de espera en abierto y 2 éxitos para cerrarse desde semiabierto. Mientras está abierto, el checkout muestra una tarifa de envío estándar precalculada y marca el pedido para revisar el coste después. El cliente puede seguir comprando.

Para la API pública, una cubeta por cliente con capacidad de 20 y recarga de 10 tokens por segundo: un integrador puede hacer una ráfaga de 20 peticiones y sostener 10 por segundo. El integrador mal configurado recibe respuestas 429 con `Retry-After` y deja de afectar al resto. Además, la aplicación móvil pasa de tres reintentos inmediatos a uno con espera aleatoria.

El siguiente viernes, el proveedor vuelve a degradarse. A los pocos segundos el circuito se abre, el checkout sigue funcionando con la tarifa estándar y la latencia p99 apenas cambia. A los 30 segundos, una petición de prueba falla y el circuito vuelve a abrirse; diez minutos después, dos pruebas tienen éxito y se cierra solo. Nadie tuvo que intervenir.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Llamadas sin tiempo límite | Hilos y conexiones agotados | *Timeouts* ajustados por dependencia |
| Reintentos inmediatos en cada capa | Tormenta de carga sobre el servicio débil | Presupuesto de reintentos con backoff |
| Un único pool para todas las dependencias | Una dependencia lenta bloquea todas | Compartimentos por dependencia |
| Circuito abierto sin alternativa | Error para el usuario aunque el resto funcione | Valor por defecto, caché o función degradada |
| Contar los rechazos por límite como fallos | El circuito se abre sin que la dependencia falle | Limitar antes de evaluar el circuito |

## Criterio profesional

Decide de antemano qué hace tu sistema cuando cada dependencia falla. Para la mayoría hay una alternativa aceptable, y elegirla con calma es mucho mejor que descubrir en un incidente que todo depende de todo.

Ajusta los umbrales con datos: latencias reales, tasa de errores normal y tiempo de recuperación típico de la dependencia. Un circuito demasiado sensible se abre con ruido; uno demasiado tolerante llega tarde.

Trata los límites de tasa como un contrato con tus clientes: documentados, con respuestas 429 claras y cabeceras que indiquen cuándo reintentar. Protegen tu sistema y también ayudan a los integradores a corregir su comportamiento.

## Checklist

- [ ] Cada llamada externa tiene un tiempo límite.
- [ ] Los reintentos están acotados y usan backoff.
- [ ] Las dependencias críticas tienen su propio pool de recursos.
- [ ] Cada Circuit Breaker tiene una alternativa definida.
- [ ] La API pública aplica cubetas de tokens con 429 y `Retry-After`.

:::callout[Idea clave]{type="key"}
Contén los fallos antes de que se propaguen: tiempos límite, reintentos acotados y compartimentos por dependencia; un Circuit Breaker que falla rápido con una alternativa útil; y una cubeta de tokens que limita a los abusivos antes de que afecten a nadie más.
:::
