---
title: 'Resiliencia: timeouts, reintentos y limitación de carga'
slug: resiliencia-y-limitacion-de-carga
objective: Implementar un limitador de cubo de fichas y combinar timeouts, reintentos con jitter, circuit breakers y load shedding.
minutes: 50
---

## Situación real

Un martes a las 11:00, el servicio de recomendaciones empieza a responder en 8 segundos. La API de pedidos, que lo llama sin timeout, acumula hilos bloqueados; los clientes reintentan tres veces cada petición fallida y la carga se multiplica por cuatro. En 6 minutos cae todo el sistema de pedidos por culpa de una función secundaria. A la vez, un socio lanza ráfagas de miles de peticiones por segundo que degradan al resto. Te piden que un fallo parcial no vuelva a convertirse en una caída total.

## El concepto

**Los fallos en cascada.** En un sistema distribuido, una dependencia lenta es más peligrosa que una caída: retiene hilos y conexiones, y los reintentos multiplican la carga justo cuando el sistema está más débil. La resiliencia combina varias defensas:

**1. Timeouts en todas las llamadas.** Cada llamada de red tiene un tiempo máximo, derivado del presupuesto de latencia de la petición. Los **deadlines** se propagan: si a la petición le quedan 300 ms, la llamada interna no puede esperar 5 segundos.

**2. Reintentos con cabeza.** Solo se reintentan las operaciones **idempotentes** o protegidas con una clave de idempotencia, solo ante errores transitorios, con **espera exponencial y aleatoriedad** (*jitter*) y con un **presupuesto**, por ejemplo un máximo del 10 % de peticiones extra. Reintentar en cada capa de una cadena de cinco servicios multiplica la carga hasta 3⁵ veces.

**3. Circuit breakers.** Si una dependencia falla de forma repetida, el «interruptor» se abre y las llamadas fallan al instante, con una respuesta alternativa, durante un tiempo. Después deja pasar unas pocas peticiones de prueba y se cierra si la dependencia se recupera.

**4. Bulkheads.** Cada dependencia tiene su propio pool de hilos o conexiones, como los compartimentos estancos de un barco: si una se inunda, las demás siguen funcionando.

**5. Limitación de uso (*rate limiting*).** El **cubo de fichas** (*token bucket*) es el algoritmo más habitual. El cubo tiene una capacidad máxima y se rellena a un ritmo constante; cada petición consume una ficha y, si no quedan, se rechaza con `429` y `Retry-After`. Permite **ráfagas** de hasta la capacidad del cubo sin superar la **tasa media**. Se aplica por cliente o por clave de API.

**6. Load shedding.** Cuando el sistema se acerca a su límite, rechazar pronto y barato, con `503` y `Retry-After`, es mejor que aceptar todo y responder tarde a todos. Se priorizan las peticiones críticas, como el pago, frente a las secundarias.

**7. Degradación elegante.** Las funciones secundarias tienen un modo alternativo: recomendaciones genéricas desde caché, un mapa estático en lugar del 3D. Los **feature flags** permiten apagarlas en segundos.

## Ejemplo trabajado

**Paso 1. Timeouts.** La llamada a recomendaciones tiene un timeout de 150 ms dentro de un presupuesto de 400 ms para la página.

**Paso 2. Circuit breaker.** Si el 50 % de las llamadas falla en 10 segundos, el circuito se abre durante 30 segundos y la página muestra recomendaciones genéricas desde caché.

**Paso 3. Reintentos.** Solo el cliente más externo reintenta, una vez, con jitter y un presupuesto del 10 %; las capas internas no reintentan.

**Paso 4. Límites por cliente.** Cada socio tiene un cubo de 300 fichas que se rellena a 100 por segundo: admite ráfagas de 300 peticiones y una media de 100 por segundo. Una simulación exacta, como la de tu práctica, valida la configuración antes de desplegarla.

**Paso 5. Resultado.** En el siguiente incidente de recomendaciones, los pedidos siguen funcionando: la página pierde las recomendaciones personalizadas durante 4 minutos y nadie lo nota en las ventas.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Llamadas sin timeout | Hilos bloqueados durante minutos | Timeouts y deadlines propagados |
| Reintentos en cada capa | Carga multiplicada durante incidentes | Reintentar solo en un punto, con presupuesto |
| Reintentos sin jitter | Oleadas sincronizadas | Espera exponencial aleatoria |
| Pool compartido para todo | Una dependencia lenta bloquea las demás | Bulkheads por dependencia |
| Aceptar todo bajo sobrecarga | Latencias enormes para todos | Load shedding temprano |
| Sin límites por cliente | Un socio degrada al resto | Cubo de fichas por cliente |

## Criterio profesional

- **Diseña para el fallo parcial.** Algo siempre está lento o caído; el sistema debe seguir sirviendo lo esencial.
- **Cada reintento es carga extra.** Úsalos con medida y nunca sin jitter ni presupuesto.
- **Prioriza lo que da valor.** El pago sobrevive; las recomendaciones pueden esperar.
- **Prueba los mecanismos.** Un circuit breaker que nunca se ha abierto en un ensayo puede no funcionar cuando haga falta.

## Checklist

- [ ] Todas las llamadas de red tienen timeout y se propagan los deadlines.
- [ ] Los reintentos son solo para operaciones idempotentes, con jitter y presupuesto.
- [ ] Las dependencias críticas tienen circuit breaker y respuesta alternativa.
- [ ] Cada dependencia tiene su propio pool.
- [ ] Hay límites de uso por cliente con 429 y Retry-After.
- [ ] Existen feature flags para degradar funciones secundarias.

:::callout[Idea clave]{type="key"}
La resiliencia evita que un fallo parcial se convierta en una caída total: timeouts y deadlines para no esperar de más, reintentos medidos con jitter, circuit breakers y bulkheads para aislar, cubos de fichas para limitar y load shedding y degradación para proteger lo esencial.
:::
