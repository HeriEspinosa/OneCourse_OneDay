---
title: 'Streaming con Kafka: particiones, orden y consumidores'
slug: streaming-con-kafka
objective: Diagnosticar el retraso de consumidores en Kafka y decidir particiones, claves, grupos y entrega para escalar sin perder el orden necesario.
minutes: 50
---

## Situación real

Carmen es ingeniera de datos en un marketplace. Todos los pedidos pasan por el *topic* `orders` de Kafka, con 12 particiones, y un grupo de consumidores los procesa para actualizar inventario y facturación. En el primer día de rebajas, el retraso (*lag*) del grupo empieza a crecer y no para: a media mañana hay 700 000 mensajes pendientes y los clientes ven pedidos «en proceso» durante una hora.

El equipo escala de 12 a 30 consumidores, pero no mejora nada: 18 de ellos se quedan sin trabajo. Además, cada vez que se añade una instancia, todo el grupo se detiene unos segundos para rebalancear. Y una de las particiones acumula mucho más retraso que las demás, porque un gran vendedor genera el 30 % de los pedidos y su identificador es la clave de partición. Carmen necesita entender por qué el sistema no escala y qué cambiar sin romper el orden de los pedidos.

## El concepto

**Topics, particiones y orden.** Un *topic* se divide en particiones, y cada partición es un registro ordenado. Kafka garantiza el orden **solo dentro de una partición**. La **clave** de cada mensaje decide su partición: todos los mensajes con la misma clave van a la misma partición y se procesan en orden.

**Grupos de consumidores.** En un grupo, cada partición la consume **un solo** miembro a la vez. Por eso el paralelismo máximo de un grupo es el número de particiones: con 12 particiones, el consumidor número 13 se queda ocioso. Cambiar el número de particiones de un *topic* existente altera qué clave va a qué partición, así que conviene planificarlo.

**Rebalanceos.** Cuando un consumidor entra, sale o tarda demasiado en pedir mensajes (`max.poll.interval.ms`), el grupo redistribuye las particiones. Con el protocolo clásico, todo el grupo se detenía. Kafka 4.0, publicado en marzo de 2025, eliminó ZooKeeper (funciona solo con KRaft) y declaró disponible el nuevo protocolo de grupos de consumidores, que reduce mucho esas pausas; los clientes lo activan con `group.protocol=consumer`.

**Particiones calientes.** Si una clave concentra mucho tráfico, su partición se convierte en cuello de botella, porque un solo consumidor la procesa. La solución es elegir una clave con la granularidad justa: la que necesita el orden, no más.

**Entrega y *offsets*.** El consumidor confirma (*commit*) hasta qué *offset* ha procesado. Confirmar después de procesar da entrega al menos una vez, con posibles duplicados; confirmar antes puede perder mensajes. El productor idempotente y las transacciones de Kafka permiten exactamente una vez **dentro de Kafka**; hacia sistemas externos, se necesitan consumidores idempotentes.

**Colas en Kafka.** Kafka 4.2, de febrero de 2026, declaró listos para producción los *share groups*, que permiten que varios consumidores compartan una misma partición con confirmación por mensaje, como en una cola. Son útiles cuando el orden no importa y se quiere más paralelismo que particiones.

**Mensajes envenenados.** Un mensaje que siempre falla bloquea su partición si se reintenta sin fin. Se aparta a un *topic* de mensajes fallidos y se sigue avanzando.

## Ejemplo trabajado

Carmen mide primero. Cada mensaje tarda 5 ms en procesarse: un consumidor procesa 200 mensajes por segundo y los 12 juntos, 2 400. El pico de rebajas es de 3 600 por segundo, así que el retraso crece a 1 200 mensajes por segundo: 720 000 en diez minutos. Añadir consumidores no ayuda porque solo hay 12 particiones.

Actúa en tres frentes. **Rendimiento por mensaje:** agrupa las escrituras en la base de datos por lotes y baja de 5 a 2 ms por mensaje, 500 mensajes por segundo por consumidor. **Clave de partición:** el orden solo importa dentro de cada pedido, no entre todos los pedidos de un vendedor, así que pasa a usar el identificador del pedido como clave. La partición caliente del gran vendedor, que recibía 1 080 mensajes por segundo, deja de existir. **Particiones:** crea un *topic* nuevo con 24 particiones y migra los productores en una ventana tranquila, en lugar de ampliar el actual en plena campaña.

Para los rebalanceos, actualiza los clientes al nuevo protocolo de grupos, y aparta a un *topic* de fallidos los mensajes que fallan tres veces. Con 24 consumidores a 500 mensajes por segundo, la capacidad es de 12 000 por segundo, más del triple del pico. En la siguiente campaña, el retraso nunca supera unos segundos.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Más consumidores que particiones | Consumidores ociosos, sin más rendimiento | Dimensionar particiones según el paralelismo necesario |
| Clave demasiado gruesa | Particiones calientes | Clave con la granularidad justa del orden |
| Ampliar particiones sin planificar | Mensajes de una clave en dos particiones | *Topic* nuevo o migración planificada |
| Procesamiento lento dentro del bucle de lectura | Rebalanceos por `max.poll.interval.ms` | Procesar por lotes o aumentar paralelismo |
| Reintentar sin fin un mensaje envenenado | Partición bloqueada | *Topic* de mensajes fallidos |

## Criterio profesional

Empieza por la pregunta del orden: ¿qué mensajes deben procesarse en secuencia? La respuesta define la clave, y la clave define cuánto puedes paralelizar. Pedir más orden del necesario es la causa más común de que Kafka no escale.

Dimensiona con números: mensajes por segundo en el pico, tiempo de procesamiento por mensaje y margen. Si el cálculo dice que necesitas más consumidores que particiones, el problema no se arregla escalando instancias.

Vigila el retraso por partición, no solo el total: una sola partición atascada puede retrasar a los clientes de un vendedor entero mientras el promedio parece sano.

## Checklist

- [ ] La clave de partición refleja el orden mínimo que necesita el negocio.
- [ ] El número de particiones cubre el paralelismo del pico con margen.
- [ ] El retraso se vigila por partición y por grupo.
- [ ] Los clientes usan el nuevo protocolo de grupos y el procesamiento no excede los tiempos de sondeo.
- [ ] Hay un *topic* de mensajes fallidos y consumidores idempotentes.

:::callout[Idea clave]{type="key"}
En Kafka, el orden existe solo por partición y el paralelismo de un grupo está limitado por el número de particiones: elige la clave con el orden mínimo necesario, dimensiona las particiones con números, vigila el retraso por partición y aparta los mensajes envenenados.
:::
