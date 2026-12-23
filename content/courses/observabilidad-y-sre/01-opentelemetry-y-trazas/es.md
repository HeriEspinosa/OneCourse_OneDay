---
title: OpenTelemetry, señales y trazas distribuidas
slug: opentelemetry-y-trazas
objective: Configurar logs estructurados, métricas y trazas distribuidas con OpenTelemetry Collector y la cabecera W3C traceparent.
minutes: 50
---

## Situación real

Carla es ingeniera de plataforma en un marketplace con seis microservicios: pasarela, catálogo, carrito, pagos, inventario y notificaciones. Un martes, el soporte avisa de que el checkout «a veces tarda una eternidad». Los paneles muestran una latencia media de 180 ms, perfectamente normal. Cada equipo revisa sus propios logs en texto plano, sin ningún identificador común, y nadie consigue unir las piezas. Tres horas después, alguien descubre por casualidad que una de cada cincuenta peticiones a pagos espera 6 segundos a un proveedor antifraude.

El problema no era la falta de datos, sino que los datos no respondían preguntas nuevas. La media escondía la cola lenta, los logs no se podían correlacionar y cada servicio enviaba telemetría directamente a un proveedor distinto con sus propias claves. Carla necesita que la próxima vez el equipo pase de la alerta a la causa en minutos.

## El concepto

**Monitorizar frente a observar.** El monitoreo clásico responde preguntas que ya conocías con umbrales fijos: disco al 90 %, proceso caído. La **observabilidad** es la capacidad de explicar fallos inéditos de un sistema distribuido a partir de sus salidas, sin desplegar código nuevo para depurar. **OpenTelemetry (OTel)**, proyecto de la CNCF, unifica APIs, SDKs, convenciones semánticas y el protocolo **OTLP**: instrumentas una vez y exportas a cualquier backend.

**Las señales y su papel.** Cada señal responde una pregunta distinta y tiene un coste diferente:

| Señal | Qué captura | Para qué sirve |
|---|---|---|
| **Métricas** | Series temporales agregadas: Counter, UpDownCounter, Gauge, Histogram | Detectar anomalías de forma barata y evaluar SLOs |
| **Trazas** | Árbol causal de *spans* entre servicios | Localizar en qué salto se pierde el tiempo o nace el error |
| **Logs** | Eventos discretos con contexto rico | Ver el detalle exacto de una excepción |
| **Perfiles** | Uso de CPU y memoria por función | Bajar de un *span* lento a la línea de código culpable |

Los perfiles son la cuarta señal de OTel y entraron en alfa pública en 2026: conviene evaluarlos, pero todavía no apoyarse en ellos para cargas críticas. Para la latencia usa siempre un **Histogram**, nunca una media ni un Gauge: los percentiles p95 y p99 muestran la cola lenta que la media oculta.

**Propagación de contexto.** Para unir los saltos de una misma petición, cada servicio propaga la cabecera **W3C Trace Context** `traceparent`:

```http
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
```

Tiene cuatro campos en hexadecimal: `version` (`00`), `trace-id` (32 caracteres, identificador global de la petición, nunca todo ceros), `parent-id` (16 caracteres, el *span* que llama) y `trace-flags` (`01` indica que la traza está muestreada). Cada servicio crea su propio `span_id` y lo envía como nuevo `parent-id` al siguiente salto. La cabecera `tracestate` transporta datos específicos de cada proveedor sin romper la interoperabilidad. En colas y eventos, el contexto viaja en los atributos del mensaje.

**El Collector.** En producción, los servicios envían OTLP (gRPC en `:4317`, HTTP en `:4318`) a un **OpenTelemetry Collector** en lugar de hablar con cada backend. Su pipeline encadena *receivers* (entrada OTLP), *processors* (`memory_limiter`, redacción de datos personales, muestreo, `batch`) y *exporters* (Prometheus, Tempo, Loki, ClickHouse o un SaaS). Es habitual un despliegue en dos capas: un agente por nodo y un *gateway* central que aplica políticas comunes.

**Muestreo.** El *head sampling* decide al inicio de la petición si se guarda: es barato, pero descarta errores raros antes de que ocurran. El *tail sampling* decide en el Collector cuando la traza ha terminado: conserva todos los errores y peticiones lentas y muestrea el tráfico sano, a cambio de memoria y de enrutar todos los *spans* de un mismo `trace-id` a la misma réplica.

## Ejemplo trabajado

Carla instrumenta los seis servicios con los SDK de OTel y la instrumentación automática de HTTP y PostgreSQL, y adopta las convenciones semánticas (`http.route`, `service.version`, `db.system.name`) para que todos los equipos usen los mismos nombres. Los logs pasan a JSON e incluyen `trace_id` y `span_id` de la traza activa.

El checkout recibe 2 000 peticiones por segundo con unos 12 *spans* cada una: 24 000 *spans* por segundo, demasiado para guardarlo todo. Carla compara dos opciones:

- **Head sampling al 5 %:** guarda 1 200 *spans* por segundo, pero pierde el 95 % de las peticiones lentas a pagos.
- **Tail sampling con tres políticas:** todos los errores (0,5 %, 10 peticiones por segundo), todas las peticiones de más de 2 segundos (1 %, 20 por segundo) y el 5 % del resto (98,5 por segundo). En total, 128,5 peticiones por segundo, unos 1 542 *spans*: el 6,4 % del volumen, con el 100 % de los errores y de la cola lenta.

Elige la segunda. Despliega un agente por nodo que reenvía al *gateway* con un *load balancing exporter* por `trace-id`, y en el *gateway* aplica `memory_limiter`, redacción de tarjetas y tokens, `tail_sampling` y `batch`. Además, añade *exemplars* al histograma de latencia: desde un punto del p99 se salta directamente a una traza real. La siguiente vez que pagos se ralentiza, la guardia ve el pico, abre el *exemplar*, identifica el *span* del proveedor antifraude y filtra los logs por su `trace_id`. Tarda doce minutos en lugar de tres horas.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Logs en texto plano sin `trace_id` | Imposible correlacionar un error entre servicios | Logs JSON con el contexto de la traza activa |
| Medir latencia con medias | La cola lenta queda oculta | Histogram y percentiles p95 y p99 |
| Cada servicio exporta directo al proveedor | Claves repartidas, sin redacción ni reintentos comunes | Collector central con políticas compartidas |
| Solo head sampling en tráfico alto | Se pierden los errores raros | Tail sampling que conserva errores y lentitud |
| Nombres de atributos inventados por cada equipo | Consultas imposibles de reutilizar | Convenciones semánticas de OTel |

## Criterio profesional

Instrumenta pensando en las preguntas que todavía no sabes que harás. Eso significa propagar contexto en todos los saltos, incluidas las colas, y correlacionar las señales entre sí: una métrica que no lleva a una traza, o una traza que no lleva a sus logs, es un callejón sin salida.

Centraliza en el Collector todo lo que sea política: redacción de datos sensibles, muestreo, reintentos y destino. Así cambiar de proveedor o endurecer la privacidad es un cambio de configuración, no un despliegue en cada servicio.

Trata el coste de la telemetría como una decisión de diseño. Guarda todo lo que explica fallos y muestrea lo que es repetitivo. Y vigila la madurez de lo que adoptas: los perfiles están en alfa y las convenciones semánticas de IA generativa siguen en desarrollo, así que fija versiones y revisa los cambios antes de actualizar.

## Checklist

- [ ] Todos los servicios propagan `traceparent`, también a través de colas.
- [ ] Los logs son JSON e incluyen `trace_id` y `span_id`.
- [ ] La latencia se mide con histogramas y se consulta por percentiles.
- [ ] La telemetría pasa por un Collector con redacción, muestreo y lotes.
- [ ] Los atributos siguen las convenciones semánticas de OpenTelemetry.

:::callout[Idea clave]{type="key"}
La observabilidad no consiste en guardar más datos, sino en poder responder preguntas nuevas: propaga el contexto en cada salto, correlaciona métricas, trazas y logs, mide la latencia por percentiles y centraliza en el Collector la redacción y el muestreo.
:::
