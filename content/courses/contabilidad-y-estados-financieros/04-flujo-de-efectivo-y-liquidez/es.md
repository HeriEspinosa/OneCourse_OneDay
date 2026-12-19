---
title: Estado de flujo de efectivo y diagnóstico de liquidez
slug: flujo-de-efectivo-y-liquidez
objective: Diagnosticar crisis de liquidez en empresas rentables conciliando utilidad neta con flujo de efectivo operativo.
minutes: 45
---

## Cómo se conectan los tres estados financieros

La utilidad neta del Estado de Resultados cierra en las utilidades retenidas del Balance General, pero no explica por qué subió o bajó tu cuenta bancaria. Esa pieza faltante es el **Estado de Flujo de Efectivo** (NIC 7 / IAS 7 y ASC 230), que clasifica cada entrada y salida real de dinero en tres bloques:

- **Operación (CFO):** efectivo generado o consumido por el negocio principal (cobros a clientes, pagos a proveedores, nómina, impuestos).
- **Inversión (CFI):** compra o venta de activos de largo plazo (maquinaria, software capitalizado, adquisiciones).
- **Financiamiento (CFF):** emisión o pago de deuda, aportaciones de capital y dividendos.

## Método indirecto y la regla de signos

Casi todas las empresas presentan el **CFO** mediante el **método indirecto**, partiendo de la utilidad contable para añadir partidas sin salida de efectivo (como depreciación) y ajustar los cambios en capital de trabajo operativo:

| Movimiento en Balance | Efecto en Efectivo | Lógica intuitiva |
|---|---|---|
| Activo operativo sube (CxC o Inventario ↑) | **Salida (−)** | Vendiste sin cobrar aún o compraste mercancía que sigue en bodega |
| Activo operativo baja (CxC o Inventario ↓) | **Entrada (+)** | Cobraste facturas viejas o vendiste inventario ya pagado |
| Pasivo operativo sube (CxP o Ingresos diferidos ↑) | **Entrada (+)** | Proveedores o clientes anticipados financiaron tu operación |
| Pasivo operativo baja (CxP ↓) | **Salida (−)** | Saldaste facturas pendientes con dinero del banco |

Como referencia técnica vigente en la transición a **NIIF 18** (obligatoria desde enero de 2027), las enmiendas a NIC 7 estandarizan el punto de partida del método indirecto en la **utilidad operativa (EBIT)** y eliminan ambigüedades al clasificar intereses y dividendos.

## La paradoja del crecimiento rentable sin caja

Una empresa puede duplicar ventas y mostrar utilidades récord mientras se acerca a la insolvencia. Observa esta conciliación real de una distribuidora que crece rápido cobrando a 90 días y comprando inventario al contado:

| Concepto | Monto (USD) |
|---|---|
| Utilidad neta | +420 000 |
| (+) Depreciación y amortización | +180 000 |
| (−) Aumento de Cuentas por Cobrar (ΔCxC) | −680 000 |
| (−) Aumento de Inventario (ΔInventario) | −260 000 |
| (+) Aumento de Cuentas por Pagar (ΔCxP) | +40 000 |
| **= Flujo de efectivo operativo (CFO)** | **−300 000** |
| (−) Inversiones de capital (CapEx) | −95 000 |
| **= Flujo de caja libre (FCF)** | **−395 000** |

Aunque el Estado de Resultados reporta **+420 000 USD**, la operación consumió **300 000 USD** de efectivo porque clientes e inventario absorbieron 940 000 USD.

### Antipatrones frecuentes

- ✗ **Financiar desfases recurrentes de capital de trabajo con deuda de corto plazo cara sin corregir DSO/DPO:** cada nuevo mes de crecimiento agrava el hoyo de liquidez. ✓ Renegociar plazos de cobro y pago junto con líneas revolventes específicas para cuentas por cobrar.
- ✗ **Medir desempeño comercial solo por ventas facturadas:** incentiva vender a clientes morosos o con plazos impagables. ✓ Alinear incentivos comerciales con cobranza efectiva y vigilar el pronóstico móvil de 13 semanas.

:::callout[Regla de oro de liquidez]{type="warning"}
Las empresas rara vez quiebran por falta de utilidades contables en un trimestre; quiebran el día en que el banco no cubre la nómina ni los impuestos. Revisa el **CFO** y el **FCF** antes de celebrar un salto de ventas.
:::

En la simulación asumirás el rol de controller financiero para rescatar a una distribuidora rentable al borde de quedarse sin caja.
