---
title: Guardias sostenibles, toil e ingeniería del caos
slug: guardias-toil-y-caos
objective: Diseñar guardias sostenibles, medir y reducir el toil y planificar experimentos de caos con un radio de impacto controlado.
minutes: 50
---

## Situación real

Andrés dirige un equipo de plataforma de cuatro personas que cubre la guardia 24/7 de toda la empresa. Cada una está de guardia una semana de cada cuatro y recibe una media de 25 páginas por semana, muchas de madrugada. Entre guardias, el equipo dedica casi la mitad del tiempo a tareas manuales: reiniciar trabajos que se quedan colgados, renovar certificados a mano y conceder accesos por ticket. En seis meses se han ido dos personas, y las que quedan no tienen tiempo para los proyectos que reducirían esa carga.

Además, la empresa dice tener un plan de recuperación ante la caída de una zona, pero nadie lo ha probado. Andrés sospecha que el día que haga falta descubrirán problemas que hoy nadie conoce, y quiere romper ese círculo antes de perder a más gente.

## El concepto

**Guardias sostenibles.** Una rotación sana reparte la carga entre suficientes personas y limita lo que cada turno recibe. Las prácticas de SRE de Google proponen como referencia:

- Como máximo unos dos incidentes por turno de 12 horas, para poder investigar cada uno y escribir su seguimiento.
- Al menos ocho personas para una rotación 24/7 desde un solo sitio, o seis por sitio si se reparte entre dos zonas horarias (*follow-the-sun*).
- Rol primario y secundario, traspaso de turno documentado y compensación por las horas fuera de jornada.

**Toil.** Es el trabajo operativo manual, repetitivo, automatizable, táctico y sin valor duradero, que además crece al mismo ritmo que el servicio. Reiniciar un trabajo cada noche es toil; diseñar el reintento automático que lo evita es ingeniería. La referencia habitual es que el toil no supere el 50 % del tiempo del equipo: por encima, el equipo deja de mejorar el sistema y la carga solo crece.

| Tarea | ¿Toil? | Por qué |
|---|---|---|
| Renovar certificados a mano cada trimestre | Sí | Manual, repetitiva y automatizable |
| Diseñar la rotación automática de certificados | No | Elimina trabajo futuro |
| Atender una página por un fallo nuevo | No siempre | Es respuesta a incidentes, no repetición |
| Conceder accesos por ticket uno a uno | Sí | Crece con el número de personas |

**Ingeniería del caos.** Consiste en provocar fallos de forma controlada para descubrir debilidades antes de que lo hagan los usuarios. Un experimento sigue estos pasos: definir el estado estable con un indicador medible (por ejemplo, el SLI de pagos), formular una hipótesis («si cae una zona, el SLI sigue por encima del 99,9 %»), inyectar el fallo con un radio de impacto limitado, fijar condiciones de abortado y comparar el resultado con la hipótesis. Herramientas como AWS Fault Injection Service, Chaos Mesh o LitmusChaos automatizan la inyección. Los **game days** son sesiones planificadas en las que el equipo ensaya un fallo y su respuesta, incluidos los *runbooks* y la comunicación.

## Ejemplo trabajado

Andrés empieza midiendo. Durante dos semanas, cada persona registra en qué emplea su tiempo: el toil supone el 46 % y las tres tareas más costosas son reiniciar trabajos colgados, renovar certificados y conceder accesos. El equipo dedica el siguiente mes a eliminarlas: reintentos idempotentes con tiempo límite en los trabajos, renovación automática de certificados con cert-manager y un portal de autoservicio con aprobación del responsable para los accesos. El toil baja al 22 %.

Después revisa la guardia. Elimina como páginas las alertas de recursos y deja solo las de *burn rate*, lo que reduce las páginas de 25 a 6 por semana. Acuerda con otro equipo una rotación conjunta de ocho personas, con primario y secundario, y un traspaso escrito cada lunes. Cada persona pasa de una semana de guardia de cada cuatro a una de cada ocho.

Por último, organiza un game day. Hipótesis: «si se pierden las instancias de una zona, el SLI de pagos se mantiene por encima del 99,9 % y la recuperación es automática en menos de 5 minutos». Primero lo prueba en preproducción y después en producción con el 5 % del tráfico, con una condición de abortado: detener el experimento si el *burn rate* supera 2. El experimento revela que los clientes guardan en caché el DNS durante una hora y siguen enviando peticiones a la zona caída. El equipo baja el TTL a 60 segundos, añade reintentos con otra zona y repite el experimento con éxito.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Rotaciones con pocas personas | Agotamiento y salidas del equipo | Rotaciones de tamaño suficiente o compartidas |
| No medir el toil | Nadie puede justificar automatizar | Registrar el tiempo y atacar lo más costoso |
| Aceptar el toil como parte del trabajo | La carga crece con el servicio | Límite de toil y proyectos para reducirlo |
| Planes de recuperación nunca ensayados | Sorpresas el día del fallo real | Game days y experimentos periódicos |
| Caos sin hipótesis ni condición de abortado | Incidentes provocados sin aprendizaje | Estado estable, radio limitado y abortado automático |

## Criterio profesional

Trata la salud de la guardia como un indicador del sistema, no como una cuestión personal. Muchas páginas, mucho toil o gente agotada son síntomas de un servicio que necesita ingeniería, y la respuesta es invertir en él, no pedir más esfuerzo.

Automatiza primero lo que más tiempo consume y lo que más errores provoca. Cada hora que liberas se puede dedicar a reducir el toil siguiente, y así el equipo recupera la capacidad de mejorar.

Empieza el caos por lo pequeño y lo seguro: un entorno de pruebas, un porcentaje mínimo de tráfico, una condición de abortado ligada al SLO. El objetivo no es romper cosas, sino ganar confianza con pruebas en lugar de suposiciones.

## Checklist

- [ ] La rotación tiene suficientes personas, primario, secundario y traspaso.
- [ ] Se mide cuántas páginas recibe cada turno.
- [ ] El toil se registra y se mantiene por debajo del 50 %.
- [ ] Los planes de recuperación se ensayan en game days.
- [ ] Cada experimento de caos tiene hipótesis, radio limitado y condición de abortado.

:::callout[Idea clave]{type="key"}
Una operación sostenible se diseña: rotaciones con suficientes personas y pocas páginas, toil medido y reducido con automatización, y experimentos de caos con hipótesis y radio limitado que convierten los planes de recuperación en hechos comprobados.
:::
