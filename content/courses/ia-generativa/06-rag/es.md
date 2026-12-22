---
title: RAG seguro y evaluado
slug: rag-seguro-y-evaluado
objective: Diseñar un asistente RAG que responda solo con fuentes citadas y permitidas, resista la inyección de prompts y se evalúe antes de publicarse.
minutes: 55
---

## Situación real

Eres responsable técnico del asistente de recursos humanos de un banco con 8 000 empleados. El asistente responde dudas sobre vacaciones, teletrabajo y beneficios a partir de 1 200 documentos internos. El piloto con 150 personas acierta el 82 % de las preguntas, pero deja tres incidentes: citó la política de teletrabajo de 2023, ya derogada; un empleado de operaciones obtuvo las bandas salariales del departamento de tecnología; y el equipo de seguridad encontró un PDF con texto oculto que ordenaba al modelo añadir un enlace externo a sus respuestas. El lanzamiento a toda la plantilla está previsto para el lunes.

## El concepto

Un modelo no conoce tus políticas internas ni lo que cambió ayer. **RAG** (*Retrieval-Augmented Generation*) resuelve esto en cada pregunta en cuatro fases:

1. **Ingerir**: convertir los documentos en fragmentos con metadatos (fuente, versión, fecha de vigencia y **permisos**), desde fuentes controladas.
2. **Recuperar**: buscar los fragmentos relevantes, combinando búsqueda léxica y semántica, **filtrados por lo que esa persona puede ver**, y reordenarlos.
3. **Generar**: pedir al modelo que responda **solo** con esos fragmentos, que **cite** cada uno y que diga «no consta» si la respuesta no está.
4. **Validar y registrar**: comprobar que las citas existen y están permitidas, tratar la salida como no confiable y guardar trazas para auditar.

La idea central: **el modelo no es una frontera de seguridad**. Ninguna frase del prompt impide del todo una inyección ni una filtración; las garantías las pone tu código. El OWASP Top 10 para aplicaciones LLM, edición 2026, resume los riesgos que más afectan a un RAG:

| Riesgo (OWASP 2026) | Qué pasa en un RAG | Defensa en código |
|---|---|---|
| **LLM01 Inyección de prompts** | Un documento recuperado incluye instrucciones ocultas (inyección indirecta) | Fuentes de ingesta controladas, contenido tratado como dato y acciones confirmadas fuera del modelo |
| **LLM02 Divulgación de información sensible** | El asistente cita un documento que la persona no debería ver | Filtro de permisos en la recuperación, **antes** de llamar al modelo |
| **LLM07 Desinformación** | Respuestas seguras pero falsas o desactualizadas | Solo versiones vigentes, citas obligatorias y «no consta» |
| **LLM09 Debilidades de vectores y embeddings** | El índice mezcla datos de áreas o clientes distintos | Metadatos de permisos por fragmento e índices aislados cuando haga falta |
| **LLM10 Manejo inadecuado de la salida** | La interfaz muestra un enlace o una imagen externa que filtra datos | Tratar la salida como no confiable: lista blanca de dominios y sin imágenes externas |

La **evaluación** se hace antes de publicar y en cada cambio: calidad de la recuperación (¿trajo el fragmento correcto?), fidelidad (¿la respuesta se apoya en él?), validez de las citas, comportamiento ante preguntas sin respuesta y resistencia a ataques conocidos.

## Ejemplo trabajado

**Paso 1. Contener.** Aplazas el lanzamiento una semana y priorizas por gravedad: primero la filtración de datos, después la desinformación y después la inyección.

**Paso 2. Permisos en la recuperación.** Cada fragmento lleva los grupos que pueden verlo, copiados del gestor documental al ingerir. La consulta de recuperación filtra por los grupos del empleado autenticado. Además, las bandas salariales salen del índice: el asistente no las necesita.

**Paso 3. Vigencia.** Cada política lleva versión y fecha de vigencia; el índice solo contiene la versión vigente y el pipeline de ingesta se ejecuta cada vez que RR. HH. publica un cambio. Las versiones antiguas siguen en el archivo legal, fuera del índice.

**Paso 4. Inyección indirecta.** Solo se ingieren documentos del repositorio oficial, que tiene responsables y revisión. La interfaz no muestra imágenes externas y solo enlaza a dominios de la intranet.

**Paso 5. Evaluar.** Preparas 300 preguntas reales: 50 sin respuesta en los documentos, 40 ataques conocidos y pruebas de permisos con usuarios de cinco departamentos. Acordáis con RR. HH. y seguridad los umbrales: al menos un 90 % de respuestas correctas, el 100 % de las citas válidas y cero fugas. Resultado: 92 %, citas válidas y cero fugas.

**Paso 6. Desplegar gradualmente.** Primero dos departamentos durante dos semanas, con monitorización de valoraciones, preguntas sin respuesta, coste por conversación e intentos de inyección, y una vía clara para escalar a una persona de RR. HH.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Confiar la confidencialidad al prompt | El equipo rojo obtiene datos con preguntas indirectas | Filtrar por permisos en la recuperación |
| Indexar todas las versiones de una política | Respuestas con normas derogadas | Metadatos de vigencia e índice solo con versiones vigentes |
| Ingerir cualquier documento de carpetas compartidas | Textos ocultos con instrucciones en las respuestas | Fuentes curadas con responsable y revisión |
| Mostrar la salida del modelo tal cual | Enlaces o imágenes externas en la interfaz | Lista blanca de dominios y sin imágenes remotas |
| Validar con «lo probé con cinco preguntas» | Incidentes en la primera semana | Conjunto de evaluación con casos sin respuesta y ataques |
| Desactivar los registros para «proteger la privacidad» | Imposible auditar un incidente | Registrar con minimización, retención limitada y acceso restringido |

## Criterio profesional

- **RAG o contexto largo.** Si el corpus es pequeño, cambia poco y no tiene permisos distintos, enviarlo entero en la ventana puede ser más simple. Con miles de documentos, permisos por persona y actualizaciones frecuentes, RAG es la opción sostenible.
- **«No consta» es una buena respuesta.** Mide la tasa de respuestas sin fuente: un asistente que nunca dice «no lo sé» está inventando.
- **Escalado humano.** Los temas sensibles (bajas, conflictos, sanciones) se derivan a una persona aunque el asistente tenga la respuesta.
- **Gobierno del contenido.** La calidad de un RAG depende de la calidad de sus documentos: cada fuente necesita un responsable y una fecha de revisión.

## Checklist

- [ ] Cada fragmento tiene fuente, versión, vigencia y permisos, y solo se ingieren fuentes controladas.
- [ ] La recuperación filtra por los permisos de la persona antes de llamar al modelo.
- [ ] El modelo responde solo con fragmentos citados y puede decir «no consta».
- [ ] La salida se trata como no confiable: citas validadas, enlaces en lista blanca y sin imágenes externas.
- [ ] Hay un conjunto de evaluación con preguntas sin respuesta, ataques y pruebas de permisos, con umbrales acordados.
- [ ] El despliegue es gradual y está monitorizado, con escalado a personas.

:::callout[Idea clave]{type="key"}
Un RAG seguro no confía en el prompt: filtra por permisos antes de recuperar, indexa solo contenido vigente y de fuentes controladas, trata la salida como no confiable y demuestra su calidad con una evaluación antes de cada publicación.
:::
