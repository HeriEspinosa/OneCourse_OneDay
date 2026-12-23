---
title: Métricas de flujo y previsiones honestas
slug: flujo-metricas-y-previsiones
objective: Calcular rendimiento, tiempo de ciclo y trabajo en curso, y responder «¿cuándo estará?» con un rango basado en datos históricos.
minutes: 50
---

## Situación real

La directora de operaciones pregunta al equipo de Adrián: «¿Cuándo estará terminada la nueva plataforma de reservas?». Quedan 60 elementos en el Product Backlog. Adrián, presionado, responde «en seis sprints», multiplicando a ojo. Tres meses después, el plazo no se cumple y la directora pide a todos los equipos que suban su «velocidad» un 20 %. Los equipos empiezan a inflar sus estimaciones para parecer más rápidos. Nadie ha mentido, pero la organización ha tomado decisiones con números que no significaban lo que parecían.

## El concepto

Scrum no prescribe métricas concretas, pero exige **transparencia** sobre el progreso. Las **métricas de flujo** describen cómo avanza el trabajo y son difíciles de manipular:

| Métrica | Qué mide | Para qué sirve |
|---|---|---|
| **Rendimiento** (*throughput*) | Elementos terminados por unidad de tiempo (por semana o por sprint) | Prever cuánto se terminará |
| **Tiempo de ciclo** (*cycle time*) | Tiempo desde que se empieza un elemento hasta que se termina | Saber cuánto tarda un elemento típico |
| **Trabajo en curso** (*WIP*) | Elementos empezados y no terminados | Detectar si se empieza más de lo que se termina |
| **Antigüedad del trabajo** | Cuánto lleva abierto cada elemento en curso | Detectar elementos atascados a tiempo |

**Ley de Little.** En un sistema estable, las tres se relacionan:

```text
tiempo de ciclo medio = trabajo en curso medio ÷ rendimiento medio
```

Con 12 elementos en curso y un rendimiento de 4 por semana, un elemento tarda de media 3 semanas. Para acortar el tiempo de ciclo, lo más eficaz suele ser **limitar el trabajo en curso**: empezar menos y terminar más.

**Velocidad y puntos de historia.** No forman parte de la Guía de Scrum. Pueden ayudar a un equipo a planificar, pero comparar la velocidad de equipos distintos no tiene sentido (cada uno estima a su manera) y fijarla como objetivo lleva a inflar las estimaciones.

**Previsiones con rangos.** El futuro es incierto, así que una previsión honesta es un **rango con su base**, no una fecha única. Con el rendimiento histórico se puede calcular un escenario optimista, uno probable y uno pesimista. Técnicas como la **simulación de Monte Carlo** usan ese historial para asignar probabilidades a cada fecha. Y la previsión se **actualiza** en cada sprint con los datos nuevos.

## Ejemplo trabajado

Adrián rehace la previsión con el rendimiento de los últimos seis sprints: 8, 11, 9, 12, 7 y 10 elementos terminados. Media: 9,5 por sprint.

- **Optimista:** 60 ÷ 12 = **5 sprints**.
- **Probable:** 60 ÷ 9,5 ≈ 6,3, es decir, **7 sprints** (se redondea hacia arriba).
- **Pesimista:** 60 ÷ 7 ≈ 8,6, es decir, **9 sprints**.

Su respuesta a la directora: «Con nuestro ritmo real, entre 5 y 9 sprints; lo más probable, 7. Además, el Product Backlog suele crecer un 10 % mientras trabajamos, así que actualizaremos esta previsión al final de cada sprint». También detecta que el equipo tiene 14 elementos en curso a la vez y un tiempo de ciclo medio de 3 semanas. Acuerdan un límite de 6 elementos en curso; dos sprints después, el tiempo de ciclo baja a 9 días y el rendimiento se mantiene.

La directora retira el objetivo de «subir la velocidad un 20 %» y pide a todos los equipos previsiones con rango.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Dar una fecha única sin base | Se convierte en una promesa imposible | Dar un rango basado en el rendimiento histórico |
| Comparar la velocidad de distintos equipos | Cada equipo estima a su manera | Comparar cada equipo consigo mismo y con su flujo |
| Fijar la velocidad como objetivo | Se inflan las estimaciones | Medir elementos terminados y tiempo de ciclo |
| Empezar mucho trabajo a la vez | Aumenta el tiempo de ciclo y nada se termina | Limitar el trabajo en curso |
| No actualizar la previsión | Se descubre el retraso demasiado tarde | Revisarla al final de cada sprint |
| Ignorar el crecimiento del Product Backlog | La previsión siempre se queda corta | Incluir el crecimiento histórico en el cálculo |

## Criterio profesional

Un equipo con criterio mide cómo fluye el trabajo, no cuánto se esfuerza la gente. Usa el rendimiento y el tiempo de ciclo para hacer previsiones honestas, siempre como rangos explicados, y las actualiza con cada sprint. Limita el trabajo en curso porque es la palanca más directa para terminar antes. Protege las métricas de usos que las destruyen, como comparar equipos o convertirlas en objetivos. Y explica a la organización que una previsión no es un compromiso fijo: es la mejor estimación posible con los datos de hoy, y mejora con cada sprint.

## Checklist

- [ ] Medimos el rendimiento por sprint o por semana.
- [ ] Conocemos nuestro tiempo de ciclo medio y la antigüedad del trabajo en curso.
- [ ] Tenemos un límite de trabajo en curso y lo respetamos.
- [ ] Damos previsiones como rangos basados en datos históricos.
- [ ] Actualizamos la previsión al final de cada sprint.
- [ ] No comparamos la velocidad entre equipos ni la usamos como objetivo.
- [ ] Incluimos el crecimiento del Product Backlog en las previsiones.

:::callout[Idea clave]{type="key"}
Una previsión honesta es un rango basado en el rendimiento real del equipo, no una fecha prometida. Mide el flujo, limita el trabajo en curso para terminar antes y actualiza la previsión en cada sprint.
:::
