---
title: Colas de mensajes, idempotencia y DLQ
slug: colas-mensajes-idempotencia-y-dlq
objective: Implementar consumidores de cola idempotentes con claves de deduplicación, backoff exponencial acotado y enrutamiento a DLQ.
minutes: 50
---

## Por qué fallan los consumidores ingenuos

Una cola de mensajes (RabbitMQ, Amazon SQS, Apache Kafka o BullMQ sobre Redis/Valkey) desacopla productores y consumidores y absorbe picos de carga (*load leveling*). Sin embargo, casi todos los *brokers* en producción operan con garantía **at-least-once**: si un *worker* ejecuta un cobro y se cae o pierde red antes de enviar el `ACK`, o supera el *visibility timeout*, el *broker* **reentrega el mismo mensaje** a otro *worker*.

Sin idempotencia, esa reentrega cobra dos veces al cliente, descuenta el inventario por duplicado o dispara correos repetidos.

## Claves de idempotencia y almacenamiento duradero

Un consumidor es **idempotente** cuando procesar el mismo mensaje una o cinco veces produce exactamente el mismo estado final. Para lograrlo, cada mensaje debe incluir una **clave de idempotencia** estable generada por el productor (por ejemplo, `charge:order_8491`).

El punto crítico es **dónde** guardas las claves ya procesadas:

- ✗ **Un `Set` en memoria del proceso Node.js:** se pierde al reiniciar el contenedor y no se comparte entre réplicas horizontales.
- ✓ **Registro duradero compartido:** una tabla `processed_messages (idempotency_key PRIMARY KEY)` actualizada dentro de la **misma transacción ACID** que el cambio de negocio, o un candado atómico con estado duradero en Redis/Valkey (`SET key status NX EX ttl`) cuando no existe transacción relacional.

Comprueba la clave **antes** de ejecutar cualquier efecto secundario. Si ya figura como completada, descarta el trabajo y responde `ACK` de inmediato. Solo marca la clave como procesada cuando la operación termina con éxito: un mensaje fallido nunca debe bloquear un futuro reintento o reprocesamiento.

## Reintentos acotados con backoff exponencial

No todos los fallos merecen reintento. Un buen consumidor clasifica cada error antes de devolver el mensaje a la cola:

| Tipo de fallo | Ejemplos | Acción correcta |
|---|---|---|
| **Transitorio** | Timeout de red, HTTP `503`/`429`, *deadlock* temporal | Reintentar con *backoff* exponencial acotado (+ jitter en producción) |
| **Permanente (*poison pill*)** | JSON corrupto, validación Zod fallida, HTTP `400`/`422` | Enviar directo a **DLQ** sin agotar reintentos |

El retraso entre reintentos crece exponencialmente con tope superior para no saturar un servicio degradado:

```js
// Backoff exponencial acotado (en producción añade jitter para evitar tormentas de reintentos)
function computeBackoffMs(attempt, baseDelayMs, maxDelayMs) {
  return Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
}
```

## Dead-Letter Queue (DLQ) y reprocesamiento seguro

Si un mensaje malformado vuelve a la cola indefinidamente, consume CPU y bloquea el procesamiento normal (*head-of-line blocking*). La **Dead-Letter Queue (DLQ)** aparta los mensajes que fallan por error permanente o agotan `maxAttempts`, conservando el *payload* original, el motivo del fallo y el número de intentos.

Antipatrones en producción:

- ✗ **Reintentos infinitos** o retraso fijo de 100 ms → ✓ Fija un `maxAttempts` bajo (3–5) y *backoff* acotado.
- ✗ **Tratar la DLQ como papelera sin alertas** → ✓ Configura alertas sobre la profundidad de la DLQ y un flujo de *replay* seguro.

:::callout[La DLQ exige idempotencia para el replay]{type="warning"}
Cuando corriges un bug y reinyectas un lote desde la DLQ hacia la cola principal, algunos mensajes del lote pueden haberse procesado parcialmente o repetirse. Solo un consumidor idempotente permite reinyectar sin miedo a corromper datos.
:::
