---
title: Arquitecturas orientadas a eventos y serverless
slug: arquitecturas-orientadas-a-eventos
objective: Diseñar flujos asíncronos con SQS, SNS, EventBridge y Step Functions aplicando reintentos, colas de mensajes fallidos e idempotencia.
minutes: 50
---

## Situación real

Ramón trabaja en una aplicación de reparto a domicilio. Cuando un cliente confirma un pedido, la API llama en cadena y de forma síncrona a cuatro servicios: cobro, inventario, correo de confirmación y facturación. Si el servicio de facturación tarda, el cliente espera; si falla, el pedido entero devuelve error aunque el cobro ya se haya hecho. En la cena del viernes, la latencia p99 de la confirmación llega a 9 segundos y el 3 % de los pedidos fallan.

Para aliviarlo, el equipo puso una cola SQS delante del servicio de correo, pero aparecieron problemas nuevos: algunos clientes reciben dos o tres correos iguales, y un mensaje con un formato inválido lleva dos días reintentándose sin parar, consumiendo invocaciones. Ramón necesita rediseñar el flujo para que el cliente no espere por lo que no necesita, los fallos no se propaguen y los reintentos no dupliquen efectos.

## El concepto

**Síncrono frente a asíncrono.** En una cadena síncrona, la disponibilidad y la latencia de cada servicio se suman a la experiencia del cliente. En un diseño **orientado a eventos**, el servicio que hace el trabajo esencial publica un hecho («pedido confirmado») y los demás reaccionan cuando pueden. El cliente solo espera por lo imprescindible.

| Servicio | Patrón | Cuándo usarlo |
|---|---|---|
| **SQS** | Cola punto a punto | Repartir trabajo entre consumidores y absorber picos |
| **SNS** | Publicación y suscripción (*fan-out*) | Entregar el mismo mensaje a varios suscriptores |
| **EventBridge** | Bus de eventos con reglas | Enrutar eventos por contenido entre servicios y cuentas; archivo y repetición |
| **Step Functions** | Orquestación de flujos | Pasos con estado, esperas, reintentos y compensaciones |

**Entrega al menos una vez.** Las colas SQS estándar garantizan que un mensaje se entrega **al menos una vez** y no garantizan el orden; las colas **FIFO** mantienen el orden por grupo de mensajes y eliminan duplicados dentro de una ventana de 5 minutos. Como los duplicados son posibles, el consumidor debe ser **idempotente**: procesar dos veces el mismo mensaje debe tener el mismo efecto que procesarlo una. Lo habitual es registrar cada identificador procesado, por ejemplo en DynamoDB con una escritura condicional.

**Reintentos con límite.** Cuando un consumidor recibe un mensaje, este queda invisible durante el **visibility timeout**; si no se borra a tiempo, vuelve a la cola. Para Lambda conviene un visibility timeout de al menos seis veces el timeout de la función. Cada recepción incrementa un contador y, al llegar a `maxReceiveCount`, la *redrive policy* mueve el mensaje a una **cola de mensajes fallidos** (DLQ), donde se investiga sin bloquear al resto. Con lotes, `ReportBatchItemFailures` permite devolver a la cola solo los mensajes que fallaron.

**Orquestación y compensación.** Cuando varios pasos deben completarse o deshacerse juntos, Step Functions coordina el flujo y aplica el patrón **saga**: si la facturación falla después del cobro, se ejecuta una compensación (por ejemplo, un reembolso) en lugar de dejar el sistema a medias.

## Ejemplo trabajado

Ramón reduce la ruta síncrona a lo esencial: la API cobra y reserva inventario, guarda el pedido y responde al cliente. Al confirmarse, publica en EventBridge el evento `OrderConfirmed`. Tres reglas lo enrutan a tres colas SQS: correo, facturación y analítica. Si facturación cae, sus mensajes esperan en su cola y el cliente ni se entera. La latencia p99 de la confirmación baja de 9 segundos a 420 ms.

Para los correos duplicados, el consumidor guarda en DynamoDB el identificador de cada pedido procesado con una escritura condicional: si el identificador ya existe, descarta el mensaje sin enviar nada. Los correos dobles desaparecen aunque SQS entregue un mensaje dos veces.

Para el mensaje envenenado, configura `maxReceiveCount: 5` y una DLQ con una alarma. Con esa política, un mensaje que siempre falla deja de reintentarse tras cinco intentos y queda aislado en la DLQ para que alguien lo revise; uno que falla dos veces por un error transitorio se procesa al tercer intento. Tras corregir el formato, el equipo devuelve los mensajes de la DLQ a la cola original con la función de *redrive*. Por último, el reembolso automático se implementa como una saga en Step Functions: si la factura no puede emitirse en 24 horas tras varios reintentos, el flujo notifica a soporte en lugar de dejar el pedido en un estado desconocido.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Cadenas síncronas largas entre servicios | La latencia y los fallos se acumulan | Eventos para todo lo que no es imprescindible para responder |
| Consumidores no idempotentes | Correos, cobros o registros duplicados | Registro de identificadores procesados con escritura condicional |
| Sin DLQ ni `maxReceiveCount` | Un mensaje envenenado se reintenta para siempre | Redrive policy con límite y alarma sobre la DLQ |
| Visibility timeout menor que el procesamiento | El mensaje se procesa dos veces en paralelo | Visibility timeout holgado respecto al timeout de la función |
| Suponer orden en colas estándar | Eventos aplicados en orden incorrecto | Colas FIFO con grupos de mensajes o lógica tolerante al orden |
| Compensaciones manuales | Pedidos cobrados y sin factura durante días | Sagas orquestadas con Step Functions |

## Criterio profesional

Pregúntate qué necesita esperar el cliente y qué no. Todo lo que no sea imprescindible para responder es candidato a ocurrir después, a partir de un evento. Esa separación mejora la latencia, aísla fallos y permite escalar cada parte por separado.

Asume que todo mensaje puede llegar dos veces, tarde o desordenado, y diseña los consumidores para que eso no importe. La idempotencia no es una optimización: es la condición para que los reintentos sean seguros.

Pon límites a los reintentos y haz visibles los fracasos. Una DLQ sin alarma es un cementerio silencioso; una DLQ con alarma, responsable y procedimiento de reprocesado es una red de seguridad. Y cuando varios pasos deban completarse juntos, orquesta el flujo y define la compensación de cada paso antes de que haga falta.

## Checklist

- [ ] La ruta síncrona contiene solo lo imprescindible para responder al cliente.
- [ ] Todos los consumidores son idempotentes frente a mensajes duplicados.
- [ ] Cada cola tiene `maxReceiveCount`, una DLQ y una alarma sobre ella.
- [ ] El visibility timeout es holgado respecto al tiempo de procesamiento.
- [ ] Los flujos de varios pasos tienen compensaciones definidas.

:::callout[Idea clave]{type="key"}
Publica eventos para todo lo que el cliente no necesita esperar, haz idempotentes a los consumidores porque los mensajes pueden llegar dos veces, limita los reintentos con una DLQ vigilada y orquesta con compensaciones los flujos que deben completarse juntos.
:::
