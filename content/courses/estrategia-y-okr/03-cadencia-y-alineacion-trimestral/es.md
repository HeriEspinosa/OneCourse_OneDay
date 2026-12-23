---
title: Cadencia trimestral, alineación de dependencias y rescate de OKR
slug: cadencia-y-alineacion-trimestral
objective: Dirigir una cadencia trimestral de OKR reduciendo foco, alineando dependencias entre equipos y ejecutando check-ins semanales útiles.
minutes: 50
---

## Situación real

Lorena acaba de asumir la dirección de operaciones de Mediva, una plataforma de telemedicina de 120 personas. Hay 17 OKR repartidos entre cinco equipos, la mayoría con cinco o más Resultados Clave. La planificación del trimestre tardó cuatro semanas porque los OKR se trasladaban nivel a nivel desde dirección. La reunión semanal dura una hora y consiste en leer porcentajes en verde. En la semana 11, de repente, la mitad de los KR aparecen en rojo: el equipo de Crecimiento dependía de una API que Plataforma nunca se comprometió a entregar. Los OKR existen, pero no ayudan a decidir nada.

## El concepto

**Por qué los OKR se convierten en teatro.** El síntoma se conoce como **teatro de OKR**: se dedican semanas a rellenar plantillas, el documento se olvida y se vuelve a abrir en la semana 12 para justificar las notas. Tiene tres causas:

- **Exceso de foco:** demasiados Objetivos y mezcla del trabajo operativo diario con las apuestas de cambio. Un equipo sano trabaja con **uno a tres Objetivos** por trimestre (uno o dos durante un rescate) y **dos a cuatro KR** por Objetivo. Los indicadores permanentes, como la disponibilidad o el tiempo de respuesta, viven en un **tablero de salud**, no en los OKR.
- **Cascada rígida:** trasladar los OKR de dirección nivel a nivel consume semanas, quita sentido de propiedad y oculta dependencias. La alternativa es la **alineación en dos direcciones**: dirección publica la estrategia y dos o tres prioridades; los equipos proponen sus OKR y negocian entre sí las dependencias antes de cerrar el plan.
- **Reuniones de lectura:** recitar porcentajes en lugar de resolver bloqueos.

**Una cadencia ligera.** Inspirada en el ritmo semanal que propone Christina Wodtke, se basa en cuatro rituales:

| Ritual | Cuándo y cuánto | Decisión | Antipatrón |
|---|---|---|---|
| **Planificación y dependencias** | Dos semanas antes del trimestre · 2 sesiones cortas | Acotar los OKR y acordar entregas entre equipos con fecha | Aprobar un KR que depende de otro equipo sin confirmar su capacidad |
| **Check-in semanal** | Cada lunes · 15–20 min | Actualizar la confianza (1–10), resolver rojos y amarillos, elegir 3 prioridades | Leer 20 métricas en verde sin decidir nada |
| **Revisión de mitad de trimestre** | Semanas 6–7 · 45 min | Cortar iniciativas que no mueven el KR y reasignar capacidad | Rebajar la meta o insistir en un plan fallido |
| **Puntuación y retrospectiva** | Semana 12 · 60 min | Puntuar (0,0–1,0), documentar aprendizajes y alimentar el siguiente diagnóstico | Copiar las tareas pendientes al siguiente trimestre sin analizar las causas |

**La confianza importa más que el porcentaje.** El nivel de confianza semanal —¿qué probabilidad hay de alcanzar el KR?— avisa antes que el avance acumulado, que suele crecer tarde.

**Dependencias explícitas.** Si un KR depende de otro equipo, se acuerda qué entrega ese equipo, cuándo y qué deja de hacer para entregarlo. Si no hay acuerdo, el KR se pospone de forma transparente.

## Ejemplo trabajado

Lorena tiene diez días antes de planificar el siguiente trimestre:

1. **Separar tableros.** Saca de los OKR los indicadores permanentes (disponibilidad del 99,9 %, respuesta en menos de 4 horas) y los lleva a un tablero de salud con responsables.
2. **Reducir foco.** Los 17 OKR se quedan en 7: uno o dos por equipo, todos conectados con la prioridad de la empresa, reducir la espera hasta la primera consulta.
3. **Mapa de dependencias.** En una sesión de dos horas, cada equipo indica qué necesita de los demás. Plataforma acepta entregar la API de agenda en la semana 3 a cambio de pausar una migración interna.
4. **Nueva reunión semanal.** Veinte minutos: cada equipo indica su confianza, solo se discuten los KR por debajo de 7 y se acuerdan tres prioridades.
5. **Revisión de mitad de trimestre.** En la semana 6, un KR de Crecimiento sigue en 3 de confianza. Se cancela la campaña que no funcionaba y su capacidad pasa a mejorar el formulario de alta. La meta no cambia.

Al final del trimestre, cinco de los siete OKR superan 0,7 y la planificación siguiente dura una semana.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Cinco o más Objetivos por equipo | Nada recibe suficiente atención | De uno a tres Objetivos |
| Mezclar indicadores permanentes con OKR | Los OKR se llenan de mantenimiento | Tablero de salud aparte |
| Cascada nivel a nivel | Semanas perdidas y dependencias ocultas | Alineación en dos direcciones |
| Dependencias implícitas | Bloqueos que aparecen en la semana 11 | Acuerdos con fecha y renuncias |
| Reunión de lectura de métricas | No se decide nada | Confianza, bloqueos y tres prioridades |
| Rebajar la meta a mitad de trimestre | Se pierde el aprendizaje | Cambiar iniciativas, mantener el KR |

## Criterio profesional

Quien dirige una cadencia de OKR con criterio limita el foco a pocos Objetivos y separa el trabajo operativo de las apuestas de cambio. Sustituye la cascada por una alineación en dos direcciones y exige que cada dependencia tenga un acuerdo con fecha. Usa la reunión semanal para decidir, no para informar, y se fija en la confianza antes que en el porcentaje. En la revisión de mitad de trimestre corta lo que no funciona sin maquillar las metas. Y en la retrospectiva busca causas, no culpables.

## Checklist

- [ ] Cada equipo tiene entre uno y tres Objetivos.
- [ ] Los indicadores permanentes están en un tablero de salud aparte.
- [ ] Los equipos proponen sus OKR a partir de la estrategia.
- [ ] Cada dependencia tiene un acuerdo con fecha.
- [ ] El check-in semanal dura 15–20 minutos y termina con decisiones.
- [ ] Se registra la confianza de cada KR cada semana.
- [ ] La revisión de mitad de trimestre corta iniciativas que no funcionan.
- [ ] La retrospectiva documenta aprendizajes para el siguiente ciclo.

:::callout[Idea clave]{type="key"}
Los OKR son útiles cuando ayudan a decidir cada semana: pocos Objetivos, dependencias acordadas, confianza actualizada e iniciativas que se cambian sin rebajar los Resultados Clave.
:::
