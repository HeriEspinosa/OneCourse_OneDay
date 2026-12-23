---
title: Estimación de capacidad y latencia de cola
slug: estimacion-de-capacidad-y-latencia
objective: Calcular QPS promedio y pico, almacenamiento anual, ancho de banda en Mbps y amplificación de latencia P99 en fan-out.
minutes: 50
---

## Situación real

Una tienda prepara su mayor campaña del año y el equipo discute si hace falta «migrar a microservicios», «shardar la base de datos» o «poner Kafka». Nadie ha hecho un número. Además, la página de producto tiene una latencia media de 120 ms, pero las quejas por lentitud no paran. Te piden decidir, con cálculos de cinco minutos, qué capacidad hace falta realmente y por qué los usuarios sufren una lentitud que la media no muestra.

## El concepto

**Cálculos de capacidad antes de escribir código.** Estimar capacidad revela en minutos si una carga cabe en un solo nodo PostgreSQL o exige caché multinivel y particionado. Se fijan siempre unidades decimales explícitas (`1 KB = 1 000 B`, `1 GB = 1 000 000 KB`, `1 byte = 8 bits`, `1 Mbps = 1 000 kbps`) y `86 400` segundos por día:

- **QPS promedio:** `(usuarios diarios × peticiones por usuario y día) ÷ 86 400`.
- **QPS pico:** `QPS promedio × factor de pico`, entre 2× y 5× en tráfico diario y más de 20× en lanzamientos.
- **Ancho de banda (Mbps):** `QPS × tamaño de respuesta (KB) × 8 ÷ 1 000`.
- **Almacenamiento anual (GB):** `(escrituras por día × KB × 365 × replicación) ÷ 1 000 000`.
- **Concurrencia (ley de Little):** `peticiones en curso = QPS × latencia en segundos`. Sirve para dimensionar pools de conexiones e hilos.

Se dimensiona con el **pico más un margen N+1**, para que el sistema aguante aunque falle un nodo justo en el peor momento.

**Órdenes de magnitud de latencia:**

| Operación | Latencia típica | Impacto arquitectónico |
|---|---|---|
| Lectura en RAM | ~100 ns | Caché en proceso casi gratuita |
| Lectura aleatoria en SSD NVMe | 50–100 µs | Decenas de miles de IOPS por nodo |
| RPC o Valkey/Redis en la misma zona | 0,5–1,5 ms | Viable en rutas síncronas con pooling |
| Ida y vuelta entre zonas de una región | 1–2 ms | Permite replicación síncrona entre zonas |
| Ida y vuelta intercontinental | 75–90 ms | Exige CDN en el borde y replicación asíncrona |

En secuencia, las latencias se suman; en paralelo, manda la rama más lenta.

**Por qué el P99 domina las arquitecturas fan-out.** La latencia media oculta los peores tiempos. En un patrón **fan-out**, un agregador consulta `N` servicios en paralelo y espera a todos, así que la petición termina cuando responde la rama más lenta. Si cada servicio supera su P99 con probabilidad `0,01`, la probabilidad de que al menos una rama caiga en la cola lenta es:

> P(cola) = 1 − 0,99^N

Con `N = 10` es el 9,6 %; con `N = 50`, el 39,5 %, y con `N = 100`, el 63,4 % de las peticiones sufre el P99 de alguna rama. Se mitiga propagando **deadlines** por petición, enviando **peticiones de respaldo** (*hedged requests*) tras superar el P95, solo en lecturas idempotentes y con un tope del 2–5 % de tráfico extra, y reduciendo el fan-out síncrono.

**Nunca se promedian percentiles.** Promediar el P99 de ocho pods es matemáticamente inválido: se fusionan los histogramas de latencia, por ejemplo con OpenTelemetry o Prometheus, y se calcula el percentil sobre la distribución combinada.

## Ejemplo trabajado

**Paso 1. QPS.** Con 1 728 000 usuarios diarios y 10 peticiones por usuario: 17 280 000 ÷ 86 400 = **200 QPS** de media. Con un pico de 3×, **600 QPS**.

**Paso 2. Ancho de banda.** Con respuestas de 25 KB: 600 × 25 × 8 ÷ 1 000 = **120 Mbps** de salida en pico.

**Paso 3. Almacenamiento.** Con 2 millones de escrituras diarias de 4 KB y replicación 3×: 2 × 4 × 365 × 3 = **8 760 GB** brutos al año, antes de índices y WAL.

**Paso 4. Conclusión de capacidad.** 600 QPS caben de sobra en un PostgreSQL bien indexado con réplicas; no hace falta shardar todavía.

**Paso 5. La lentitud oculta.** La página consulta 40 servicios en paralelo: 1 − 0,99⁴⁰ ≈ 33 % de las peticiones sufre un P99. Agrupar llamadas y propagar deadlines reduce las quejas más que cualquier ampliación de servidores.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Dimensionar con el promedio | Caídas en cada pico | Pico más margen N+1 |
| Mezclar unidades | Errores de 8× o 1 000× | Unidades decimales explícitas |
| Vigilar solo la latencia media | Quejas que las métricas no explican | P95 y P99 sobre histogramas |
| Promediar percentiles | P99 global falso | Fusionar histogramas |
| Fan-out síncrono enorme | P99 que crece con cada servicio | Agrupar, deadlines y peticiones de respaldo |
| Reintentos ilimitados | Tormentas de carga | Reintentos acotados con presupuesto |

## Criterio profesional

- **Primero el número, después la arquitectura.** Cinco minutos de cálculo evitan meses de sobreingeniería.
- **Diseña para la cola, no para la media.** Los usuarios viven en el P99.
- **Respeta la física.** Ninguna optimización elimina la latencia intercontinental.
- **Valida con pruebas de carga.** La estimación orienta; la medición confirma.

## Checklist

- [ ] Calculé QPS promedio y pico con 86 400 s/día.
- [ ] Estimé ancho de banda y almacenamiento con unidades decimales.
- [ ] Dimensioné con margen N+1 y comprobé la concurrencia con la ley de Little.
- [ ] Mido P95 y P99 sobre histogramas agregados.
- [ ] Acoté el fan-out síncrono y propago deadlines.
- [ ] Contrasté la estimación con una prueba de carga.

:::callout[Idea clave]{type="key"}
Unos pocos cálculos con unidades claras dicen si una carga cabe en un nodo o exige escalar, y la probabilidad 1 − 0,99^N explica por qué los sistemas con mucho fan-out son lentos aunque la media parezca buena. Se dimensiona para el pico y se diseña para la cola.
:::
