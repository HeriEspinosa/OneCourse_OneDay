---
title: Plan de medición, taxonomía de eventos y Estrella del Norte
slug: eventos-y-estrella-del-norte
objective: Diseñar una taxonomía de eventos consistente, definir una métrica Estrella del Norte con sus impulsores y descartar métricas vanidosas.
minutes: 50
---

## Situación real

Carla acaba de entrar como *product manager* en Planora, un SaaS de planificación de proyectos con 4 000 cuentas de pago. En su primera revisión trimestral, el tablero ejecutivo celebra «85 000 usuarios registrados» y «2,3 millones de clics este mes». Cuando pregunta cuántos equipos crearon un proyecto la semana pasada, nadie lo sabe: la app web registra `CreateProject`, la móvil `project_new_btn_tap` y la integración con Slack no registra nada. Un rediseño reciente cambió los identificadores de los botones y rompió la mitad de los gráficos. El equipo discute opiniones porque no tiene datos en los que confiar.

## El concepto

**Plan de medición** (*tracking plan*). Es el contrato versionado de la telemetría: qué eventos existen, qué propiedades tipadas lleva cada uno, qué identificadores adjunta (`user_id`, `account_id`) y quién responde por su calidad. Da igual que los eventos vayan a una herramienta de analítica de producto (PostHog, Amplitude, Mixpanel) o directamente al almacén de datos (*warehouse-native*): sin contrato, los datos se degradan en semanas.

**Taxonomía Objeto + Acción.** El estándar más extendido nombra cada evento con un objeto de dominio y una acción en pasado, en minúsculas y `snake_case`: `workspace_created`, `report_exported`, `invoice_paid`. El nombre describe un **hecho de negocio**; lo que varía (formato, plataforma, plan) va en **propiedades**.

```json
{
  "event": "report_exported",
  "user_id": "usr_9182",
  "account_id": "acc_401",
  "occurred_at": "2026-11-18T14:22:09Z",
  "properties": { "format": "csv", "row_count": 1420, "platform": "web", "plan_tier": "pro" }
}
```

**Métrica Estrella del Norte** (*North Star Metric*). Un único indicador que resume el **valor principal que recibe el cliente**, anticipa ingresos sostenibles y responde al trabajo del equipo de producto. Los ingresos (MRR o ARR) son un indicador **rezagado**: reaccionan meses después de que la experiencia empeore.

| Tipo de producto | Estrella del Norte | Impulsores | *Guardrails* |
|---|---|---|---|
| SaaS colaborativo B2B | Equipos semanales con ≥3 documentos compartidos | Activación de equipos, invitaciones aceptadas, frecuencia semanal | Latencia de carga, errores al guardar |
| *Marketplace* de reservas | Noches reservadas y completadas | Búsquedas con oferta, conversión a reserva, repetición | Cancelaciones, reembolsos, quejas |
| Plataforma de analítica | Consultas semanales vistas por ≥2 personas | Fuentes conectadas, tiempo al primer panel, consultas compartidas | Tiempo de consulta p95, incidencias de datos |

La Estrella del Norte se descompone en tres o cuatro **impulsores** accionables —amplitud (cuántos), profundidad (cuánto valor), frecuencia (cada cuánto) y eficiencia (cuánta fricción)— y se acompaña de **métricas *guardrail*** que impiden optimizar el número a costa del negocio (ley de Goodhart: cuando una medida se convierte en objetivo, deja de ser buena medida).

**Métricas vanidosas frente a accionables.** Una métrica vanidosa sube aunque el producto empeore y no indica qué cambiar mañana: usuarios registrados acumulados, páginas vistas, descargas. Una métrica accionable está **normalizada** (dividida entre una base), **acotada en el tiempo** y ligada a una **palanca** concreta: tasa de activación por cohorte semanal, porcentaje de usuarios que completan el flujo clave en D7.

## Ejemplo trabajado

Carla dedica dos semanas a ordenar la medición:

1. **Preguntas antes que eventos.** Reúne a producto, ventas y soporte y acuerda cinco preguntas de negocio: ¿cuántos equipos obtienen valor cada semana?, ¿dónde abandonan los nuevos?, ¿qué funciones predicen la renovación?, ¿qué cuentas están en riesgo?, ¿funciona la integración con Slack?
2. **Doce eventos de dominio.** Solo instrumenta lo que responde a esas preguntas: `account_created`, `project_created`, `task_assigned`, `teammate_invited`, `invitation_accepted`, `report_exported`, entre otros. Unifica web, móvil y Slack con la propiedad `platform` en lugar de tres nombres distintos.
3. **Contrato tipado.** Cada evento se define en un esquema JSON validado en CI: `row_count` es entero, `plan_tier` solo admite `free`, `pro` o `business`. Un evento que no cumple se rechaza antes de llegar a analítica.
4. **Estrella del Norte.** Propone «equipos activos semanales»: cuentas con al menos tres personas que asignaron o completaron tareas en la semana. Comprueba con datos históricos que las cuentas que lo cumplen cuatro semanas seguidas renuevan un 91 % frente al 54 % del resto.
5. **Impulsores y *guardrails*.** Impulsores: invitaciones aceptadas en los primeros 7 días, proyectos con tareas asignadas y frecuencia semanal. *Guardrails*: tiempo de carga p95 y tasa de bajas de notificaciones.

El tablero ejecutivo cambia: los «85 000 registrados» pasan a un anexo y la primera línea muestra 1 870 equipos activos semanales, con su tendencia por cohorte.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Incrustar valores en el nombre (`export_csv_clicked_mobile`) | Multiplica eventos e impide sumar exportaciones totales | Un evento `report_exported` con propiedades `format` y `platform` |
| Medir cada clic de interfaz | Genera ruido caro y se rompe con cada rediseño | Medir hitos de dominio con significado de negocio |
| Tipos inconsistentes entre plataformas | `"49.00"` en web y `4900` en móvil rompen las agregaciones | Esquema tipado y validación en CI |
| Elegir los ingresos como Estrella del Norte | Reaccionan tarde y no guían iteraciones semanales | Un indicador adelantado de valor entregado |
| Estrella del Norte sin *guardrails* | El equipo la infla con tácticas que dañan el producto | Acompañarla de métricas que vigilen el coste |
| Plan de medición sin responsable | Nadie corrige los eventos rotos | Un responsable por evento y revisión en cada cambio |

## Criterio profesional

Un buen equipo de producto mide para decidir, no para acumular datos. Empieza por las preguntas de negocio, instrumenta pocos eventos con nombres estables y trata el plan de medición como código: versionado, revisado y validado antes de desplegar. Elige una Estrella del Norte que el equipo pueda mover cada semana y que, con datos, prediga la retención o los ingresos; si no puede demostrarlo, es una hipótesis y así la presenta. Nunca la publica sin *guardrails*, porque sabe que cualquier número convertido en objetivo acaba manipulado. Y antes de llevar un indicador a la dirección, se pregunta qué decisión cambiaría si cayera un 15 %; si la respuesta es «ninguna», no merece estar en el tablero.

## Checklist

- [ ] Los eventos responden a preguntas de negocio acordadas por escrito.
- [ ] Todos siguen la convención Objeto + Acción en pasado y `snake_case`.
- [ ] Lo que varía va en propiedades tipadas, no en el nombre del evento.
- [ ] El esquema de eventos se valida en CI y cada evento tiene responsable.
- [ ] La Estrella del Norte refleja valor recibido y se ha contrastado con la retención.
- [ ] Tiene tres o cuatro impulsores accionables y al menos un *guardrail*.
- [ ] El tablero ejecutivo no muestra métricas vanidosas sin normalizar.

:::callout[Idea clave]{type="key"}
Mide hechos de negocio con nombres estables y propiedades tipadas, y elige una Estrella del Norte que refleje el valor que recibe el cliente. Acompáñala de impulsores que el equipo pueda mover y de *guardrails* que impidan inflarla.
:::
