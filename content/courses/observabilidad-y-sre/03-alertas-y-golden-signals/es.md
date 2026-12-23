---
title: Alertas por burn rate y las Cuatro Señales Doradas
slug: alertas-y-golden-signals
objective: Implementar un evaluador de alertas multi-ventana por burn rate sobre las Cuatro Señales Doradas normalizando la cardinalidad.
minutes: 50
---

## Situación real

Noelia entra en la guardia de una plataforma de pedidos y recibe 310 alertas en su primera semana. La mayoría son umbrales de recursos: «CPU por encima del 80 %», «memoria del pod al 75 %», «latencia media mayor de 200 ms durante 1 minuto». Casi todas se resuelven solas antes de que nadie haga nada. A las tres de la madrugada del jueves suena una más, Noelia la silencia por costumbre y por la mañana descubre que era la única importante: el 4 % de los pedidos había fallado durante dos horas.

Además, la factura del sistema de métricas se ha triplicado. Un equipo añadió la etiqueta `path` con la URL completa, incluidos los identificadores de pedido, y cada petición crea una serie temporal nueva. Noelia necesita alertas que despierten solo cuando los usuarios sufren y métricas que no exploten.

## El concepto

**Las Cuatro Señales Doradas.** Para cualquier servicio expuesto a usuarios, el libro de SRE de Google propone vigilar cuatro señales:

| Señal | Pregunta | Ejemplo |
|---|---|---|
| **Latencia** | ¿Cuánto tarda, separando éxitos y errores? | p99 de `POST /orders` |
| **Tráfico** | ¿Cuánta demanda recibe? | Peticiones por segundo |
| **Errores** | ¿Qué proporción falla? | Respuestas 5xx o con contenido incorrecto |
| **Saturación** | ¿Cuánto le queda antes de llenarse? | Conexiones del pool, cola, disco |

Son el equivalente para servicios del método RED (tasa, errores, duración); el método USE (uso, saturación, errores) cubre los recursos como discos o colas.

**Síntomas frente a causas.** Una alerta que despierta a alguien debe describir un síntoma que el usuario nota, como el consumo acelerado del presupuesto de error. Las causas, como la CPU alta, sirven para diagnosticar en los paneles, pero no justifican una página: la CPU al 90 % con usuarios contentos no es una emergencia, y un error de configuración con la CPU al 10 % sí puede serlo.

**Alertas por *burn rate* multi-ventana.** En lugar de umbrales fijos, se alerta cuando el presupuesto se quema demasiado rápido. Con un SLO a 30 días, el patrón recomendado combina:

- **Página rápida:** *burn rate* ≥ 14,4 en la ventana de 1 hora y en la de 5 minutos. Equivale a consumir el 2 % del presupuesto en una hora; a ese ritmo, se agota en 50 horas.
- **Página media:** *burn rate* ≥ 6 en 6 horas y en 30 minutos (5 % del presupuesto en 6 horas).
- **Ticket:** *burn rate* ≥ 1 en 3 días y en 6 horas (10 % en 3 días), para revisar en horario laboral.

La ventana larga da precisión: no salta por un pico de segundos. La ventana corta exige que el problema siga activo, de modo que la alerta se apaga poco después de mitigar en lugar de seguir sonando una hora.

**Cardinalidad.** Cada combinación distinta de valores de etiquetas crea una serie temporal. Una etiqueta con valores ilimitados, como un identificador de usuario o una URL cruda, multiplica las series hasta hundir el coste y el rendimiento de las consultas. Las rutas se normalizan a su plantilla (`/orders/:id`), los códigos de estado se agrupan en clases y los identificadores viajan en trazas y logs, no en métricas.

## Ejemplo trabajado

Noelia borra las alertas de CPU y memoria como páginas y las mueve a paneles. Para la API de pedidos, con SLO del 99,9 % (presupuesto 0,1 %), define:

- Página si la tasa de error supera el 1,44 % (14,4 × 0,1 %) en 1 hora y en 5 minutos.
- Página si supera el 0,6 % en 6 horas y en 30 minutos.
- Ticket si supera el 0,1 % en 3 días y en 6 horas.
- Ticket si la saturación del pool de conexiones llega al 85 %, porque anticipa errores.

Comprueba el comportamiento con dos escenarios. Ante una caída total, la ventana de una hora alcanza el 1,44 % en menos de un minuto y la página llega casi de inmediato. Ante un 2 % de errores sostenido, la página llega a los 43 minutos, justo cuando se ha consumido el 2 % del presupuesto: el problema es real, pero no exige despertar a nadie en el primer minuto.

Después ataca la cardinalidad. Con la URL cruda había unas 50 000 rutas distintas; multiplicadas por 4 métodos, 5 clases de estado y 30 pods, salían 30 millones de series posibles. Normalizando a 40 plantillas de ruta quedan 24 000. Cada alerta incluye un enlace a su *runbook* y al panel del servicio. El mes siguiente, la guardia recibe cuatro páginas, todas con impacto real.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Páginas por CPU o memoria | Fatiga de alertas y alertas ignoradas | Páginas por síntomas; recursos en paneles |
| Umbral fijo de tasa de error en una sola ventana | Falsas alarmas por picos o detección tardía | *Burn rate* con ventana larga y corta |
| Alertas sin *runbook* | La guardia improvisa de madrugada | Cada alerta enlaza su procedimiento |
| URL cruda o `user_id` como etiqueta | Explosión de series y de coste | Plantillas de ruta y clases de estado |
| Todo es urgente | Nadie distingue lo grave | Separar páginas de tickets |

## Criterio profesional

Antes de crear una alerta, pregúntate qué tendrá que hacer quien la reciba. Si la respuesta es «nada» o «mirar si se arregla sola», no es una página. Toda página debe ser urgente, accionable y con impacto en usuarios; el resto son tickets o paneles.

Revisa las alertas con regularidad: cuántas saltaron, cuántas requirieron acción, cuántas incidencias llegaron sin alerta. Una guardia sana recibe pocas páginas, y cada una importa.

Diseña las etiquetas de las métricas como un esquema de base de datos: con valores acotados y conocidos. Lo que tiene cardinalidad ilimitada pertenece a las trazas y a los logs, que están hechos para eso.

## Checklist

- [ ] Las cuatro señales doradas están en el panel de cada servicio.
- [ ] Las páginas se basan en síntomas y *burn rate* multi-ventana.
- [ ] Hay una separación clara entre páginas y tickets.
- [ ] Cada alerta enlaza un *runbook* y un panel.
- [ ] Ninguna etiqueta de métrica tiene valores ilimitados.

:::callout[Idea clave]{type="key"}
Despierta a alguien solo cuando los usuarios sufren: alerta por *burn rate* con una ventana larga y otra corta, deja las causas para los paneles, acompaña cada alerta de su *runbook* y mantén acotadas las etiquetas de las métricas.
:::
