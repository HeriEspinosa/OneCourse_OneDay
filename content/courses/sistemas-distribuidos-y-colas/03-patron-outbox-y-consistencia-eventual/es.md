---
title: Patrón Outbox y consistencia eventual
slug: patron-outbox-y-consistencia-eventual
objective: Diseñar publicaciones fiables con Transactional Outbox, entrega at-least-once y sagas para eliminar fallos de doble escritura.
minutes: 45
---

## El bug de doble escritura (*dual-write*)

Cuando un servicio actualiza su base de datos relacional y publica un evento en un *broker* dentro del mismo controlador HTTP, ejecuta dos escrituras sobre sistemas independientes sin transacción compartida. Tarde o temprano, una falla y la otra no:

- ✗ **BD primero, *broker* después:** la transacción confirma el pedido (`COMMIT`), pero el proceso cae o el *broker* rechaza la conexión antes de publicar → **evento perdido en silencio** (el pedido existe, pero nunca se factura ni envía).
- ✗ ***Broker* primero, BD después:** el evento sale a la cola y luego la transacción hace `ROLLBACK` por una restricción única → **evento fantasma** (facturación cobra un pedido inexistente).

El protocolo de dos fases (*2PC / XA*) intenta acoplar ambos sistemas, pero bloquea recursos cuando cae el coordinador, degrada la latencia y la mayoría de *brokers* modernos no lo soportan.

## Patrón Transactional Outbox

La solución estándar convierte las dos escrituras en **una sola transacción ACID local**. En el mismo bloque transaccional donde modificas la tabla de dominio, insertas una fila con el evento pendiente en una tabla `outbox_events`:

```sql
BEGIN;
  INSERT INTO orders (id, customer_id, total_cents)
  VALUES ($1, $2, $3);

  INSERT INTO outbox_events (id, aggregate_id, event_type, payload)
  VALUES ($4, $1, 'order.created', $5);
COMMIT;
```

Si la transacción revierte, el evento tampoco existe. Si confirma, un proceso separado (**Message Relay**) lee las filas pendientes y las publica en el *broker* usando uno de dos mecanismos:

| Mecanismo de *relay* | Cómo funciona | Ventaja | Coste operativo |
|---|---|---|---|
| **Polling publisher** | Consulta periódica (`SELECT ... FOR UPDATE SKIP LOCKED`) y marca `published_at` | Simple de implementar en cualquier BD SQL | Latencia igual al intervalo de sondeo y carga extra en la BD |
| **CDC (*log tailing*)** | Herramienta como Debezium lee el WAL de PostgreSQL o *binlog* de MySQL | Latencia de milisegundos sin consultas de *polling* | Componente adicional de infraestructura que operar y monitorizar |

## El mito de *exactly-once* y la entrega *effectively-once*

Un *relay* puede publicar un evento en el *broker* y caerse un milisegundo antes de marcar la fila como publicada. Al arrancar de nuevo, volverá a publicarlo. Por eso el patrón Outbox garantiza entrega **at-least-once**, nunca *exactly-once* de extremo a extremo.

La entrega *exactly-once* global en sistemas distribuidos con efectos externos es un mito: siempre existe una ventana de fallo entre el efecto y el acuse. En producción se construye procesamiento **effectively-once** combinando dos piezas: **Transactional Outbox** en el productor + **consumidor idempotente** en el receptor.

## Sagas: orquestación frente a coreografía

Cuando un proceso abarca varios microservicios con bases de datos propias (pedido → pago → inventario → envío), sustituyes la transacción distribuida por una **saga**: una secuencia de transacciones locales donde cada paso define una **acción compensatoria** en caso de fallo posterior.

| Enfoque | Control de flujo | Cuándo elegirlo | Riesgo principal |
|---|---|---|---|
| **Coreografía** | Cada servicio reacciona a eventos y emite el siguiente | Flujos cortos (2–3 servicios) con bajo acoplamiento | Difícil rastrear el estado global; riesgo de dependencias cíclicas |
| **Orquestación** | Un coordinador central (servicio dedicado o Temporal) dirige pasos y compensaciones | Flujos largos con ramas, timeouts y compensaciones explícitas | Concentrar demasiada lógica de dominio dentro del orquestador |

:::callout[Diseña la transacción pivote]{type="tip"}
Identifica en cada saga el paso **pivote** (por ejemplo, confirmar la captura del pago). Los pasos previos deben ser compensables (liberar reserva de stock); los posteriores deben ser reintentables hasta completarse (generar etiqueta de envío), porque tras el pivote la saga avanza hacia delante.
:::
