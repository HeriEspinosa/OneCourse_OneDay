---
title: Ratios de rentabilidad, endeudamiento y análisis DuPont
slug: ratios-de-rentabilidad-y-solvencia
objective: Calcular ROE, ROA, endeudamiento y cobertura de intereses, y descomponer el ROE con DuPont para explicar de dónde viene la rentabilidad.
minutes: 50
---

## Situación real

Valeria es analista de riesgos en un banco. Dos empresas del mismo sector piden un préstamo de 2 millones de euros y ambas presentan una rentabilidad sobre el patrimonio (ROE) del 18 %. El comité quiere aprobar las dos: «Misma rentabilidad, mismo riesgo». Valeria no está de acuerdo. Una gana el 18 % vendiendo con buenos márgenes y poca deuda; la otra lo consigue con márgenes mínimos y un endeudamiento que, ante una subida de tipos, la dejaría sin capacidad de pago. La cifra es la misma; el riesgo, no.

## El concepto

**Rentabilidad.**

| Ratio | Fórmula | Qué responde |
|---|---|---|
| Margen neto | Resultado neto ÷ Ingresos | ¿Cuánto queda de cada euro vendido? |
| ROA (rentabilidad del activo) | Resultado neto ÷ Activo total | ¿Cuánto rinden los recursos de la empresa? |
| ROE (rentabilidad del patrimonio) | Resultado neto ÷ Patrimonio | ¿Cuánto ganan los socios por cada euro invertido? |

Para comparar periodos, conviene usar el activo y el patrimonio **medios** del periodo (media de apertura y cierre).

**Endeudamiento y solvencia.**

| Ratio | Fórmula | Lectura |
|---|---|---|
| Deuda sobre patrimonio | Deuda financiera ÷ Patrimonio | Cuánto se financia con terceros frente a socios |
| Deuda neta sobre EBITDA | (Deuda financiera − Efectivo) ÷ EBITDA | Años de EBITDA para devolver la deuda; muy usado en préstamos |
| Cobertura de intereses | EBIT ÷ Gastos financieros | Cuántas veces cubre el resultado operativo los intereses |
| Multiplicador del patrimonio | Activo total ÷ Patrimonio | Apalancamiento total |

**Análisis DuPont.** Descompone el ROE en tres palancas:

> ROE = Margen neto × Rotación del activo × Multiplicador del patrimonio
>
> ROE = (Resultado ÷ Ingresos) × (Ingresos ÷ Activo) × (Activo ÷ Patrimonio)

- **Margen:** eficiencia y poder de precio.
- **Rotación:** cuántos euros de ventas genera cada euro de activo.
- **Apalancamiento:** cuánto activo se financia con deuda.

Un ROE alto por margen o rotación indica un negocio fuerte; un ROE alto solo por apalancamiento indica más riesgo: si los resultados caen, la deuda sigue ahí.

**Referencias con prudencia.** No existen valores «buenos» universales: una distribuidora vive de la rotación y una empresa de software, del margen. Las ratios se comparan con la propia historia y con empresas del mismo sector. En préstamos son habituales los **compromisos financieros** (*covenants*), por ejemplo una deuda neta sobre EBITDA máxima o una cobertura de intereses mínima.

## Ejemplo trabajado

Valeria descompone el ROE de las dos empresas (en miles de euros):

| | Empresa A | Empresa B |
|---|---|---|
| Ingresos | 10 000 | 20 000 |
| Resultado neto | 900 | 360 |
| Activo total | 7 500 | 8 000 |
| Patrimonio | 5 000 | 2 000 |
| EBIT | 1 300 | 900 |
| Gastos financieros | 100 | 420 |

- **Empresa A:** margen 9 % × rotación 1,33 × multiplicador 1,5 = **ROE 18 %**. Cobertura de intereses: 1 300 ÷ 100 = **13 veces**.
- **Empresa B:** margen 1,8 % × rotación 2,5 × multiplicador 4,0 = **ROE 18 %**. Cobertura de intereses: 900 ÷ 420 ≈ **2,1 veces**.

Valeria simula una subida de los tipos de interés que eleva los gastos financieros de B un 50 %, hasta 630: la cobertura baja a 1,4 veces y el resultado antes de impuestos queda en 270, con muy poco margen ante una caída de ventas. Recomienda aprobar el préstamo a A y ofrecer a B un importe menor, con un compromiso de cobertura mínima de 2,5 veces y un plan para reducir deuda.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Comparar el ROE sin descomponerlo | Oculta si viene del negocio o de la deuda | Aplicar DuPont |
| Comparar ratios entre sectores distintos | Cada modelo tiene márgenes y rotaciones propios | Comparar con pares y con la propia historia |
| Usar saldos de cierre en periodos con mucho crecimiento | Distorsiona ROA y ROE | Usar promedios del periodo |
| Ignorar la cobertura de intereses | Una empresa rentable puede no poder pagar su deuda | Revisar cobertura y deuda neta sobre EBITDA |
| Mirar un solo año | Un año bueno o malo engaña | Analizar al menos tres ejercicios |
| Tratar las ratios como verdades absolutas | Dependen de políticas contables | Leer las notas y ajustar si es necesario |

## Criterio profesional

Quien analiza ratios con criterio las usa para hacer preguntas, no para dar respuestas automáticas. Ante un ROE alto, lo descompone y pregunta si viene del margen, de la rotación o de la deuda. Combina la rentabilidad con la solvencia: la cobertura de intereses y la deuda neta sobre EBITDA dicen si la empresa resistirá un mal año. Compara con empresas del mismo sector y con la propia historia, y prueba escenarios de estrés, como una subida de tipos o una caída de ventas. Y nunca olvida que las ratios salen de los estados financieros: si los datos tienen problemas de devengo o de clasificación, las ratios heredan esos problemas.

## Checklist

- [ ] Calculo margen neto, ROA y ROE con promedios cuando hay crecimiento.
- [ ] Descompongo el ROE en margen, rotación y apalancamiento.
- [ ] Calculo la deuda sobre patrimonio y la deuda neta sobre EBITDA.
- [ ] Calculo la cobertura de intereses con el EBIT.
- [ ] Comparo con empresas del mismo sector y con años anteriores.
- [ ] Pruebo al menos un escenario de estrés.
- [ ] Reviso las notas contables antes de concluir.

:::callout[Idea clave]{type="key"}
Dos empresas con el mismo ROE pueden tener riesgos muy distintos. Descompón el ROE con DuPont en margen, rotación y apalancamiento, y combínalo siempre con la cobertura de intereses y el endeudamiento antes de decidir.
:::
