---
title: Alertas por burn rate y las Cuatro Señales Doradas
slug: alertas-y-golden-signals
objective: Implementar un evaluador de alertas multi-ventana por burn rate sobre las Cuatro Señales Doradas normalizando la cardinalidad.
minutes: 45
---

## Las Cuatro Señales Doradas

Si solo pudieras medir cuatro métricas de un servicio orientado a usuarios, el manual de SRE recomienda las **Cuatro Señales Doradas** (*Four Golden Signals*):

| Señal | Qué mide | Detalle crítico en producción |
|---|---|---|
| **Latencia** | Tiempo que tarda en responder una petición | Separa latencia de respuestas exitosas y fallidas (un 500 rápido distorsiona la cola); usa p95 y p99 |
| **Tráfico** | Demanda real sobre el sistema | Peticiones/s HTTP, mensajes/s en cola o consultas/s; sin tráfico, los ratios de error generan falsas páginas |
| **Errores** | Tasa de fallos explícitos e implícitos | Incluye HTTP 5xx y errores lógicos (p. ej. HTTP 200 con cuerpo vacío o *timeout* interno) |
| **Saturación** | Qué tan lleno está el recurso más restringido | Pool de conexiones a DB, cola de workers, RAM o CPU; anticipa la degradación antes de que suban los errores |

## Alertar sobre síntomas, no sobre causas

Despertar a una persona a las 3:00 AM porque un pod tiene 85 % de CPU mientras los usuarios no notan impacto genera **fatiga de alertas** (*alert fatigue*): el equipo termina silenciando canales críticos. La regla SRE distingue dos severidades:

- **Page (aviso urgente):** reservada a **síntomas visibles por el usuario** que queman el presupuesto de error a ritmo peligroso y exigen intervención humana inmediata.
- **Ticket (revisión en horario laboral):** para **causas preventivas** o degradaciones lentas (saturación sostenida ≥ 85 %, disco creciendo o quema lenta del SLO).

## Alertas multi-ventana por burn rate

Disparar una página cuando el error supera un umbral estático durante 5 minutos provoca falsas alarmas ante microcortes; usar una única ventana larga (6 h) detecta tarde y mantiene la alerta encendida horas después de haber mitigado el fallo.

El patrón **multi-ventana y multi-burn-rate** exige que **ambas** ventanas —una larga y una corta en proporción típica 12:1— superen el mismo umbral de *burn rate* simultáneamente:

| Severidad | Ventana larga | Ventana corta | Burn rate mínimo | Presupuesto consumido |
|---|---|---|---|---|
| **Page** (quema rápida) | 1 hora | 5 minutos | ≥ 14,4× | 2 % en 1 h |
| **Page** (quema sostenida) | 6 horas | 30 minutos | ≥ 6× | 5 % en 6 h |
| **Ticket** (quema lenta) | 3 días | 6 horas | ≥ 1× | 10 % en 3 d |

Exigir la ventana corta asegura un **reset rápido**: en cuanto el *rollback* estabiliza los últimos 5 minutos, la alerta se apaga sin esperar a que limpie la ventana de 1 hora o 6 horas.

## Control de cardinalidad en etiquetas

En bases de series temporales (Prometheus, Mimir, VictoriaMetrics), cada combinación única de etiquetas crea una serie distinta en memoria. Incluir valores sin cota —IDs numéricos, UUIDs, correos o *query strings*— en `http.route` provoca una **explosión de cardinalidad** que agota la RAM del colector y dispara el coste de almacenamiento.

```text
✗ http.route="/v2/orders/48291/items/550e8400-e29b-41d4-a716-446655440000?debug=1"
✓ http.route="/v2/orders/:id/items/:id"
```

Normaliza las rutas a plantillas de baja cardinalidad en el middleware o en el Collector, descartando parámetros de consulta y conservando segmentos estáticos como `/v2/orders`.

## Antipatrones frecuentes

- ✗ Enviar página a las 3:00 AM por CPU alta sin caída de SLI → ✓ Reservar *page* para *burn rate* sobre el SLO y enviar saturación a *ticket*.
- ✗ Etiquetar métricas con `user_id` o `order_id` → ✓ Mantener alta cardinalidad solo en trazas y logs, nunca en métricas.

:::callout[Cada página debe tener un runbook]{type="tip"}
Si una alerta urgente no tiene una acción humana inmediata documentada en un *runbook*, degrádala a *ticket* o elimínala: el silencio de un sistema bien calibrado protege la respuesta en incidentes reales.
:::
