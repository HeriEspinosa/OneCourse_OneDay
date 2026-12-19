---
title: Modelos de salud de cuenta, señales de churn, GRR y NRR
slug: salud-de-cuenta-grr-y-nrr
objective: Diseñar un puntaje de salud con señales tempranas de riesgo y calcular Churn, GRR y NRR sobre cohortes instaladas.
minutes: 50
---

## Indicadores adelantados frente a indicadores rezagados

Un correo de cancelación a treinta días del vencimiento o una encuesta NPS negativa al mes once son **indicadores rezagados**: describen un daño que ocurrió meses atrás, cuando el presupuesto ya se reasignó a otro proveedor. En Customer Success gestionas la cartera mediante **indicadores adelantados** (*leading indicators*) que avisan con 60 a 120 días de anticipación:

- **Caída de adopción y profundidad:** descenso sostenido en licencias activas frente a contratadas (por ejemplo, menos del 60 % de utilización), retroceso en los flujos que entregan valor real o uso limitado a funciones básicas.
- **Pérdida de patrocinio:** renuncia o cambio de rol del campeón interno, ausencia reiterada del patrocinador ejecutivo en revisiones, fusiones o recortes presupuestarios.
- **Fricción de soporte y producto:** acumulación de incidencias críticas (P1/P2) sin resolver, incumplimientos de SLA, escalamientos repetidos o integraciones bloqueadas.
- **Desconexión operativa:** cancelación sistemática de reuniones de seguimiento o falta de vínculo entre el producto y las prioridades trimestrales actuales del cliente.

## Construir un puntaje de salud sin cuentas «sandía»

Un **Customer Health Score** (escala 0–100 o semáforo Verde/Ámbar/Rojo) combina dimensiones ponderadas según su correlación histórica con la renovación —por ejemplo: adopción (35 %), logro de valor (25 %), patrocinio ejecutivo (20 %) y fricción de soporte (20 %)—, pero siempre necesita **reglas de veto (*overrides*)**. Sin reglas de veto aparecen las **cuentas sandía**: verdes por fuera (muchos accesos diarios de usuarios operativos) y rojas por dentro (el VP patrocinador renunció y hay dos incidencias P1 abiertas).

- ✗ **Confiar solo en el pulso subjetivo del CSM o en encuestas NPS:** el optimismo del gestor y la satisfacción de usuarios sin poder de compra maquillan riesgos ejecutivos reales.
- ✗ **Promediar señales sin vetos:** permitir que un 95 en uso compense un 0 en patrocinio ejecutivo oculta la cancelación hasta la semana previa al vencimiento.
- ✓ **Calibrar el modelo cada semestre y atarlo a playbooks:** auditar qué señales predijeron el churn real pasado y disparar acciones automáticas con dueño y plazo ante cada alerta ámbar o roja.

## Churn de logos, GRR y NRR: disciplina financiera de cohortes

Todas las métricas financieras de retención se calculan **exclusivamente sobre la cohorte de clientes activos al inicio del periodo**. El ARR o los clientes nuevos firmados durante el periodo nunca entran en el cálculo.

| Métrica | Fórmula sobre la cohorte inicial | Techo | Qué diagnostica | Referencia SaaS B2B |
|---|---|---|---|---|
| **Logo Churn** | `Cuentas canceladas / Cuentas iniciales × 100` | 100 % | Amplitud de pérdida de clientes (ignora el tamaño del contrato) | <5–10 % anual (enterprise <5 %) |
| **Gross Revenue Churn** | `(Contracción + Cancelación) / ARR inicial × 100` | 100 % | Fuga bruta de ingresos base antes de expansiones (`100 % − GRR`) | <5–15 % anual |
| **GRR** | `(ARR inicial − Contracción − Cancelación) / ARR inicial × 100` | **100 %** | Durabilidad pura del ingreso base sin ayuda de *upsells* | 85–95 %+ |
| **NRR** | `(ARR inicial + Expansión − Contracción − Cancelación) / ARR inicial × 100` | Sin techo | Crecimiento neto de la base instalada (*net negative churn* si >100 %) | 105–120 %+ |

Leer **NRR sin GRR** es una trampa frecuente: un NRR del 115 % puede ocultar un GRR cayendo al 80 % si un puñado de cuentas grandes expande licencias mientras el resto de la base abandona. Cuando el presupuesto de expansión se frena, esa cartera expone de golpe su debilidad estructural.

:::callout[Nunca mezcles ARR nuevo en GRR ni en NRR]{type="warning"}
Sumar ventas nuevas al numerador transforma una métrica de retención de cohorte en crecimiento total y encubre si la base instalada pierde ingresos cada trimestre.
:::
