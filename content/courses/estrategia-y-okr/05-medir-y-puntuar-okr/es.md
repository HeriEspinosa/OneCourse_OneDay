---
title: Medir y puntuar el progreso de los OKR
slug: medir-y-puntuar-okr
objective: Calcular el avance de los Resultados Clave desde la línea base hasta la meta y detectar OKR en riesgo con métricas de contrapeso y niveles de confianza.
minutes: 50
---

## Situación real

Inés es analista de operaciones en Pedidora, una plataforma de pedidos para restaurantes. Cada equipo puntúa sus OKR a su manera: uno divide el valor actual entre la meta, otro marca «70 %» a ojo y un tercero pone 1,0 porque «el proyecto se entregó». Un KR para reducir el tiempo de respuesta de 12 a 4 horas aparece con un 33 % de avance cuando ya se ha mejorado mucho, porque alguien calculó 4 ÷ 12. Y nadie vio que, mientras el KR de pedidos crecía, el coste por pedido superaba el límite acordado. Dirección ya no confía en las cifras.

## El concepto

**El avance se mide desde la línea base.** La fórmula estándar es:

> avance = (valor actual − línea base) ÷ (meta − línea base)

Funciona tanto para métricas que deben subir como para las que deben bajar. Para un KR de 12 a 4 horas con un valor actual de 6: (6 − 12) ÷ (4 − 12) = 0,75. Dividir el valor actual entre la meta da resultados absurdos, sobre todo en métricas que bajan.

**Límites de la puntuación.** Lo habitual es acotar el avance entre 0 y 1: si la métrica empeora, el avance es 0; si se supera la meta, 1. Algunos equipos registran aparte el valor sin acotar para ver cuánto se superó.

**La puntuación del Objetivo** suele ser la media de sus KR. Se interpreta según el tipo:

- **Comprometido:** se espera 1,0. Cualquier valor menor es un incumplimiento que hay que explicar.
- **Aspiracional:** entre 0,6 y 0,7 es un buen resultado; un 1,0 constante sugiere metas poco ambiciosas.

**KR binarios.** Un KR de «sí o no» (por ejemplo, obtener una certificación) solo puede valer 0 o 1. Conviene usarlos poco: no informan del avance.

**Contrapesos.** Cada métrica de contrapeso tiene un límite y una dirección: «no superar» (coste por pedido ≤ 3,20 €) o «no bajar de» (satisfacción ≥ 4,5). Si se incumple, el Objetivo se marca aunque su puntuación sea alta: el avance puede haberse logrado a costa de otra cosa.

**Indicadores adelantados y retrasados.** La retención o los ingresos (**retrasados**) cambian tarde. Acompañarlos de indicadores **adelantados**, como la activación en la primera semana, permite reaccionar dentro del trimestre.

**Confianza.** Además del avance, cada semana el responsable indica la probabilidad de alcanzar la meta (por ejemplo, de 1 a 10). Una confianza baja en la semana 4 es más útil que un avance bajo en la semana 12.

**Calidad del dato.** Cada KR necesita una fuente única, una definición escrita y un responsable. Si la definición cambia a mitad de trimestre, se documenta y se recalcula la línea base.

## Ejemplo trabajado

Inés define una única forma de puntuar y la aplica a un Objetivo aspiracional del equipo de Crecimiento, «que los restaurantes nuevos vendan desde la primera semana»:

| KR | Línea base | Meta | Actual | Avance |
|---|---|---|---|---|
| Restaurantes activos en la semana 1 | 40 % | 60 % | 52 % | (52 − 40) ÷ (60 − 40) = 0,60 |
| Tiempo de respuesta al alta | 12 h | 4 h | 6 h | (6 − 12) ÷ (4 − 12) = 0,75 |
| Satisfacción en el alta (NPS) | 30 | 45 | 27 | Empeora: 0 |

Puntuación del Objetivo: (0,60 + 0,75 + 0) ÷ 3 = **0,45**. El contrapeso «coste por pedido ≤ 3,20 €» está en 3,50 €: incumplido.

Inés lo presenta así: «El Objetivo va por 0,45, por debajo del 0,6 esperado en un aspiracional. El avance en activación se ha logrado con descuentos que elevan el coste por pedido por encima del límite, y la satisfacción ha bajado. Proponemos sustituir los descuentos por un acompañamiento en el alta». Al automatizar el cálculo, todos los equipos usan la misma fórmula y los contrapesos se revisan cada semana.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Dividir el valor actual entre la meta | Ignora la línea base y falla en métricas que bajan | (actual − base) ÷ (meta − base) |
| Puntuar a ojo | Las cifras no son comparables | Una fórmula común y automatizada |
| Puntuar 1,0 por entregar el proyecto | Confunde tarea con impacto | Puntuar la métrica de resultado |
| Ignorar los contrapesos | El avance esconde un daño | Marcar el Objetivo si se incumple uno |
| Solo indicadores retrasados | Se reacciona cuando ya no hay tiempo | Añadir indicadores adelantados |
| Cambiar la definición sin avisar | El avance deja de ser comparable | Documentar y recalcular la línea base |

## Criterio profesional

Quien mide OKR con criterio usa una sola fórmula para toda la organización, basada en la línea base, y la automatiza para evitar errores. Interpreta la puntuación según el tipo de Objetivo y no celebra un 1,0 constante en apuestas ambiciosas. Revisa los contrapesos con la misma atención que el avance. Combina indicadores adelantados y retrasados, y pide cada semana un nivel de confianza. Cuida la calidad del dato con definiciones escritas y responsables. Y presenta las cifras con su contexto: qué ha pasado, por qué y qué se propone cambiar.

## Checklist

- [ ] El avance se calcula desde la línea base.
- [ ] La fórmula funciona en métricas que suben y que bajan.
- [ ] El avance está acotado entre 0 y 1.
- [ ] La puntuación del Objetivo se interpreta según su tipo.
- [ ] Los contrapesos tienen límite y dirección.
- [ ] Un contrapeso incumplido marca el Objetivo.
- [ ] Hay indicadores adelantados junto a los retrasados.
- [ ] Cada KR tiene fuente, definición y responsable.

:::callout[Idea clave]{type="key"}
El avance de un Resultado Clave se mide desde la línea base hasta la meta, con una fórmula común para todos. Una puntuación alta con un contrapeso incumplido no es un éxito.
:::
