---
title: Gestión de renovaciones y previsión de ARR
slug: renovaciones-y-prevision-de-arr
objective: Gestionar la cartera de renovaciones con estados basados en evidencia y calcular una previsión ponderada de GRR y NRR con su escenario pesimista.
minutes: 50
---

## Situación real

Noemí dirige Customer Success en Rutamed, un SaaS de gestión para clínicas. El último día del trimestre, la directora financiera descubre que tres renovaciones «seguras» no se han firmado: en una, el cliente había avisado de la cancelación dentro del plazo de preaviso de 60 días y nadie lo vio; en otra, compras exige una rebaja del 15 %; la tercera ni siquiera tiene interlocutor. La previsión de GRR del 94 % se queda en el 83 %. El consejo pregunta cómo es posible que nadie lo anticipara. La respuesta es incómoda: las renovaciones se gestionaban «de memoria», sin calendario ni criterios.

## El concepto

**La renovación empieza 120 días antes.** Un proceso profesional tiene un calendario fijo por cuenta:

- **Día −120:** revisión interna de salud, valor entregado, riesgos y cláusulas del contrato (preaviso, renovación automática, actualización de precio).
- **Día −90:** conversación de valor con el comprador económico y confirmación de quién firma y qué proceso de compras sigue.
- **Día −60:** propuesta formal; si hay cambio de precio, justificado con valor.
- **Día −30:** negociación final y firma.

**Estados basados en evidencia.** Cada renovación del trimestre se clasifica con criterios objetivos, no con optimismo:

| Estado | Evidencia mínima | Probabilidad orientativa |
|---|---|---|
| Comprometida | Acuerdo verbal del comprador económico y propuesta aceptada | 100 % |
| Probable | Salud verde, patrocinador activo, sin objeciones abiertas | 80 % |
| En riesgo | Patrocinador nuevo o ausente, salud ámbar o roja, petición de rebaja | 40 % |
| Perdida | Aviso de cancelación o decisión de cambiar de proveedor | 0 % |

**Previsión ponderada.** Con esas probabilidades se estima el resultado esperado:

> GRR previsto = Σ probabilidad × (ARR − contracción) ÷ ARR que renueva × 100
>
> NRR previsto = Σ probabilidad × (ARR − contracción + expansión) ÷ ARR que renueva × 100

Se acompaña siempre de un **escenario pesimista** (solo renuevan las comprometidas) y de la lista de cuentas en riesgo ordenada por ARR, que indica dónde invertir el tiempo.

**Precio y contrato.** Las subidas de precio se pactan en el contrato (indexación o porcentaje máximo) y se justifican con valor, no se anuncian por sorpresa. Los contratos plurianuales dan estabilidad a cambio de condiciones. Las cláusulas de renovación automática ayudan, pero no sustituyen la conversación de valor: un cliente descontento cancela igual, o no renueva al vencer el periodo.

## Ejemplo trabajado

Noemí monta una revisión semanal de renovaciones con las cinco cuentas del siguiente trimestre (350 000 € de ARR):

| Cuenta | ARR | Estado | Contracción | Expansión |
|---|---|---|---|---|
| Clínica Norte | 120 000 | En riesgo | 0 | 0 |
| Grupo Vega | 80 000 | Comprometida | 0 | 20 000 |
| Logística Sur | 60 000 | Probable | 10 000 | 0 |
| Farmacias Luz | 40 000 | Perdida | 0 | 0 |
| Hotel Mar | 50 000 | En riesgo | 0 | 5 000 |

- **GRR previsto:** (0,4 × 120 000 + 80 000 + 0,8 × 50 000 + 0 + 0,4 × 50 000) ÷ 350 000 = 188 000 ÷ 350 000 ≈ **53,7 %**.
- **NRR previsto:** sumando la expansión ponderada (20 000 + 0,4 × 5 000) → 210 000 ÷ 350 000 = **60 %**.
- **Pesimista:** solo Grupo Vega → 80 000 ÷ 350 000 ≈ **22,9 %**.
- **ARR en riesgo:** 210 000 €. Prioridad: Clínica Norte y después Hotel Mar.

Las cifras alarman, y ese es su valor: con 120 días de margen, Noemí asigna a su CSM más experimentado a Clínica Norte, implica a la dirección en Hotel Mar y revisa por qué Farmacias Luz avisó sin que nadie reaccionara. Al final del trimestre siguiente, la desviación entre previsión y realidad baja de 11 puntos a 2.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Empezar la renovación el último mes | No hay tiempo para corregir el valor | Calendario desde el día −120 |
| Clasificar por intuición del CSM | El optimismo infla la previsión | Criterios de estado con evidencia |
| No vigilar plazos de preaviso | Cancelaciones que llegan sin aviso interno | Registrar cláusulas y fechas en el CRM |
| Dar solo una cifra de previsión | Se oculta el rango de riesgo | Previsión ponderada y escenario pesimista |
| Subir el precio por sorpresa | Provoca rechazo y negociaciones duras | Cláusulas pactadas y justificación con valor |
| Confiar en la renovación automática | El cliente descontento se va al vencer | Conversación de valor en cada ciclo |

## Criterio profesional

Quien gestiona renovaciones con criterio trata la cartera como una previsión financiera, no como una lista de deseos. Empieza 120 días antes, conoce las cláusulas de cada contrato y clasifica cada cuenta con evidencias. Presenta la previsión ponderada junto al escenario pesimista para que finanzas entienda el rango real. Usa la lista de cuentas en riesgo para decidir dónde poner a las mejores personas, y negocia el precio apoyándose en el valor demostrado. Y revisa cada trimestre la desviación entre previsión y resultado para mejorar sus criterios.

## Checklist

- [ ] Cada renovación tiene calendario desde el día −120.
- [ ] Las cláusulas de preaviso, renovación automática y precio están en el CRM.
- [ ] El estado de cada renovación se basa en evidencias objetivas.
- [ ] Calculo GRR y NRR previstos ponderados por probabilidad.
- [ ] Presento siempre el escenario pesimista.
- [ ] Ordeno las cuentas en riesgo por ARR para priorizar.
- [ ] Comparo cada trimestre la previsión con el resultado real.

:::callout[Idea clave]{type="key"}
Las renovaciones se gestionan como una previsión: calendario desde 120 días antes, estados basados en evidencia, una cifra ponderada con su escenario pesimista y una lista de cuentas en riesgo que indica dónde actuar primero.
:::
