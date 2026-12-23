---
title: Priorizar y asignar capacidad, decir que no con criterio
slug: priorizar-y-asignar-capacidad
objective: Priorizar apuestas con coste del retraso y capacidad real, reservar capacidad para operación y deuda técnica, y comunicar renuncias explícitas.
minutes: 50
---

## Situación real

Gonzalo dirige ingeniería en Tributa, un software fiscal para pymes. Para el próximo trimestre, los directores han pedido trabajo que suma 640 semanas-persona: una aplicación móvil, un módulo de nóminas, la integración con dos bancos, un asistente de IA y la migración de la base de datos. El equipo tiene 40 ingenieros y el trimestre, 13 semanas. Todo el mundo da por hecho que «con un poco de esfuerzo» cabrá todo. El trimestre anterior se aprobó igual: se empezaron nueve proyectos y se terminaron dos.

Priorizar no es ordenar una lista de deseos, sino decidir qué no se hará con la capacidad que realmente existe.

## El concepto

**Capacidad real, no teórica.** La capacidad de un equipo no es «personas × semanas». Hay que descontar:

- **Ausencias:** vacaciones, festivos y bajas (suele rondar el 8–10 %).
- **Operación:** soporte, incidencias, guardias y pequeñas peticiones que no desaparecen.
- **Deuda técnica:** mantenimiento que, si se aplaza siempre, frena todo lo demás.

Muchas organizaciones reservan entre el 20 % y el 30 % para operación y entre el 10 % y el 20 % para deuda técnica. Lo que queda es la capacidad para nuevas apuestas. Si no se reserva de forma explícita, la operación la consume de todos modos y los proyectos se retrasan sin que nadie lo haya decidido.

**Coste del retraso.** La pregunta clave no es «¿qué vale más?», sino «¿cuánto perdemos cada semana que esto no está?». El **coste del retraso** (*cost of delay*) estima ese valor perdido: ingresos que no llegan, riesgo normativo, clientes que se van. Don Reinertsen propone dividirlo por la duración para obtener el **CD3** (*cost of delay divided by duration*): primero se hace lo que más valor libera por semana de trabajo. Un método parecido es el **WSJF** (*Weighted Shortest Job First*).

**Otros métodos.** **RICE** (alcance × impacto × confianza ÷ esfuerzo) ayuda a comparar mejoras de producto. Ningún método sustituye al criterio: sirven para ordenar la conversación y hacer visibles los supuestos.

**Limitar el trabajo en curso.** Empezar muchos proyectos a la vez alarga todos. Es mejor terminar pocos y liberar valor antes.

**Renuncias explícitas.** Cada priorización produce una lista de lo que **no** se hará este trimestre, con la razón y la fecha de revisión. Decir que no con datos es parte del trabajo de dirección.

## Ejemplo trabajado

Gonzalo calcula la capacidad real del trimestre:

- Capacidad bruta: 40 personas × 13 semanas = 520 semanas-persona.
- Ausencias (8 %): quedan 478.
- Operación (25 %) y deuda técnica (15 %): queda un 60 %, unas **287 semanas-persona** para nuevas apuestas.

Las peticiones suman 640: más del doble de lo disponible. Con producto y finanzas, estima el coste del retraso de las tres primeras propuestas:

| Iniciativa | Coste del retraso | Duración | CD3 |
|---|---|---|---|
| Integración bancaria | 12 000 €/semana | 2 semanas | 6 |
| Módulo de nóminas | 30 000 €/semana | 6 semanas | 5 |
| Aplicación móvil | 40 000 €/semana | 16 semanas | 2,5 |

La aplicación móvil tiene el mayor coste del retraso, pero tarda mucho: el CD3 la sitúa la última. La integración bancaria, pequeña y rápida, va primero. Gonzalo aplica el mismo cálculo al resto: la migración de la base de datos entra en la reserva de deuda técnica y el asistente de IA se reduce a un experimento de dos semanas.

El resultado se publica con una lista de renuncias: «Este trimestre no haremos la aplicación móvil ni el asistente completo. Lo revisaremos en la planificación de marzo». Se trabaja en tres proyectos a la vez como máximo. Al cierre del trimestre se han terminado cuatro proyectos, frente a los dos del anterior.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Planificar con la capacidad teórica | El plan nace imposible | Descontar ausencias, operación y deuda |
| No reservar capacidad para operación | Las incidencias consumen los proyectos | Reserva explícita del 20–30 % |
| Priorizar solo por valor total | Los proyectos grandes bloquean a los rápidos | Coste del retraso ÷ duración |
| Empezar todo a la vez | Todo se alarga y nada termina | Limitar el trabajo en curso |
| No publicar las renuncias | Cada director cree que su proyecto sigue | Lista de lo que no se hará |
| Tratar la puntuación como verdad | Los supuestos quedan ocultos | Revisar supuestos y usar criterio |

## Criterio profesional

Quien prioriza con criterio parte de la capacidad real y reserva de forma explícita tiempo para operación y deuda técnica. Pregunta cuánto cuesta cada semana de retraso y lo compara con la duración, en lugar de dejarse llevar por el proyecto más vistoso o por quien más presiona. Limita el trabajo en curso para terminar antes. Usa los métodos de puntuación para ordenar la discusión, no para esconder decisiones. Y comunica las renuncias con claridad y fecha de revisión, de forma que nadie trabaje en algo que ya se ha descartado.

## Checklist

- [ ] La capacidad descuenta ausencias, operación y deuda técnica.
- [ ] Hay una reserva explícita para operación e incidencias.
- [ ] Hay una reserva explícita para deuda técnica.
- [ ] Cada iniciativa tiene un coste del retraso estimado.
- [ ] Se compara el coste del retraso con la duración.
- [ ] Hay un límite de proyectos en curso.
- [ ] Se publica una lista de renuncias con fecha de revisión.
- [ ] Los supuestos de cada puntuación están a la vista.

:::callout[Idea clave]{type="key"}
Priorizar es repartir la capacidad real: reservar para operación y deuda, ordenar por coste del retraso entre duración y publicar lo que no se hará. Sin renuncias, no hay prioridades.
:::
