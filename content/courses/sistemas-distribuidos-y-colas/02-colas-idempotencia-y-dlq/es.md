---
title: Colas de mensajes, idempotencia y DLQ
slug: colas-mensajes-idempotencia-y-dlq
objective: Implementar consumidores de cola idempotentes con claves de deduplicación, backoff exponencial acotado y enrutamiento a DLQ.
minutes: 50
---

## Situación real

Natalia mantiene el servicio que procesa los *webhooks* de pagos de una plataforma de suscripciones. Cada evento de «pago confirmado» entra en una cola y un consumidor activa la suscripción, suma el crédito al saldo y envía un correo. Tras una caída de diez minutos del proveedor de correo, varios clientes reciben el crédito dos y tres veces: el consumidor había sumado el saldo, fallado al enviar el correo y reintentado el mensaje entero.

Además, un evento con un formato nuevo que el código no entiende se reintenta sin parar desde hace dos días, consumiendo recursos y llenando los logs, mientras los errores transitorios se reintentan inmediatamente y en bucle, golpeando al proveedor justo cuando está saturado. Natalia necesita un consumidor que pueda recibir el mismo mensaje varias veces sin consecuencias y que distinga qué reintentar y qué apartar.

## El concepto

**Entrega al menos una vez.** La mayoría de sistemas de colas (SQS, RabbitMQ, Kafka, BullMQ) garantizan que un mensaje se entrega **al menos una vez**: si el consumidor no confirma a tiempo, el mensaje vuelve. La entrega exactamente una vez de extremo a extremo no existe de forma general, así que los duplicados son normales y el consumidor debe tolerarlos.

**Idempotencia.** Un consumidor es idempotente si procesar el mismo mensaje dos veces tiene el mismo efecto que procesarlo una. La técnica habitual es una **clave de deduplicación**, como el identificador del evento del proveedor. Antes de aplicar efectos, se comprueba si la clave ya se procesó con éxito; si es así, se confirma el mensaje y no se hace nada. Lo ideal es registrar la clave en la misma transacción que el efecto principal, para que no quede uno sin el otro.

**Errores transitorios y permanentes.**

| Tipo | Ejemplo | Qué hacer |
|---|---|---|
| **Transitorio** | *Timeout*, servicio caído, límite de peticiones | Reintentar con espera creciente |
| **Permanente** | Formato inválido, dato que viola una regla | No reintentar: apartar a la DLQ |

**Backoff exponencial acotado.** Cada reintento espera el doble que el anterior, con un máximo: `delay = min(maxDelay, base × 2^(intento − 1))`. Añadir una variación aleatoria (*jitter*) evita que miles de mensajes reintenten en el mismo instante. Un límite de intentos impide reintentar para siempre.

**Cola de mensajes fallidos (DLQ).** Los mensajes con error permanente o que agotan los intentos van a una DLQ, donde no bloquean al resto. Una DLQ necesita una alarma, un responsable y un procedimiento para **reprocesar** (*replay*) los mensajes una vez corregido el problema. Por eso un mensaje enviado a la DLQ no debe marcarse como procesado: tiene que poder volver a ejecutarse.

**Efectos externos.** Si un paso llama a un tercero (enviar un correo, cobrar), conviene separarlo en su propio mensaje o usar la clave de idempotencia que ofrezca ese tercero, para que reintentar un paso no repita los demás.

## Ejemplo trabajado

Natalia rediseña el consumidor en cuatro decisiones.

**Deduplicación:** usa el identificador del evento del proveedor como clave. Al procesar, una transacción inserta la clave en la tabla `processed_events` y suma el saldo; si la clave ya existe, la inserción falla, la transacción se revierte y el mensaje se confirma como duplicado.

**Separar efectos:** el correo deja de enviarse dentro del mismo procesamiento. El consumidor publica un mensaje `send_receipt` con su propia clave, y un fallo del proveedor de correo solo reintenta el correo, nunca el crédito.

**Clasificar errores:** los *timeouts* y las respuestas 429 o 503 son transitorios; los errores de validación, permanentes. Con `maxAttempts: 5`, `baseDelayMs: 1000` y `maxDelayMs: 30000`, un error transitorio se reintenta tras 1, 2, 4 y 8 segundos; si el quinto intento falla, el mensaje va a la DLQ.

**DLQ vigilada:** una alarma salta con el primer mensaje en la DLQ. El evento con formato nuevo llega a la DLQ al primer intento, sin bucles; el equipo adapta el código y lo reprocesa. Como no se marcó como procesado, el *replay* aplica el crédito una sola vez.

En la siguiente caída del proveedor de correo, nadie recibe créditos duplicados: los correos se retrasan unos minutos y se envían cuando el proveedor se recupera.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Suponer entrega exactamente una vez | Efectos duplicados | Consumidor idempotente con clave de deduplicación |
| Reintentar errores permanentes | Bucles infinitos y recursos desperdiciados | Enviar a la DLQ al primer intento |
| Reintentos inmediatos y sin límite | Saturación del servicio que ya falla | Backoff exponencial acotado con jitter |
| Marcar como procesado lo que va a la DLQ | El *replay* no hace nada | Registrar la clave solo tras el éxito |
| Varios efectos externos en un mismo mensaje | Reintentar uno repite los demás | Un mensaje por efecto externo |

## Criterio profesional

Asume que cada mensaje llegará más de una vez, fuera de orden y en el peor momento. Si tu consumidor es correcto en ese escenario, también lo será en el normal.

Clasifica los errores con intención. Reintentar solo tiene sentido si el siguiente intento puede ir mejor; si no, retrasa el problema y consume recursos. Una DLQ con alarma y procedimiento de *replay* convierte los fallos en trabajo visible.

Diseña la idempotencia alrededor de los efectos que importan al negocio: saldos, cobros, envíos. Una clave de deduplicación registrada en la misma transacción que el efecto es la forma más simple de garantizar que nunca se aplica dos veces.

## Checklist

- [ ] Cada mensaje tiene una clave de deduplicación estable.
- [ ] La clave se registra en la misma transacción que el efecto principal.
- [ ] Los errores se clasifican en transitorios y permanentes.
- [ ] Los reintentos usan backoff exponencial acotado, con jitter y límite de intentos.
- [ ] La DLQ tiene alarma, responsable y procedimiento de *replay*.

:::callout[Idea clave]{type="key"}
Con entrega al menos una vez, los duplicados son normales: deduplica con una clave registrada junto al efecto, reintenta solo lo transitorio con backoff acotado, envía lo permanente a una DLQ vigilada y deja que el *replay* funcione no marcando como procesado lo que falló.
:::
