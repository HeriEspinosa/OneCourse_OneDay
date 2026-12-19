---
title: Velocidad de pipeline, cobertura y rigor de forecast
slug: pipeline-velocidad-y-forecast
objective: Calcular la velocidad y cobertura del pipeline y auditar etapas de venta mediante criterios de salida verificables por el comprador.
minutes: 50
---

## La ecuación de velocidad del pipeline

En operaciones de ingresos (**RevOps**), el volumen bruto de oportunidades dice poco si desconoces a qué ritmo se convierten en ingresos cerrados. La **velocidad del pipeline** mide cuántos ingresos diarios genera tu motor comercial:

```text
Velocidad del pipeline (USD/día) = (Oportunidades × Ticket medio × Tasa de cierre) ÷ Ciclo de venta (días)
```

Multiplicar ese resultado por 30 o 90 estima el ritmo mensual o trimestral de reservas (*bookings*). Lo decisivo es entender cómo interactúan las cuatro palancas:

- **Oportunidades calificadas (N)**: empujar volumen sin filtro suele hundir la tasa de cierre y alargar el ciclo, dejando la velocidad igual o peor.
- **Ticket medio anual (ACV)**: sube mediante empaquetado enterprise, acuerdos plurianuales y casos de uso departamentales, aunque suele exigir ciclos más largos.
- **Tasa de cierre (*win rate*)**: mejora con calificación rigurosa, multithreading y descalificación temprana de cuentas sin evento crítico.
- **Ciclo de venta (días)**: reducir el denominador de 100 a 80 días eleva la velocidad en un 25 % sin sumar un solo prospecto nuevo.

## Cobertura de pipeline y la regla 3×–4×

La **cobertura de pipeline** divide el pipeline abierto calificado con cierre previsto en el periodo entre la cuota restante (`Pipeline abierto ÷ Cuota restante`). Si tu tasa de cierre histórica es del 25 %, la aritmética mínima exige `1 ÷ 0,25 = 4×` de cobertura. En cuentas enterprise cuyo ciclo supera los 90 días —donde casi ningún trato nuevo creado en el trimestre cerrará antes del día 90—, los equipos fijan un objetivo de **3× a 4×** al arrancar el trimestre, ajustándolo al alza cuando el deslizamiento (*slippage*) histórico supera el 20 %.

## Etapas con criterios verificables y categorías de forecast

La principal causa de desviaciones de forecast en enterprise no es la falta de demanda, sino diseñar el CRM alrededor de **acciones del vendedor** en lugar de **evidencias verificables del comprador**:

| Etapa del CRM | ✗ Criterio centrado en el vendedor | ✓ Criterio verificable por el comprador |
|---|---|---|
| **Descubrimiento** | Llamada inicial realizada y notas guardadas | Dolor cuantificado, impacto económico y prioridad confirmados por escrito |
| **Evaluación** | Demo presentada y propuesta enviada por correo | Validación técnica aprobada contra criterios de éxito y campeón confirmado |
| **Alineación ejecutiva** | Reunión solicitada con la dirección financiera | Comprador económico valida ROI, presupuesto y fechas del Mutual Action Plan |
| **Negociación y cierre** | Contrato enviado al contacto principal | Revisión de seguridad aprobada, redlines legales acotados y fecha de firma pactada |

Sobre esa higiene de etapas, el forecast semanal clasifica cada oportunidad en cuatro categorías estrictas:

- **Commit**: criterios de salida cumplidos hasta alineación ejecutiva, seguridad y legal acotados con fecha, y probabilidad histórica ≥ 90 %.
- **Best Case (Upside)**: tracción real y valor validado, pero una dependencia abierta (redline legal o firma de presupuesto) puede empujar el cierre al siguiente trimestre.
- **Pipeline**: oportunidades calificadas aún en evaluación temprana o media sin cierre desbloqueado.
- **Omitted**: cuentas sin respuesta, estancadas más del doble del ciclo medio o fuera del periodo.

:::callout[Un pipeline inflado destruye el forecast]{type="key"}
Mantener vivas oportunidades «zombi» para aparentar cobertura 4× distorsiona la capacidad de contratación, quema horas de ingeniería de preventa y oculta déficits reales de generación de demanda. Una cobertura limpia de 2,8× con criterios verificables del comprador supera siempre a un 5× lleno de tratos de un solo hilo sin próxima acción fechada.
:::
