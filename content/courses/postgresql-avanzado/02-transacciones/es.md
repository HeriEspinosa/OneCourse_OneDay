---
title: Transacciones, bloqueos y concurrencia en PostgreSQL
slug: transacciones
objective: Resolver condiciones de carrera, deadlocks y bloqueos de conexión con transacciones atómicas en PostgreSQL.
minutes: 55
---

## Situación real

Diriges el backend de una plataforma de venta de entradas. Esta noche salen a la venta 5 000 localidades para un festival y tu prueba de carga con 80 000 usuarios concurrentes revela tres fallos críticos en diez minutos: primero, se vendieron **5 041 entradas** (sobreventa) porque la aplicación hacía `SELECT stock`, comprobaba `stock > 0` en código y luego ejecutaba `UPDATE`; segundo, el pool de 200 conexiones se agotó por completo al llamar a la pasarela de pago (8 segundos) dentro de `BEGIN ... COMMIT`; tercero, las compras multi-zona fallaron con `ERROR: deadlock detected`.

En sistemas concurrentes, la aplicación **no** puede arbitrar carreras en memoria: es PostgreSQL quien garantiza la integridad mediante **sentencias atómicas**, **transacciones cortas**, **orden determinista de bloqueos** y **claves de idempotencia**.

## El concepto

PostgreSQL implementa **MVCC (*Multi-Version Concurrency Control*)**: los lectores nunca bloquean a los escritores y los escritores nunca bloquean a los lectores. Sin embargo, cuando **dos escritores modifican la misma fila al mismo tiempo**, entran en juego el nivel de aislamiento y los bloqueos de fila:

1. **Nivel de aislamiento por defecto (`READ COMMITTED`):** cada sentencia ve los datos confirmados al inicio de esa sentencia. Si lees `stock = 1` en una sentencia y actualizas en otra sin bloquear la fila, dos sesiones concurrentes leen `1` y ambas descuentan —una **actualización perdida (*lost update*)**.
2. **Actualización atómica condicionada + restricción `CHECK`:** en lugar de «leer → decidir en app → escribir», mueve la condición a una sola sentencia:
   ```sql
   UPDATE eventos
   SET stock = stock - 1
   WHERE id = $1 AND stock > 0
   RETURNING stock;
   ```
   PostgreSQL bloquea exclusivamente esa fila, reevalúa `stock > 0` sobre la versión más reciente tras liberarse cualquier otro escritor y devuelve 0 filas si ya se agotó. La restricción `CHECK (stock >= 0)` en el esquema sirve como red de seguridad inviolable.
3. **Transacciones estrictamente cortas (jamás red dentro de `BEGIN ... COMMIT`):** una conexión en estado `idle in transaction` esperando 8 segundos a una pasarela externa mantiene abiertos los bloqueos de fila, ocupa un slot del pool y frena el avance de `autovacuum`. La arquitectura correcta divide el flujo: transacción corta de reserva con TTL (`expira_en`) → cobro externo fuera de la DB → transacción corta de confirmación (idempotente con `UNIQUE (payment_intent_id)`).
4. **Colas sin contención (`FOR UPDATE SKIP LOCKED`) y prevención de deadlocks:** cuando varios workers liberan reservas vencidas, `FOR UPDATE SKIP LOCKED` permite que cada worker tome un lote distinto sin esperar a los demás. Y cuando una transacción bloquea varias filas (zonas A y B), **bloquear siempre en el mismo orden canónico (`ORDER BY id ASC`)** elimina el ciclo de espera mutua que produce deadlocks (`SQLSTATE 40P01`).

## Ejemplo trabajado

Veamos el patrón de producción completo para reservar entradas en dos zonas sin sobreventa, sin deadlocks y sin retener la transacción durante el pago externo:

```sql
-- 1. Red de seguridad en el esquema
ALTER TABLE zonas ADD CONSTRAINT zonas_stock_no_negativo CHECK (stock >= 0);

-- 2. Transacción CORTA de reserva (orden determinista por zona_id para evitar deadlocks)
BEGIN;

-- Bloquea las filas siempre en orden ascendente de id
SELECT id, stock
FROM zonas
WHERE id = ANY($1::int[])
ORDER BY id ASC
FOR UPDATE;

-- Descuento atómico (falla si alguna zona no tiene stock suficiente)
UPDATE zonas
SET stock = stock - 1
WHERE id = ANY($1::int[]) AND stock > 0;

-- Registra la reserva con caducidad de 10 minutos
INSERT INTO reservas (id, usuario_id, estado, expira_en)
VALUES ($2, $3, 'reservada', now() + interval '10 minutes');

COMMIT;

-- 3. AQUÍ (fuera de toda transacción DB) se invoca la pasarela de pago.

-- 4. Worker de limpieza de reservas caducadas (escalable con múltiples réplicas)
BEGIN;
WITH vencidas AS (
  SELECT id FROM reservas
  WHERE estado = 'reservada' AND expira_en < now()
  ORDER BY expira_en
  FOR UPDATE SKIP LOCKED
  LIMIT 200
)
UPDATE reservas r
SET estado = 'expirada'
FROM vencidas v
WHERE r.id = v.id
RETURNING r.id;
COMMIT;
```

Además, en el rol de la aplicación fija siempre límites defensivos (`lock_timeout = '3s'`, `idle_in_transaction_session_timeout = '15s'`) e implementa un bucle de reintentos con *exponential backoff + jitter* para los códigos recuperables de PostgreSQL: **`40P01`** (*deadlock_detected*) y **`40001`** (*serialization_failure*).

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Patrón `SELECT stock` → `if (stock > 0)` en código → `UPDATE` | Sobreventa bajo carga concurrente aunque todo pase en pruebas secuenciales | Usa `UPDATE ... SET stock = stock - 1 WHERE id = $1 AND stock > 0 RETURNING stock` y `CHECK (stock >= 0)` |
| Llamar a APIs externas (Stripe, correo, webhooks) dentro de `BEGIN ... COMMIT` | Conexiones en `idle in transaction` saturan `max_connections` y provocan timeouts en cascada | Usa el patrón reserva corta con TTL → llamada externa → confirmación idempotente |
| Bloquear toda la tabla (`LOCK TABLE`) para frenar carreras | La sobreventa desaparece, pero todos los eventos se serializan en una única cola y p99 explota | Aplica bloqueos a nivel de fila (`UPDATE` condicionado o `SELECT ... FOR UPDATE`) |
| Subir `max_connections` a 5 000 para tapar el agotamiento del pool | Aumento de cambio de contexto, RAM exhausta y mayor latencia global | Acorta las transacciones y coloca un pooler como **PgBouncer** en modo `transaction` |
| Bloquear múltiples filas en el orden arbitrario en que llegan del cliente | Aparecen errores `ERROR: deadlock detected (40P01)` bajo tráfico concurrente | Ordena siempre los IDs (`ORDER BY id ASC`) antes de `FOR UPDATE` / `UPDATE` y reintenta ante `40P01`/`40001` |

## Criterio profesional

Elige el mecanismo de control más ligero que garantice la invariante de negocio:
- Si la regla cabe en una fila (`stock > 0`, saldo `>= monto`), una **actualización atómica condicionada** gana en simplicidad y velocidad.
- Si debes coordinar varias filas antes de decidir, usa `SELECT ... FOR UPDATE` en **orden determinista de IDs**.
- Si necesitas garantías estrictas entre consultas complejas sin anomalías de escritura sesgada (*write skew*), sube el nivel de aislamiento a `SERIALIZABLE` y **prepara obligatoriamente reintentos** para el código `40001`.

Por último, recuerda que la red siempre reintenta: protege cada confirmación de pago con una restricción **`UNIQUE (payment_intent_id)`** en PostgreSQL para que recibir tres veces el mismo webhook sea 100 % idempotente.

## Checklist

- [ ] Eliminaste lecturas seguidas de escrituras no atómicas sustituyéndolas por `UPDATE ... WHERE ... RETURNING` y `CHECK`.
- [ ] Ninguna transacción `BEGIN ... COMMIT` realiza llamadas HTTP ni espera entrada externa.
- [ ] Todas las operaciones multi-fila adquieren bloqueos en orden consistente (`ORDER BY id ASC`).
- [ ] Los workers en cola usan `FOR UPDATE SKIP LOCKED` y los clientes reintentan `40P01`/`40001` con backoff y jitter.
- [ ] El rol de aplicación tiene `lock_timeout`, `idle_in_transaction_session_timeout` y claves `UNIQUE` de idempotencia.

:::callout[Idea clave]{type="key"}
En PostgreSQL la integridad bajo carga nace de cuatro reglas: **actualizaciones atómicas con `CHECK`**, **transacciones cortas sin I/O de red**, **bloqueos siempre en el mismo orden** y **reintentos idempotentes**.
:::
