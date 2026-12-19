---
title: Causalidad, paradoja de Simpson y sesgos
slug: causalidad-simpson-y-sesgos
objective: Diagnosticar paradojas de Simpson, variables de confusión y sesgos de selección al auditar informes comerciales antes de decidir.
minutes: 45
---

## Correlación no es causalidad: variables de confusión

En datos observacionales, dos variables pueden moverse juntas sin que una cause la otra. El culpable habitual es una **variable de confusión** (`Z`): un factor previo que influye simultáneamente en la exposición (`X`) y en el resultado (`Y`).

Un ejemplo clásico en SaaS: las cuentas que abren tickets de soporte cancelan *menos* que las que nunca contactan soporte. ¿Deberías introducir errores para mejorar la retención? No: la **actividad real del cliente (`Z`)** causa tanto el uso intensivo (donde surgen dudas y tickets) como la renovación. Para aislar el efecto causal real se necesita aleatorización (experimento controlado) o controlar variables previas al tratamiento.

## La paradoja de Simpson en datos agregados

La **paradoja de Simpson** ocurre cuando una tendencia presente en **todos los subgrupos** se invierte por completo al sumar los datos. Surge cuando la variable de confusión desequilibra el reparto de grupos con tasas base distintas.

Compara dos guiones comerciales evaluados sobre 1 200 prospectos cada uno:

| Segmento | Guion nuevo (B) | Guion clásico (A) | Ganador en el segmento |
|---|---|---|---|
| **Pyme** (cierre más fácil) | 80 / 200 = **40 %** | 360 / 1 000 = **36 %** | Guion B (+4 pp) |
| **Enterprise** (cierre complejo) | 160 / 1 000 = **16 %** | 24 / 200 = **12 %** | Guion B (+4 pp) |
| **Total agregado** | 240 / 1 200 = **20 %** | 384 / 1 200 = **32 %** | **Guion A (+12 pp)** |

El guion B supera al A en **ambos** segmentos, pero parece 12 puntos peor en el total porque recibió un 83 % de cuentas Enterprise (ciclo largo y menor tasa base), mientras el guion A recibió un 83 % de Pymes. Sin desglosar por el confusor previo (segmento), el comité mataría la mejor estrategia.

## Sesgo de supervivencia y otros sesgos de selección

Muchos informes fallan antes de hacer un solo cálculo porque el conjunto de datos **ya llega filtrado**:

| Sesgo | Qué desaparece o se distorsiona | Ejemplo real en datos |
|---|---|---|
| **Supervivencia** | Quienes abandonaron o quebraron quedan fuera de la muestra | Encuestar solo a clientes activos tras 6 meses e inflar la satisfacción del *onboarding* |
| **Autoselección** | Los usuarios más motivados eligen entrar al tratamiento | Comparar retención de quienes asisten a talleres voluntarios frente a quienes no asisten |
| **Censura / ventana** | Cohortes recientes aún no tuvieron tiempo de completar el evento | Calcular LTV a 90 días mezclando usuarios captados hace 15 días sin censura a derecha |

Como descubrió Abraham Wald al estudiar los impactos de bala en bombarderos que sí lograban regresar a base, el dato decisivo suele estar en las filas que **no llegaron a tu tabla**.

## Antipatrones al auditar informes de negocio

- **✗ Tomar decisiones sobre un KPI agregado único** aunque muestre `p < 0,0001`; una muestra grande solo hace más preciso el sesgo, no lo elimina.
- **✓ Revisar primero quién falta en la consulta SQL** (supervivencia/censura) y comprobar la mezcla por variables previas al tratamiento.
- **✗ Segmentar «por todas las columnas disponibles» sin criterio causal.**
- **✓ Distinguir confusores previos** (hay que ajustar por ellos) de efectos posteriores al tratamiento (ajustar por ellos introduce sesgo).

:::callout[Regla causal: dibuja las flechas antes de segmentar]{type="warning"}
La aritmética sola no resuelve la paradoja de Simpson: manda el grafo causal. Estratificar por un **confusor** previo al tratamiento elimina el sesgo; estratificar por un **mediador** o un **colisionador** (variables causadas después del tratamiento) fabrica sesgos artificiales.
:::
