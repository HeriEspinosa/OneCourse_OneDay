---
title: 'Diseño extremo a extremo: venta de entradas (flash sale)'
slug: diseno-de-sistema-extremo-a-extremo
objective: Diseñar una arquitectura de venta de entradas con cola virtual, reservas con TTL, control de sobreventa y degradación elegante.
minutes: 50
---

## Anatomía de un pico extremo (flash sale)

Cuando salen a la venta `50 000` entradas a las 10:00:00 y `1 500 000` personas recargan en los primeros 30 segundos, el sistema enfrenta dos fuerzas opuestas: **tráfico masivo en lectura** (>200 000 QPS) y **contención extrema en escritura** sobre un inventario diminuto y compartido. Una arquitectura CRUD convencional colapsa en segundos: el *connection pool* de PostgreSQL se agota, los bloqueos de fila se encadenan, los *timeouts* disparan reintentos y las condiciones de carrera acaban sobrevendiendo asientos.

## Cuatro capas coordinadas para absorber el pico

Diseñar el flujo extremo a extremo exige separar la absorción del tráfico de la confirmación transaccional:

| Capa | Componente | Responsabilidad clave |
|---|---|---|
| **1. Borde estático** | CDN + Origin Shield | Servir ficha del evento, mapa 2D SVG y precios con `s-maxage` y `stale-while-revalidate` |
| **2. Cola virtual** | Edge Worker + Valkey/Redis | Retener al 99 % en sala de espera y emitir tokens firmados a tasa controlada (p. ej. 2 000 usuarios/min) |
| **3. Reserva e integridad** | API de checkout + PostgreSQL | Bloquear asientos con TTL breve (7–10 min) mediante actualización atómica e idempotencia en pagos |
| **4. Degradación elegante** | Feature flags + Circuit breakers | Apagar vistas 3D, recomendaciones y analítica en vivo para preservar el SLO del pago |

## Reservas con TTL y cero sobreventa en PostgreSQL

El error más grave es confiar la exclusividad de un asiento únicamente a una clave en caché (`SET NX EX 480`) y persistir en base de datos después del pago: un *failover* o expulsión en caché provoca ventas duplicadas. **PostgreSQL debe seguir siendo la fuente de verdad** mediante una actualización condicional atómica (o `SELECT ... FOR UPDATE SKIP LOCKED` en entradas sin asiento numerado) y una restricción `UNIQUE` sobre `(event_id, seat_id)` confirmado:

```sql
UPDATE seats
SET status = 'HELD',
    hold_token = $1,
    held_until = now() + interval '8 minutes'
WHERE event_id = $2
  AND seat_id = $3
  AND (status = 'AVAILABLE' OR (status = 'HELD' AND held_until < now()))
RETURNING seat_id, held_until;
```

Esta consulta ejecuta la comprobación y el bloqueo en un único paso atómico sin mantener una transacción abierta mientras el usuario escribe su tarjeta. Cuando llega el *webhook* de la pasarela de pagos, valida una `idempotency_key`, verifica que el `hold_token` siga vigente y emite la entrada vía **Transactional Outbox**. Si el cobro llega tras expirar el TTL y el asiento ya se reasignó, dispara un reembolso automático sin sobrescribir al nuevo comprador.

## Degradación elegante bajo presión real

Durante el lanzamiento, cualquier dependencia secundaria lenta (recomendaciones, vista 3D del estadio, reseñas) amenaza los hilos del checkout. Activa **circuit breakers**, *timeouts* agresivos y **load shedding** temprano devolviendo `429` o `503` con `Retry-After` en formato `application/problem+json` (RFC 9457) antes de saturar la base de datos.

:::callout[Nunca mantengas transacciones SQL abiertas durante el pago]{type="warning"}
Abrir una transacción `BEGIN ... FOR UPDATE` mientras la persona busca su tarjeta durante 8 minutos agota las conexiones de PostgreSQL al instante. Usa reservas cortas por estado (`HELD` + `held_until`) que liberen la conexión en milisegundos.
:::

- `✗` Dejar entrar a 1,5 millones de compradores al checkout a la vez y validar disponibilidad en memoria o en caché sin restricción en PostgreSQL.
- `✓` Dosificar la entrada con cola virtual, aplicar reservas atómicas con TTL en PostgreSQL, garantizar webhooks idempotentes y degradar funciones secundarias.
