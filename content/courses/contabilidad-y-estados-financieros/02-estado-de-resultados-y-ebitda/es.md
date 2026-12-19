---
title: Estado de resultados, EBIT y límites del EBITDA
slug: estado-de-resultados-y-ebitda
objective: Calcular margen bruto, EBITDA, EBIT y utilidad neta, y evaluar las limitaciones del EBITDA frente a la caja.
minutes: 50
---

## La cascada del Estado de Resultados

El **Estado de Resultados** (Income Statement o P&L) mide el desempeño económico de una empresa durante un periodo (mes, trimestre o año) bajo base de devengo. Cada subtotal responde una pregunta operativa distinta antes de llegar a la **utilidad neta**:

| Línea | Fórmula / Concepto | Ejemplo (USD) | % sobre ingresos |
|---|---|---|---|
| Ingresos netos | Ventas brutas − devoluciones y descuentos | 1 000 000 | 100,0 % |
| (−) COGS / Costo de ventas | Costo directo de producir o adquirir lo vendido | (550 000) | 55,0 % |
| **= Utilidad bruta** | Ingresos netos − COGS | **450 000** | **45,0 %** |
| (−) Gastos operativos sin D&A | Ventas, administración, marketing, I+D | (250 000) | 25,0 % |
| **= EBITDA** | Utilidad antes de intereses, impuestos y D&A | **200 000** | **20,0 %** |
| (−) Depreciación y amortización (D&A) | Desgaste contable de activos fijos e intangibles | (50 000) | 5,0 % |
| **= EBIT (Utilidad operativa)** | EBITDA − D&A | **150 000** | **15,0 %** |
| (−) Intereses netos | Costo financiero de la deuda | (30 000) | 3,0 % |
| **= EBT (Utilidad antes de impuestos)** | EBIT − Intereses | **120 000** | **12,0 %** |
| (−) Impuesto sobre la renta (25 %) | Carga fiscal devengada del periodo | (30 000) | 3,0 % |
| **= Utilidad neta** | Resultado final atribuible al patrimonio | **90 000** | **9,0 %** |

## Por qué se usan EBIT y EBITDA

El **EBIT** aísla la capacidad operativa del negocio antes de la estructura de deuda e impuestos. El **EBITDA** añade la depreciación y amortización (partidas que no implican salida de efectivo en ese periodo) para facilitar comparaciones rápidas entre empresas del mismo sector con distintas políticas de depreciación o antigüedad de activos.

En contabilidad internacional, el EBITDA **no es un subtotal obligatorio** bajo NIIF ni US GAAP. Con la entrada en vigor de **NIIF 18** a partir del 1 de enero de 2027 (en fase de adopción anticipada y preparación durante 2026), la utilidad operativa (**EBIT**) queda estandarizada en el Estado de Resultados y cualquier medida definida por la gerencia como *EBITDA ajustado* debe conciliarse en notas auditadas contra el subtotal NIIF más cercano.

## Los límites reales del EBITDA como aproximación a caja

Tratar el EBITDA como si fuera efectivo disponible es uno de los errores más costosos en análisis financiero. El EBITDA ignora cuatro salidas reales de dinero:

1. **Inversiones de capital (CapEx):** la depreciación no sale hoy del banco, pero reemplazar maquinaria, servidores o flota sí consume efectivo. En sectores intensivos en capital (manufactura, telecomunicaciones, aerolíneas), **EBITDA − CapEx** (o EBIT) refleja mucho mejor la generación económica real.
2. **Cambios en capital de trabajo:** vender a crédito sube el EBITDA hoy aunque el cliente pague en 90 días o el inventario consuma caja.
3. **Intereses reales de la deuda:** una empresa muy endeudada puede presumir un EBITDA sano mientras los intereses absorben su flujo.
4. **Impuestos pagados en efectivo:** el fisco cobra sobre utilidades reales, no sobre EBITDA.

### Antipatrones frecuentes

- ✗ **Usar EBITDA ajustado para ocultar gastos recurrentes** (reestructuraciones repetidas cada año o compensación en acciones) como si fueran extraordinarios. ✓ Revisar siempre la conciliación entre utilidad operativa, EBITDA y flujo de efectivo operativo.
- ✗ **Comparar margen bruto entre modelos distintos sin revisar qué entra en COGS** (soporte o alojamiento cloud en SaaS frente a gastos operativos). ✓ Verificar las notas de política contable antes de comparar múltiplos.

:::callout[Criterio de decisión: cuándo mirar EBIT o Flujo Libre]{type="warning"}
Usa EBITDA solo para comparaciones preliminares entre pares con intensidad de capital similar. Para evaluar solvencia, capacidad de pago de deuda o caja distribuible, exige **EBIT**, **flujo de efectivo operativo** y **flujo de caja libre (FCF = CFO − CapEx)**.
:::

En la práctica calcularás cada eslabón de la cascada del Estado de Resultados y detectarás dónde el EBITDA engaña frente a la liquidez real.
