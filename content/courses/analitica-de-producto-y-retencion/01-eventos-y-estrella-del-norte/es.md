---
title: Plan de medición, taxonomía de eventos y Estrella del Norte
slug: eventos-y-estrella-del-norte
objective: Diseñar una taxonomía de eventos consistente, definir una métrica Estrella del Norte con sus impulsores y descartar métricas vanidosas.
minutes: 45
---

## Plan de medición y taxonomía Objeto + Acción

Sin un **plan de medición** (*tracking plan*) versionado, la telemetría se degrada en semanas: dos equipos nombran la misma acción distinto, un rediseño rompe los tableros y nadie confía en los datos. Ya sea que ingieras eventos en herramientas de analítica de producto (PostHog, Amplitude, Mixpanel) o en un modelo *warehouse-native* (Snowplow hacia tu almacén de datos), el contrato mínimo define qué evento existe, qué propiedades tipadas exige, qué identificador de usuario o cuenta adjunta y quién responde por su calidad.

La convención estándar usa el patrón **Objeto + Acción** en pasado, minúsculas y `snake_case` (`workspace_created`, `report_exported`, `invoice_paid`). El nombre del evento describe el hecho de dominio; las **propiedades** aportan el contexto que cambia (`format`, `plan_tier`, `source`).

```json
{
  "event": "report_exported",
  "user_id": "usr_9182",
  "account_id": "acc_401",
  "occurred_at": "2026-11-18T14:22:09Z",
  "properties": {
    "format": "csv",
    "row_count": 1420,
    "plan_tier": "pro"
  }
}
```

- ✗ **Incrustar valores en el nombre:** crear `export_csv_clicked_mobile` y `export_pdf_clicked_desktop` multiplica eventos e impide agrupar exportaciones totales.
- ✗ **Instrumentar cada clic de interfaz:** medir botones sin significado de dominio genera ruido costoso y falla al cambiar la UI.
- ✗ **Tipos inconsistentes:** enviar `amount: "49.00"` desde web y `amount: 4900` desde móvil rompe cualquier agregación aguas abajo.
- ✓ **Eventos de dominio con propiedades tipadas:** registrar `report_exported` con `format`, `platform` y `row_count` como entero validado por esquema antes de producir a analítica.

## La métrica Estrella del Norte y sus impulsores

Una **métrica Estrella del Norte** (*North Star Metric*, NSM) resume en un solo indicador el **valor principal entregado al cliente**, actúa como **indicador adelantado de ingresos sostenibles** y responde al trabajo directo del equipo de producto. Los ingresos totales (ARR o MRR) son un indicador rezagado: reaccionan meses después de degradarse la experiencia y no orientan iteraciones semanales.

| Tipo de producto | Estrella del Norte | Impulsores (*inputs*) | Guardrails (*counter-metrics*) |
|---|---|---|---|
| **SaaS colaborativo B2B** | Equipos semanales con ≥3 documentos compartidos | Activación de equipos, invitaciones aceptadas, frecuencia semanal | Latencia de carga, tasa de error al guardar |
| **Marketplace de reservas** | Noches reservadas y completadas | Búsquedas con oferta disponible, conversión a reserva, repetición | Tasa de cancelación, reembolsos, quejas |
| **Plataforma de analítica** | Consultas semanales vistas por ≥2 miembros | Fuentes conectadas, tiempo al primer tablero, consultas compartidas | Tiempo de consulta p95, incidencias de datos |

Descompón siempre la NSM en tres o cuatro **impulsores accionables** —amplitud (cuántos usuarios), profundidad (cuánto valor por sesión), frecuencia (qué tan seguido) y eficiencia (fricción para llegar)— y acompáñala con **métricas *guardrail*** que eviten optimizar un número a costa del negocio (Ley de Goodhart).

## Detectar métricas vanidosas frente a métricas accionables

Una **métrica vanidosa** sube aunque el producto empeore y nunca dicta qué cambiar mañana. Una **métrica accionable** está normalizada por cohorte o base de usuarios y se vincula con una palanca concreta.

| Métrica vanidosa | Por qué engaña | Alternativa accionable |
|---|---|---|
| **Usuarios registrados acumulados** | Solo puede crecer; oculta si nadie vuelve tras registrarse | Tasa de activación por cohorte semanal |
| **Páginas vistas o clics totales** | Aumentan también cuando la interfaz confunde y obliga a buscar | Tasa de finalización del flujo clave en menos de 2 minutos |
| **Descargas de aplicación** | Mide gasto en adquisición, no valor percibido en el producto | Usuarios retenidos en D7 que completan la acción central |

Aplica tres filtros antes de subir un indicador a un tablero ejecutivo: ¿qué decisión concreta cambia si cae un 15 %?, ¿está dividido entre una base y acotado a una ventana temporal?, ¿refleja valor recibido por el cliente o simple volumen de entrada?

:::callout[Un buen evento sobrevive a un rediseño]{type="key"}
Cuando nombras eventos por hitos de negocio (`checkout_completed`, `teammate_invited`) y no por elementos visuales (`green_cta_clicked`), tus series históricas siguen comparables aunque reescribas todo el frontend o lances una app móvil nueva.
:::
