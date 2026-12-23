---
title: ResearchOps, ética y repositorio de hallazgos
slug: research-ops-etica-y-repositorio
objective: Organizar la investigación a escala con consentimiento informado, protección de datos, repositorio de hallazgos y democratización con guardarraíles.
minutes: 50
---

## Situación real

Aprobia tiene ya cuatro equipos de producto que quieren investigar, y Noelia es la única investigadora. Los equipos han empezado por su cuenta: un diseñador grabó entrevistas con clientes sin pedir permiso para guardarlas; un product manager comparte en el chat general capturas con nombres y correos de usuarios; y nadie encuentra los hallazgos del año pasado, así que dos equipos acaban de entrevistar a los mismos clientes sobre el mismo tema con un mes de diferencia. Un cliente se ha quejado. Noelia necesita convertir la investigación en un sistema: ético, ordenado y que no dependa de una sola persona.

## El concepto

**ResearchOps.** Las operaciones de investigación son las personas, procesos y herramientas que permiten investigar bien a escala: reclutamiento, consentimiento, gestión de datos, herramientas, plantillas y gestión del conocimiento. Sin ellas, cada estudio empieza de cero y los riesgos crecen con cada equipo.

**Consentimiento informado.** Antes de cada sesión, el participante debe saber y aceptar de forma explícita:

- Para qué es el estudio y quién lo hace.
- Qué se graba (audio, vídeo, pantalla) y quién lo verá.
- Cuánto tiempo se guardan los datos y para qué se usarán.
- Que puede parar en cualquier momento o retirar su consentimiento sin consecuencias, incluso después de la sesión.

El consentimiento para grabar no autoriza cualquier uso: una grabación aceptada para análisis interno no se puede usar en un vídeo comercial.

**Protección de datos.** En Europa, el RGPD aplica a cualquier dato personal de los participantes. Los principios prácticos:

- **Minimización:** recoger solo lo necesario para el estudio.
- **Seudonimización:** identificar a los participantes con códigos (P1, P2…) en notas y hallazgos; la tabla que relaciona códigos y personas, aparte y con acceso restringido.
- **Retención limitada:** borrar las grabaciones cuando se cumpla el plazo comunicado.
- **Acceso controlado:** las grabaciones no se comparten en canales abiertos.

**Incentivos y trato justo.** Se compensa el tiempo del participante de forma proporcional y sin condicionar la recompensa a dar opiniones positivas. Con clientes, conviene coordinarse con quien gestiona la cuenta y limitar la frecuencia de contacto para no saturar a las mismas personas.

**El repositorio de hallazgos.** Un repositorio guarda la investigación para poder reutilizarla. El enfoque de **investigación atómica** separa tres niveles enlazados:

| Nivel | Qué es | Ejemplo |
|---|---|---|
| Evidencia | Una observación concreta con su fuente | P3 persigue aprobaciones por chat (entrevista del 12 de marzo) |
| Hallazgo | Un patrón respaldado por varias evidencias | Los aprobadores no saben qué tienen pendiente |
| Recomendación | Una acción propuesta a partir de hallazgos | Recordatorios a quien bloquea la aprobación |

Con etiquetas comunes (producto, perfil, tarea) y enlaces a la evidencia, cualquier equipo puede consultar qué se sabe antes de lanzar un estudio nuevo.

**Democratizar con guardarraíles.** Que otros perfiles investiguen multiplica la capacidad, pero sin apoyo multiplica los sesgos. Un modelo habitual:

- Los equipos pueden hacer estudios **evaluativos** sencillos, como pruebas de usabilidad, con plantillas, formación breve y una revisión del plan.
- Los estudios **generativos** o sensibles, como temas de precios o usuarios vulnerables, los dirige quien investiga.
- Todo estudio pasa por el mismo consentimiento, el mismo tratamiento de datos y el mismo repositorio.

**IA en la investigación.** La IA puede ayudar a transcribir y a proponer una primera agrupación de notas, pero puede inventar citas o aplanar matices. Se revisa contra la evidencia original. No sustituye a participantes reales: Nielsen Norman Group advierte de que los «usuarios sintéticos» dan respuestas superficiales y homogéneas. Además, subir grabaciones a una herramienta externa exige que el consentimiento y el contrato de tratamiento de datos lo permitan.

## Ejemplo trabajado

1. **Inventario de riesgos.** Noelia localiza 23 grabaciones sin consentimiento de conservación y capturas con datos personales en el chat. Las grabaciones se borran o se pide un consentimiento nuevo; las capturas se retiran.
2. **Kit común.** Plantilla de consentimiento revisada con el responsable de protección de datos, *screener* y guía tipo, y una regla: P1, P2… en todas las notas.
3. **Repositorio.** Migra los 14 estudios del último año al formato atómico, con etiquetas por perfil y tarea. Al buscar «aprobaciones», aparecen 31 evidencias y 4 hallazgos.
4. **Coordinación.** Un calendario de estudios y un límite: cada cliente participa como máximo una vez por trimestre.
5. **Democratización.** Formación de dos horas para los equipos en pruebas de usabilidad y revisión de 15 minutos de cada plan. Noelia se reserva los estudios generativos.

En seis meses, los equipos hacen el triple de estudios y no se repite ningún estudio sobre un tema que ya estaba en el repositorio.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Grabar sin consentimiento explícito | Riesgo legal y de confianza | Consentimiento informado antes de empezar |
| Nombres reales en notas y hallazgos | Exposición de datos personales | Seudónimos y tabla aparte |
| Guardar grabaciones para siempre | Incumple la retención | Plazo de borrado comunicado |
| Hallazgos en presentaciones sueltas | Nadie los encuentra | Repositorio atómico con etiquetas |
| Democratizar sin apoyo | Se multiplican los sesgos | Plantillas, formación y revisión |
| Usuarios sintéticos como sustituto | Respuestas superficiales | Participantes reales; IA solo como ayuda revisada |

## Criterio profesional

Quien organiza la investigación con criterio trata a los participantes con el mismo cuidado que a los clientes: consentimiento claro, datos mínimos y seudonimizados, retención limitada y un trato justo. Construye un repositorio que conecta evidencias, hallazgos y recomendaciones para que el conocimiento se acumule. Amplía la capacidad con guardarraíles y usa la IA como ayuda revisada, nunca como sustituto de personas reales.

## Checklist

- [ ] Hay una plantilla de consentimiento informado.
- [ ] El consentimiento cubre grabación, uso y retención.
- [ ] Los participantes se identifican con seudónimos.
- [ ] Las grabaciones tienen plazo de borrado y acceso controlado.
- [ ] Los incentivos son justos y no condicionados.
- [ ] El repositorio enlaza evidencias, hallazgos y recomendaciones.
- [ ] Hay plantillas y revisión para quien investiga sin ser especialista.
- [ ] La IA se revisa contra la evidencia original.

:::callout[Idea clave]{type="key"}
La investigación a escala necesita un sistema: consentimiento informado, datos mínimos y seudonimizados, un repositorio que conecta evidencias con hallazgos y una democratización con guardarraíles.
:::
