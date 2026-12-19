---
title: OpenTelemetry, señales y trazas distribuidas
slug: opentelemetry-y-trazas
objective: Configurar logs estructurados, métricas y trazas distribuidas con OpenTelemetry Collector y la cabecera W3C traceparent.
minutes: 45
---

## De monitoreo a observabilidad

El monitoreo tradicional responde preguntas prefijadas con umbrales estáticos (*known unknowns*): si un disco pasa del 90 % o un proceso cae, salta una alerta. La **observabilidad** permite diagnosticar fallos inéditos de un sistema distribuido examinando solo sus salidas externas, sin redesplegar código (*unknown unknowns*).

**OpenTelemetry (OTel)**, estándar abierto de la CNCF, unifica APIs, SDKs, convenciones semánticas y el protocolo **OTLP** para instrumentar una sola vez y exportar a cualquier backend sin atarte a un proveedor.

## Las tres señales y cuándo usar cada una

Cada señal responde una pregunta distinta y tiene un perfil de coste diferente:

| Señal | Qué captura | Instrumento clave | Uso principal |
|---|---|---|---|
| **Métricas** | Agregados numéricos en series temporales | Counter, UpDownCounter, Gauge, Histogram | Detectar anomalías baratas y evaluar SLOs |
| **Trazas** | Árbol causal de *spans* entre servicios | Context propagation y atributos de span | Localizar cuellos de botella y fallos entre microservicios |
| **Logs** | Eventos discretos con contexto rico | JSON estructurado con `trace_id` y `span_id` | Inspeccionar el detalle exacto de una excepción |

Los **Counters** solo crecen (peticiones totales); los **UpDownCounters** y **Gauges** miden valores instantáneos (conexiones activas); los **Histograms** registran distribuciones para calcular percentiles como p95 y p99. Nunca uses promedios para latencia: ocultan la cola lenta que sufre un 5 % de tus usuarios. Además, OTel incorpora perfiles continuos (*profiles*) como cuarta señal para bajar de un *span* lento a la línea exacta de CPU o memoria.

## Propagación con W3C Trace Context

Para reconstruir una transacción que cruza puertas de enlace, colas y bases de datos, cada salto propaga la cabecera estándar **W3C Trace Context** `traceparent`:

```http
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
tracestate: rojo=00f067aa0ba902b7,congo=t61rcWkgMzE
```

Sus cuatro campos separados por guiones tienen longitudes fijas en hexadecimal:

- `version` (`00`): versión del formato W3C actual.
- `trace-id` (32 caracteres hex, 16 bytes): identificador global de la petición de extremo a extremo; nunca puede ser todo ceros.
- `parent-id` (16 caracteres hex, 8 bytes): identificador del *span* invocador. Cada servicio crea su propio `span_id` y lo envía como nuevo `parent-id` al siguiente salto.
- `trace-flags` (2 caracteres hex): el bit `01` indica que la traza está marcada para muestreo (`sampled`).

La cabecera complementaria `tracestate` transporta pares clave-valor específicos de cada herramienta de rastreo sin romper la interoperabilidad entre servicios de distintos equipos.

## OpenTelemetry Collector y muestreo

En producción, los servicios envían telemetría por OTLP (gRPC `:4317` o HTTP `:4318`) a un **OpenTelemetry Collector** en lugar de hablar directo con cada backend. Su pipeline encadena **Receivers** (ingesta OTLP), **Processors** (`memory_limiter`, redacción PII, `batch`, muestreo) y **Exporters** (Prometheus/Mimir, Tempo/Jaeger, Loki/ClickHouse).

El muestreo controla el coste en alto tráfico:

- **Head-based sampling:** decide al inicio de la petición si se guarda (p. ej. 5 %). Gasta poca RAM, pero pierde el 95 % de los errores poco frecuentes antes de que ocurran.
- **Tail-based sampling:** decide en el Collector tras completar la traza; conserva el 100 % de errores y peticiones lentas y muestrea tráfico sano. Exige enrutar todos los *spans* del mismo `trace-id` a la misma réplica del Collector.

## Antipatrones frecuentes

- ✗ Escribir logs en texto plano sin `trace_id` ni `span_id` → ✓ Emitir logs JSON correlacionados con la traza activa y añadir *exemplars* en histogramas.
- ✗ Exportar desde cada microservicio directo al SaaS con claves acopladas → ✓ Centralizar redacción, reintentos y lotes en el OTel Collector.
- ✗ Medir latencia con un `Gauge` o una media aritmética → ✓ Registrar un `Histogram` con buckets explícitos o exponenciales.

:::callout[Convenciones semánticas y privacidad]{type="warning"}
Adopta los nombres de las OpenTelemetry Semantic Conventions (`http.route`, `service.version`, `db.system.name`) y aplica procesadores de redacción en el Collector para no filtrar tokens, contraseñas ni datos personales en spans o logs.
:::
