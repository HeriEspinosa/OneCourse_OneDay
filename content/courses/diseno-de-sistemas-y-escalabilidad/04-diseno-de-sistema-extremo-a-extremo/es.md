---
title: 'Diseño extremo a extremo: venta de entradas (flash sale)'
slug: diseno-de-sistema-extremo-a-extremo
objective: Diseñar una arquitectura de venta de entradas con cola virtual, reservas con TTL, control de sobreventa y degradación elegante.
minutes: 50
---

## Situación real

Salen a la venta 50 000 entradas a las 10:00:00 y 1 500 000 personas recargan la página en los primeros 30 segundos. El año anterior, una arquitectura CRUD convencional colapsó en segundos: el pool de conexiones de PostgreSQL se agotó, los bloqueos se encadenaron, los timeouts dispararon reintentos y las carreras de concurrencia sobrevendieron asientos. Esta vez te toca diseñar el sistema completo, desde el borde hasta la confirmación del pago.

## El concepto

**Dos fuerzas opuestas.** Un *flash sale* combina **tráfico masivo de lectura**, más de 200 000 peticiones por segundo, con **contención extrema de escritura** sobre un inventario pequeño y compartido. La clave es separar la absorción del tráfico de la confirmación transaccional.

**Cuatro capas coordinadas:**

| Capa | Componente | Responsabilidad |
|---|---|---|
| 1. Borde estático | CDN y Origin Shield | Servir la ficha, el mapa y los precios con `s-maxage` y `stale-while-revalidate` |
| 2. Cola virtual | Función en el borde y Valkey/Redis | Retener a la mayoría en una sala de espera y emitir tokens firmados a un ritmo controlado |
| 3. Reserva e integridad | API de checkout y PostgreSQL | Reservar asientos con TTL breve mediante una actualización atómica e idempotencia en los pagos |
| 4. Degradación elegante | Feature flags y circuit breakers | Apagar vistas 3D, recomendaciones y analítica para proteger el pago |

**La cola virtual también filtra bots.** El token de admisión se vincula a una cuenta verificada, la entrada pasa un desafío anti-bots, se limita el número de entradas por cuenta y la posición inicial se sortea entre quienes llegan antes de la apertura.

**Reservas con TTL y cero sobreventa.** El error más grave es confiar la exclusividad de un asiento solo a una clave en caché (`SET NX EX 480`) y escribir en la base de datos después del pago: un failover de la caché provoca ventas duplicadas. **PostgreSQL sigue siendo la fuente de verdad**, con una actualización condicional atómica y una restricción `UNIQUE` sobre el asiento confirmado:

```sql
UPDATE seats
SET status = 'HELD', hold_token = $1, held_until = now() + interval '8 minutes'
WHERE event_id = $2 AND seat_id = $3
  AND (status = 'AVAILABLE' OR (status = 'HELD' AND held_until < now()))
RETURNING seat_id, held_until;
```

La comprobación y el bloqueo ocurren en un único paso, sin mantener una transacción abierta mientras la persona escribe su tarjeta. Para entradas sin asiento numerado, `SELECT ... FOR UPDATE SKIP LOCKED` reparte las filas libres sin esperas.

**Pagos idempotentes.** Cuando llega el webhook de la pasarela, se valida una `idempotency_key`, se comprueba que el `hold_token` sigue vigente y la entrada se emite con el patrón **Transactional Outbox**. Si el cobro llega tras expirar la reserva y el asiento ya es de otra persona, se reembolsa automáticamente.

**Degradación elegante.** Cualquier dependencia secundaria lenta amenaza los hilos del checkout. Se activan **circuit breakers**, timeouts estrictos y **load shedding** temprano, devolviendo `429` o `503` con `Retry-After` antes de saturar la base de datos.

## Ejemplo trabajado

**Paso 1. Borde.** La ficha, el mapa 2D y los precios se sirven desde la CDN; el origen solo ve el checkout.

**Paso 2. Cola.** La sala de espera emite 2 000 tokens por minuto, el ritmo que PostgreSQL sostiene con holgura según la prueba de carga.

**Paso 3. Reserva.** Cada asiento se reserva con el `UPDATE ... RETURNING` atómico durante 8 minutos; la conexión se libera en milisegundos.

**Paso 4. Pago.** Los webhooks duplicados se ignoran por su clave de idempotencia y los cobros tardíos generan reembolsos automáticos.

**Paso 5. Ensayo y lanzamiento.** Una prueba a 1,5 veces el pico y un ensayo de caos preparan el runbook. El día de la venta, cuando el servicio de vista 3D se degrada, un feature flag lo apaga y el checkout sigue vendiendo 1 900 entradas por minuto.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Dejar entrar a todos al checkout | Pool de conexiones agotado | Cola virtual con tokens |
| Exclusividad solo en caché | Asientos duplicados tras un failover | Actualización atómica y `UNIQUE` en PostgreSQL |
| Transacciones abiertas durante el pago | Conexiones retenidas minutos | Reservas por estado con TTL |
| Webhooks sin idempotencia | Entradas duplicadas | `idempotency_key` y Outbox |
| Reintentos hacia dependencias lentas | Hilos bloqueados en cascada | Circuit breakers y degradación |
| Sin control de bots | Reventa masiva | Tokens ligados a cuentas y desafíos |

## Criterio profesional

- **Rechazar a tiempo es parte del diseño.** Una cola ordenada es mejor experiencia que una web caída.
- **Las invariantes viven en la base de datos.** La caché acelera; no garantiza.
- **Diseña cada paso para repetirse.** Reintentos y webhooks duplicados son la norma, no la excepción.
- **Ensaya antes del día D.** Lo que no se prueba a escala falla a escala.

## Checklist

- [ ] El contenido de lectura se sirve desde la CDN con Origin Shield.
- [ ] Una cola virtual dosifica la entrada y filtra bots.
- [ ] Las reservas son atómicas, con TTL y restricción única en PostgreSQL.
- [ ] Los pagos son idempotentes y las entradas se emiten con Outbox.
- [ ] Hay circuit breakers, timeouts y feature flags de degradación.
- [ ] Se hizo una prueba de carga y un ensayo de caos con runbook.

:::callout[Idea clave]{type="key"}
Un flash sale se gana separando capas: el borde absorbe la lectura, la cola virtual dosifica la entrada, PostgreSQL garantiza la unicidad con reservas atómicas e idempotencia, y la degradación elegante protege el pago cuando algo secundario falla.
:::
