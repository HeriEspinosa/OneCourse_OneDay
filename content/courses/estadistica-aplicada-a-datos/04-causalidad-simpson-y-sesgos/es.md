---
title: Causalidad, paradoja de Simpson y sesgos
slug: causalidad-simpson-y-sesgos
objective: Diagnosticar paradojas de Simpson, variables de confusión y sesgos de selección al auditar informes comerciales antes de decidir.
minutes: 50
---

## Situación real

La dirección comercial de una empresa de software presenta el informe del trimestre con dos propuestas urgentes. La primera: retirar el nuevo guion consultivo B, porque cierra el 20 % de las oportunidades frente al 32 % del guion clásico A. La segunda: recortar el presupuesto de formación inicial de clientes, porque la encuesta muestra un 94 % de satisfacción y quienes asisten a los talleres retienen 34 puntos más, «así que ya funciona solo». Las dos propuestas parecen evidentes con los números en la mano. Las dos son errores: la primera por una paradoja de Simpson y la segunda por sesgos de supervivencia y de autoselección.

## El concepto

**Correlación no es causalidad.** En datos observacionales, dos variables pueden moverse juntas sin que una cause la otra. La explicación habitual es una **variable de confusión** (`Z`): un factor previo que influye a la vez en la exposición (`X`) y en el resultado (`Y`). Ejemplo en software: las cuentas que abren tickets de soporte cancelan menos que las que nunca contactan. ¿Conviene provocar errores para mejorar la retención? No: la **actividad real del cliente** causa tanto el uso intenso, donde surgen dudas, como la renovación. Para aislar un efecto causal hace falta **aleatorizar** (un experimento controlado) o controlar las variables previas al tratamiento.

**La paradoja de Simpson.** Una tendencia presente en **todos los subgrupos** se invierte al sumar los datos. Ocurre cuando un confusor reparte de forma desigual grupos con tasas base distintas.

**Sesgos de selección.** Muchos informes fallan antes de calcular nada porque los datos **llegan ya filtrados**:

| Sesgo | Qué desaparece o se distorsiona | Ejemplo |
|---|---|---|
| **Supervivencia** | Quienes abandonaron quedan fuera de la muestra | Encuestar solo a clientes activos tras seis meses |
| **Autoselección** | Los más motivados eligen el tratamiento | Comparar a quienes asisten a talleres voluntarios con quienes no |
| **Censura o ventana** | Las cohortes recientes aún no han completado el evento | Calcular el valor a 90 días mezclando clientes captados hace 15 días |

Como mostró Abraham Wald al estudiar los impactos en los bombarderos que **sí** regresaban a la base, el dato decisivo suele estar en las filas que no llegaron a tu tabla.

**Confusor, mediador y colisionador.** Estratificar por un **confusor** previo al tratamiento elimina el sesgo. Ajustar por un **mediador** (una variable por la que pasa el efecto) o por un **colisionador** (una variable causada a la vez por la exposición y el resultado) fabrica sesgos nuevos. Por eso conviene dibujar las flechas causales antes de segmentar.

## Ejemplo trabajado

Cada guion se probó con 1200 oportunidades:

| Segmento | Guion nuevo (B) | Guion clásico (A) | Ganador |
|---|---|---|---|
| **Pyme** (cierre más fácil) | 80 / 200 = **40 %** | 360 / 1000 = **36 %** | B (+4 puntos) |
| **Gran empresa** (cierre complejo) | 160 / 1000 = **16 %** | 24 / 200 = **12 %** | B (+4 puntos) |
| **Total** | 240 / 1200 = **20 %** | 384 / 1200 = **32 %** | **A (+12 puntos)** |

El guion B gana en **los dos** segmentos, pero pierde en el total porque el 83 % de sus oportunidades eran de gran empresa, con ciclos largos y menor tasa de cierre, mientras que el A recibió un 83 % de pymes. La decisión correcta es mantener B y, en adelante, **asignar los guiones al azar** dentro de cada segmento.

Sobre la formación inicial: el 94 % de satisfacción procede solo de clientes que siguen activos a los seis meses, y quienes asisten a los talleres son voluntarios, probablemente más comprometidos desde el principio. Ninguna de las dos cifras demuestra que la formación funcione ni que se pueda recortar. La propuesta es un experimento: invitar al taller a una mitad aleatoria de los nuevos clientes y comparar la retención a 90 días.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Decidir con un indicador agregado único | Se elimina la mejor opción por un efecto de mezcla | Desglosar por los confusores previos |
| Creer que una muestra enorme corrige el sesgo | Solo hace más preciso un resultado sesgado | Revisar primero quién falta en los datos |
| Segmentar por todas las columnas disponibles | Se ajusta por mediadores o colisionadores | Dibujar el grafo causal antes de segmentar |
| Comparar voluntarios con no voluntarios | Se atribuye al tratamiento lo que es motivación previa | Asignación aleatoria |
| Medir cohortes recientes con la misma ventana | Resultados artificialmente bajos | Comparar cohortes con la misma antigüedad |

## Criterio profesional

Ante un informe con una conclusión «evidente», un profesional hace tres preguntas antes de mirar los números: **quién falta** en los datos, **cómo se asignó** cada grupo y **qué otra variable** podría explicar a la vez la causa y el efecto. Prefiere un experimento pequeño y bien diseñado a una correlación enorme. Cuando no puede experimentar, compara grupos parecidos en las variables previas y comunica la conclusión con la prudencia que corresponde: «asociado con», no «causa». Y explica la paradoja de Simpson con una tabla por segmentos, que convence a un comité mejor que cualquier fórmula.

## Checklist

- [ ] Comprobé quién falta en los datos: abandonos, cohortes recientes, filtros.
- [ ] Revisé cómo se asignó cada grupo y si hubo autoselección.
- [ ] Desglosé los resultados por los confusores previos al tratamiento.
- [ ] Evité ajustar por mediadores o colisionadores.
- [ ] Propuse un experimento aleatorizado cuando fue posible.
- [ ] Comuniqué asociaciones como asociaciones, no como causas.

:::callout[Idea clave]{type="key"}
Antes de creer un indicador agregado, pregunta quién falta, cómo se formaron los grupos y qué confusor actúa: un buen diagnóstico causal evita matar la mejor estrategia por un efecto de mezcla.
:::
