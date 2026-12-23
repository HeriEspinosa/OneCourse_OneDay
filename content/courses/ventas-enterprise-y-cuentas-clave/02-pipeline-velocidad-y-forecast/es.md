---
title: Velocidad de pipeline, cobertura y rigor de forecast
slug: pipeline-velocidad-y-forecast
objective: Calcular la velocidad y cobertura del pipeline y auditar etapas de venta mediante criterios de salida verificables por el comprador.
minutes: 50
---

## Situación real

Es la semana 4 del trimestre en AtlasGrid. Sonia, directora de ventas, presenta a dirección un forecast de 1,4 millones de USD con «cobertura de 5×». Al final del trimestre se cierran 760.000 USD. En la revisión aparecen las causas: 30 oportunidades llevaban más de 200 días sin avanzar, la etapa «Propuesta enviada» se marcaba en cuanto salía un PDF, y varias oportunidades en *Commit* no tenían ni reunión con el comprador económico. Sonia necesita un pipeline que diga la verdad.

## El concepto

**La velocidad del pipeline.** En operaciones de ingresos (RevOps), el volumen de oportunidades dice poco si no sabes a qué ritmo se convierten en ingresos. La velocidad del pipeline mide cuántos ingresos genera el motor comercial por día:

```text
Velocidad (USD/día) = (Oportunidades × Ticket medio × Tasa de cierre) ÷ Ciclo de venta (días)
```

Multiplicada por 30 o 90, estima el ritmo mensual o trimestral. Las cuatro palancas interactúan:

- **Oportunidades calificadas:** empujar volumen sin filtro suele bajar la tasa de cierre y alargar el ciclo.
- **Ticket medio anual (ACV):** sube con paquetes enterprise, contratos plurianuales o más departamentos, aunque suele alargar el ciclo.
- **Tasa de cierre:** mejora con una calificación rigurosa, el multihilo y la descalificación temprana.
- **Ciclo de venta:** reducirlo de 100 a 80 días sube la velocidad un 25 % sin un solo prospecto nuevo.

**Cobertura de pipeline.** Divide el pipeline abierto calificado con cierre previsto en el periodo entre la cuota restante. Con una tasa de cierre histórica del 25 %, la aritmética mínima es `1 ÷ 0,25 = 4×`. En ventas enterprise con ciclos de más de 90 días, casi ninguna oportunidad creada durante el trimestre cerrará en él, así que los equipos suelen buscar de 3× a 4× al empezar, y más si el deslizamiento histórico de fechas supera el 20 %.

**Etapas con criterios del comprador.** La causa principal de los errores de forecast no es la falta de demanda, sino un CRM organizado alrededor de **lo que hace el vendedor** en lugar de **lo que ha verificado el comprador**:

| Etapa | Criterio del vendedor | Criterio verificable del comprador |
|---|---|---|
| Descubrimiento | Llamada realizada | Dolor cuantificado y prioridad confirmados por escrito |
| Evaluación | Demo hecha y propuesta enviada | Validación técnica aprobada y campeón confirmado |
| Alineación ejecutiva | Reunión solicitada con finanzas | El comprador económico valida retorno, presupuesto y fechas |
| Negociación | Contrato enviado | Seguridad aprobada, cambios legales acotados y fecha de firma pactada |

**Categorías de forecast.**

- **Commit:** criterios cumplidos hasta la alineación ejecutiva, seguridad y legal acotados con fecha. Se espera cerrar al menos el 90 %.
- **Best case:** valor validado, pero una dependencia abierta puede mover el cierre al siguiente trimestre.
- **Pipeline:** oportunidades calificadas en evaluación, sin el cierre desbloqueado.
- **Omitted:** sin respuesta, paradas más del doble del ciclo medio o fuera del periodo.

## Ejemplo trabajado

Sonia rehace el análisis con su equipo.

1. **Velocidad.** 40 oportunidades calificadas, ticket medio de 80.000 USD, tasa de cierre del 25 % y ciclo de 90 días: `40 × 80.000 × 0,25 ÷ 90 ≈ 8.889 USD al día`, unos 800.000 USD por trimestre. El forecast de 1,4 millones era imposible.
2. **Limpieza.** Se pasan a *Omitted* las 30 oportunidades paradas más de 200 días (el doble del ciclo medio). El pipeline baja de 6 a 3 millones.
3. **Cobertura real.** Con una cuota restante de 1,2 millones, la cobertura es `3 ÷ 1,2 = 2,5×`, por debajo de los 4× que exige su tasa de cierre. El déficit queda a la vista y se refuerza la generación de demanda.
4. **Etapas.** Se reescriben los criterios de salida con evidencias del comprador; cuatro oportunidades en *Commit* bajan a *Best case* por no tener acceso al comprador económico.
5. **Palanca elegida.** El equipo se centra en acortar el ciclo con planes de acción mutuos y seguridad en paralelo: 90 a 75 días sube la velocidad un 20 %.

El trimestre siguiente, el forecast de la semana 4 se desvía solo un 8 % del resultado.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Oportunidades «zombi» | Cobertura ficticia | Pasarlas a *Omitted* |
| Etapas basadas en acciones del vendedor | Avance aparente | Criterios verificables del comprador |
| Más volumen sin calificar | Baja la tasa de cierre | Calificación rigurosa |
| Una cobertura objetivo igual para todos | Ignora la tasa de cierre | `1 ÷ tasa de cierre` como mínimo |
| *Commit* sin comprador económico | Sorpresas al cierre | Rebajar a *Best case* |
| Mirar solo el total del pipeline | Oculta el ritmo | Velocidad del pipeline |

## Criterio profesional

Quien dirige un pipeline con criterio mide su velocidad, conoce qué palanca mueve cada resultado y calcula la cobertura a partir de su propia tasa de cierre. Define las etapas con evidencias del comprador, limpia sin miedo las oportunidades paradas y clasifica el forecast con reglas estrictas, aunque el número resultante sea menos cómodo.

## Checklist

- [ ] Se calcula la velocidad del pipeline cada mes.
- [ ] La cobertura se compara con `1 ÷ tasa de cierre`.
- [ ] Las etapas tienen criterios verificables del comprador.
- [ ] Las oportunidades paradas se revisan y se depuran.
- [ ] *Commit* exige acceso al comprador económico.
- [ ] Las dependencias abiertas se reflejan en *Best case*.
- [ ] Se mide el deslizamiento histórico de fechas.
- [ ] Se elige una palanca de velocidad y se mide su efecto.

:::callout[Idea clave]{type="key"}
Un pipeline inflado destruye el forecast. Una cobertura limpia de 2,5× con criterios verificables del comprador vale más que un 5× lleno de oportunidades paradas y de un solo hilo.
:::
