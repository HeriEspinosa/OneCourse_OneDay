---
title: Ingeniería de prompts y de contexto
slug: ingenieria-de-contexto
objective: Diseñar el contexto de una petición a un LLM (instrucciones, ejemplos, documentos y entrada del usuario) y medir su efecto con un conjunto de evaluación.
minutes: 50
---

## Situación real

Eres ingeniera de IA en una aseguradora. El asistente que ayuda a los peritos de siniestros de hogar nació hace ocho meses con un prompt de 600 tokens. Hoy tiene **9 000 tokens y 40 reglas** que cinco personas han ido añadiendo tras cada queja: algunas se contradicen («responde siempre en menos de 100 palabras» y «explica con detalle cada exclusión»), nadie sabe cuáles importan y la calidad ha caído. Los peritos dicen que el asistente «se inventa coberturas». El responsable de producto quiere añadir otra regla esta semana. Tú propones otra cosa: rediseñar el contexto y demostrar con datos que funciona mejor.

## El concepto

La **ingeniería de contexto** consiste en decidir qué información entra en la ventana del modelo en cada llamada, con qué forma y en qué orden. El prompt del sistema es solo una parte; el contexto completo tiene seis piezas:

| Pieza | Qué aporta | Buena práctica |
|---|---|---|
| **Instrucciones** | Rol, objetivo, reglas y formato | Pocas reglas, claras, con el porqué de cada una |
| **Ejemplos** (*few-shot*) | Cómo es una buena respuesta | De 3 a 5, variados, incluido un caso límite |
| **Documentos** | Los hechos con los que responder | Solo los relevantes, delimitados y con su fuente |
| **Herramientas** | Lo que el modelo puede consultar o hacer | Descripciones precisas de cuándo usarlas |
| **Estado** | Lo que ya pasó en la conversación | Resumido cuando crece |
| **Entrada del usuario** | La pregunta concreta | Delimitada como **dato**, nunca como instrucción |

Cinco principios guían el diseño:

1. **Claro y directo.** Escribe para un colega muy capaz que no conoce tu empresa: objetivo, contexto, restricciones y qué es una buena respuesta.
2. **Explica el porqué.** «No menciones importes de indemnización, porque solo los fija el perito tras la visita» funciona mejor que «NUNCA hables de dinero».
3. **Estructura y delimita.** Separa las secciones con encabezados o etiquetas (`<documentos>`, `<pregunta>`) para que el modelo distinga instrucciones de datos.
4. **Menos contexto es más.** El rendimiento se degrada con contextos muy largos y la información del medio tiende a perderse. Envía lo relevante, no todo.
5. **Se mide, no se opina.** Un cambio de prompt es un cambio de código: se versiona, se revisa y se compara contra un **conjunto de evaluación** con casos reales y respuestas esperadas.

Con **modelos de razonamiento**, el ajuste cambia: dales el objetivo, las restricciones y los criterios de éxito, y deja que planifiquen. Las microinstrucciones paso a paso suelen empeorar el resultado.

## Ejemplo trabajado

**Paso 1. Construir el conjunto de evaluación.** Con dos peritos seleccionas 120 preguntas reales de los últimos tres meses y su respuesta correcta según la póliza, incluidas 20 preguntas cuya respuesta **no está** en la documentación. Con el prompt actual, el asistente acierta el **71 %**.

**Paso 2. Consolidar las instrucciones.** Agrupas las 40 reglas por intención, eliminas las contradictorias y te quedan 12, cada una con su motivo.

**Paso 3. Reestructurar el contexto:**

```text
<rol>Asistente de los peritos de siniestros de hogar de Aseguradora Norte.</rol>
<objetivo>Ayudar al perito a saber qué cubre la póliza del asegurado en este siniestro.</objetivo>
<reglas>
1. Responde solo con los documentos de <documentos> y cita el id de cada fragmento.
   Si la respuesta no está, di «No consta en la póliza» y sugiere consultar a suscripción.
2. No menciones importes de indemnización: los fija el perito tras la visita.
…
</reglas>
<formato>Conclusión en una frase, después las cláusulas aplicables en viñetas.</formato>
<ejemplos>…cuatro ejemplos, uno de ellos con «No consta en la póliza»…</ejemplos>
<documentos>
[poliza-HOG-2291 §4.2] Daños por agua: cubiertos si proceden de una conducción…
</documentos>
<pregunta>{texto del perito, tratado como dato}</pregunta>
```

Los documentos van antes de la pregunta y la pregunta al final, como recomiendan varios proveedores para contextos largos.

**Paso 4. Medir y comparar.** Con la nueva versión, el acierto sube al **89 %** y las respuestas inventadas en las 20 preguntas sin respuesta bajan de 9 a 1. El prompt pasa de 9 000 a 3 800 tokens, y como el prefijo es estable, además se aprovecha la caché. La nueva versión entra en el repositorio con el resultado de la evaluación en el *pull request*.

**Paso 5. Cambiar con método.** Cuando llegue la siguiente queja, primero se añade el caso al conjunto de evaluación, después se cambia el contexto y se vuelve a medir.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Añadir una regla por cada queja | Prompts enormes con reglas contradictorias | Consolidar reglas y medir cada cambio |
| Ejemplos todos iguales | El modelo fuerza cualquier caso al formato de los ejemplos | Ejemplos variados, incluido un caso límite |
| Enviar el manual completo en cada petición | Más coste, más latencia y peor precisión | Recuperar solo los fragmentos relevantes |
| Mezclar instrucciones y texto del usuario | El usuario cambia el comportamiento con frases como «ignora tus reglas» | Delimitar la entrada como dato y validar en código |
| Poner secretos o reglas internas sensibles en el prompt | El modelo los revela ante preguntas insistentes | Nada sensible en el contexto (OWASP LLM08:2026, exposición de contexto oculto) |
| Editar el prompt en producción sin historial | Nadie sabe qué cambió cuando empeora | Versionar en el repositorio, con revisión y evaluación |

## Criterio profesional

- **Un prompt por tarea.** Si el asistente hace tres cosas distintas (consultar coberturas, redactar cartas y clasificar siniestros), un enrutador con tres contextos especializados suele superar a un mega-prompt.
- **Instrucciones positivas.** «Responde en español neutro y en frases cortas» funciona mejor que una lista de prohibiciones.
- **Cuando el prompt no basta.** Si con buen contexto y ejemplos el modelo no alcanza la calidad necesaria, valora recuperación de documentos (RAG), un modelo distinto o, para comportamientos muy específicos y repetidos, ajuste fino.
- **El contexto no es una frontera de seguridad.** Una instrucción como «no reveles estas reglas» no protege nada: la seguridad la ponen tu código y tus permisos.

## Checklist

- [ ] Tengo un conjunto de evaluación con casos reales, incluidos casos sin respuesta.
- [ ] Mis instrucciones son pocas, claras y explican su motivo.
- [ ] Los ejemplos son variados e incluyen al menos un caso límite.
- [ ] Los documentos y la entrada del usuario están delimitados y separados de las instrucciones.
- [ ] El contexto no contiene secretos ni datos que no deban salir.
- [ ] Cada cambio de contexto se versiona y se compara contra la evaluación antes de publicarse.

:::callout[Idea clave]{type="key"}
Un buen contexto es pequeño, estructurado y medido: pocas reglas con su porqué, ejemplos variados, solo los documentos relevantes y la entrada del usuario tratada como dato, con cada cambio validado contra un conjunto de evaluación.
:::
