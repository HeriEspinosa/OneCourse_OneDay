---
title: Patrón Outbox y consistencia eventual
slug: patron-outbox-y-consistencia-eventual
objective: Diseñar publicaciones fiables con Transactional Outbox, entrega at-least-once y sagas para eliminar fallos de doble escritura.
minutes: 50
---

## Situación real

Fernando lidera el servicio de pedidos de una plataforma de reparto. Al crear un pedido, el código publica el evento `order.created` en Kafka y después hace el `INSERT` en PostgreSQL. Cuando el `INSERT` falla por una restricción, el evento ya se ha publicado: el servicio de cocina prepara pedidos que no existen. Al invertir el orden, aparece el problema contrario: si Kafka no responde justo después de confirmar la transacción, el pedido existe pero nadie se entera. Las auditorías muestran que un 0,3 % de los pedidos tiene uno de los dos problemas.

Además, el flujo de pedido coordina pago, cocina y reparto, y cuando el reparto falla tras cobrar, alguien tiene que devolver el dinero a mano. Fernando necesita que base de datos y eventos no puedan desincronizarse, y que los fallos a mitad de un flujo se resuelvan solos.

## El concepto

**El problema de la doble escritura.** Escribir en dos sistemas (una base de datos y un *broker*) sin una transacción común deja siempre una ventana en la que uno se completa y el otro no. Ningún orden de las dos operaciones lo resuelve, y el protocolo de confirmación en dos fases (2PC) entre la base de datos y el *broker* suele ser poco práctico o no estar soportado.

**Transactional Outbox.** La solución es escribir una sola vez, en la base de datos. En la misma transacción que crea el pedido, se inserta una fila en la tabla `outbox` con el evento a publicar. Si la transacción se confirma, existen ambos; si se revierte, no existe ninguno. Después, un proceso **relay** lee la tabla y publica los eventos en el *broker*, marcándolos como enviados.

| Relay | Cómo funciona | Ventajas e inconvenientes |
|---|---|---|
| **Polling** | Consulta periódicamente la tabla `outbox` | Simple; añade carga y latencia según el intervalo |
| **CDC** | Lee el registro de cambios de la base de datos (por ejemplo, con Debezium sobre el WAL de PostgreSQL) | Baja latencia y sin consultas periódicas; más infraestructura |

**Al menos una vez y consumidores idempotentes.** El relay puede publicar un evento y caer antes de marcarlo como enviado: al reiniciar, lo publicará otra vez. El outbox garantiza entrega **al menos una vez**; combinado con consumidores idempotentes que deduplican por identificador del evento, el resultado es un procesamiento **efectivamente una vez**.

**Orden.** Si el orden importa, los eventos de un mismo agregado (por ejemplo, un pedido) se publican con la misma clave de partición, de modo que llegan en orden a un mismo consumidor.

**Sagas.** Un flujo que abarca varios servicios no puede ser una única transacción. Una **saga** lo divide en pasos locales, cada uno con su **compensación** si un paso posterior falla. Puede coordinarse por **coreografía** (cada servicio reacciona a eventos) o por **orquestación** (un coordinador explícito, como Temporal o Step Functions, dirige los pasos). El paso de no retorno se llama **transacción pivote**: antes de él, los pasos se compensan; después, se reintentan hasta completarse.

## Ejemplo trabajado

Fernando introduce la tabla `outbox` con las columnas `id`, `aggregate_id`, `type`, `payload`, `created_at` y `published_at`. Crear un pedido pasa a ser una única transacción: `INSERT INTO orders` y `INSERT INTO outbox`. Desaparecen los pedidos fantasma y los eventos perdidos.

Para el relay empieza por *polling*: cada segundo, lee hasta 500 eventos sin publicar, ordenados por `created_at`, y los publica en Kafka usando `aggregate_id` como clave. Su capacidad teórica es de 500 eventos por segundo, y el pico real es de 180, así que hay margen. Un trabajo diario borra los eventos publicados hace más de siete días. Cuando el volumen crezca, el plan es pasar a CDC con Debezium.

Los consumidores de cocina y reparto guardan el identificador de cada evento procesado en su propia tabla, en la misma transacción que su efecto. Cuando el relay se reinicia y republica una docena de eventos, se descartan como duplicados.

Para el flujo completo, Fernando elige orquestación porque hay seis pasos, tiempos límite y compensaciones condicionales. El orquestador cobra, reserva cocina y asigna repartidor; si no hay repartidor en 15 minutos, cancela la reserva y reembolsa el pago. La confirmación al restaurante es la transacción pivote: a partir de ahí, la entrega se reintenta hasta completarse. Los reembolsos manuales desaparecen.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Publicar y escribir en la base de datos por separado | Eventos fantasma o perdidos | Outbox en la misma transacción |
| Suponer que el relay publica una sola vez | Duplicados que rompen consumidores | Consumidores idempotentes |
| Tabla outbox que crece sin límite | Consultas lentas y disco lleno | Limpieza periódica de eventos publicados |
| Claves de partición aleatorias | Eventos de un pedido desordenados | Clave por agregado |
| Flujos de varios servicios sin compensaciones | Estados a medias y arreglos manuales | Sagas con compensación por paso |

## Criterio profesional

Desconfía de cualquier código que escriba en dos sistemas seguidos y suponga que ambos funcionarán. Pregúntate qué pasa si el proceso muere entre las dos líneas; si la respuesta es «se desincroniza», necesitas un outbox o un diseño equivalente.

Acepta la consistencia eventual y hazla explícita. Durante unos milisegundos o segundos, el pedido existe y el evento aún no se ha procesado; diseña las pantallas y los procesos para tolerarlo en lugar de fingir que no ocurre.

Elige coreografía para flujos cortos y estables, y orquestación cuando hay muchos pasos, tiempos límite y compensaciones: tener el estado del flujo en un solo sitio facilita entenderlo, depurarlo y cambiarlo.

## Checklist

- [ ] Ningún servicio publica eventos fuera de la transacción de su base de datos.
- [ ] El relay publica con clave por agregado y marca lo publicado.
- [ ] Los consumidores son idempotentes por identificador de evento.
- [ ] La tabla outbox se limpia periódicamente y se vigila su retraso.
- [ ] Los flujos de varios servicios tienen compensaciones y una transacción pivote definida.

:::callout[Idea clave]{type="key"}
No escribas en dos sistemas a la vez: guarda el evento en la misma transacción que el dato con un outbox, publícalo con un relay que puede repetir, haz idempotentes a los consumidores y coordina los flujos largos con sagas que compensan cada paso.
:::
