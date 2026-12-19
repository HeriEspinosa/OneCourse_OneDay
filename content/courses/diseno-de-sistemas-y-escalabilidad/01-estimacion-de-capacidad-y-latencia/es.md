---
title: Estimación de capacidad y latencia de cola
slug: estimacion-de-capacidad-y-latencia
objective: Calcular QPS promedio y pico, almacenamiento anual, ancho de banda en Mbps y amplificación de latencia P99 en fan-out.
minutes: 50
---

## Cálculos de capacidad antes de escribir código

Estimar capacidad te revela en cinco minutos si una carga cabe en un solo nodo PostgreSQL o exige caché multinivel y particionado. Fija siempre unidades decimales explícitas (`1 KB = 1 000 B`, `1 GB = 1 000 000 KB`, `1 byte = 8 bits`, `1 Mbps = 1 000 kbps`) y `86 400` segundos por día:

- **QPS promedio:** `(DAU × peticiones/usuario/día) ÷ 86 400`.
- **QPS pico:** `QPS promedio × factor de pico` (`2×–5×` en tráfico diario; `>20×` en lanzamientos).
- **Ancho de banda (Mbps):** `QPS × tamaño de respuesta (KB) × 8 ÷ 1 000`.
- **Almacenamiento anual (GB):** `(escrituras/día × KB × 365 × replicación) ÷ 1 000 000`.

Ejemplo: con `1 728 000` DAU, `10` peticiones/día, pico `3×` y respuestas de `25 KB`, obtienes `200` QPS promedio, `600` QPS pico y `600 × 25 × 8 ÷ 1 000 = 120 Mbps` de salida. Con `2 millones` de escrituras diarias de `4 KB` y replicación `3×`, necesitas `2 × 4 × 365 × 3 = 8 760 GB` brutos al año antes de índices y WAL.

## Órdenes de magnitud de latencia

| Operación | Latencia típica | Impacto arquitectónico |
|---|---|---|
| Lectura en RAM | ~100 ns | Caché L1 en proceso casi gratuita |
| Lectura aleatoria SSD NVMe | 50–100 µs | Decenas de miles de IOPS por nodo |
| RPC o Valkey/Redis (misma AZ) | 0,5–1,5 ms | Viable en rutas síncronas con pooling |
| Ida y vuelta entre AZ (misma región) | 1–2 ms | Permite replicación síncrona Multi-AZ |
| Ida y vuelta intercontinental | 75–90 ms | Exige CDN en el borde y replicación asíncrona |

## Por qué la latencia P99 domina las arquitecturas fan-out

La latencia media oculta los peores tiempos. En un patrón **fan-out** —un agregador que consulta `N` servicios o shards en paralelo y espera a todos— la petición completa termina cuando responde la **rama más lenta**. Si cada servicio independiente excede su P99 con probabilidad `0,01`, la probabilidad de que al menos una rama caiga en la cola lenta es:

> P(cola) = 1 − (1 − 0,01)^N = 1 − 0,99^N

| Llamadas paralelas (`N`) | Peticiones afectadas por P99 |
|---|---|
| `N = 1` | 1,0 % |
| `N = 10` | 9,6 % |
| `N = 50` | 39,5 % |
| `N = 100` | 63,4 % |

Con `100` llamadas paralelas, el 63,4 % de los usuarios sufre el P99. Mitiga la cola propagando **deadlines** por petición (trazables con W3C `traceparent`), aplicando **hedged requests** —enviar una lectura de respaldo tras superar el P95 únicamente en lecturas idempotentes con tope de 2–5 % de tráfico extra— y agrupando lecturas para reducir el fan-out síncrono.

:::callout[Nunca promedies percentiles]{type="warning"}
Promediar el P99 de ocho pods es matemáticamente inválido. Fusiona siempre los histogramas de latencia (OpenTelemetry o Prometheus) o trazas extremo a extremo para calcular el percentil global real.
:::

- `✗` Dimensionar servidores solo con QPS promedio y vigilar únicamente la latencia media.
- `✓` Presupuestar con QPS pico + margen N+1, medir P95/P99 sobre histogramas y acotar el fan-out síncrono.
