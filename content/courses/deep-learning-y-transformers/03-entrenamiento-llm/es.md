---
title: Cómo se entrena un LLM
slug: como-se-entrena-un-llm
objective: Ordenar las etapas de entrenamiento de un LLM y elegir entre prompting, RAG y ajuste fino según el problema.
minutes: 50
---

## Situación real

El director de tecnología de una aseguradora vuelve de un congreso convencido: «Tenemos 50 000 documentos de pólizas y procedimientos. Entrenemos nuestro propio LLM». Te pide una estimación de coste y plazos para el comité de la semana que viene. Para responder con rigor necesitas saber cómo se construye un LLM de principio a fin, cuánto cuesta cada etapa y qué alternativas resuelven el problema real: que el asistente responda con las pólizas vigentes y cite la fuente.

## El concepto

**1. Preentrenamiento.** El modelo aprende a **predecir el siguiente token** sobre billones de tokens de texto y código. Al intentar predecir bien, sus pesos acaban codificando gramática, conocimiento y patrones de razonamiento. Los datos se **curan**: se eliminan duplicados, se filtra la baja calidad y los datos personales, y se añaden **datos sintéticos** generados por otros modelos. Es la fase más cara y produce un **modelo base**, que completa texto pero no sigue instrucciones de forma fiable.

Las **leyes de escala** relacionan parámetros, datos y cómputo. La referencia de *Chinchilla* indica que, para un presupuesto de cómputo fijo, lo óptimo son unos **20 tokens por parámetro**. Hoy se entrenan modelos pequeños con muchos más tokens, porque un modelo pequeño y bien entrenado es más barato de servir. El coste de cómputo se estima con `FLOPs ≈ 6 × parámetros × tokens`.

**2. Entrenamiento intermedio.** Antes del ajuste final, se suele continuar el entrenamiento con datos seleccionados para ampliar la ventana de contexto y reforzar código, matemáticas o idiomas.

**3. Ajuste por instrucciones (SFT).** Con ejemplos de calidad de pregunta y respuesta, el modelo aprende el formato de un asistente: seguir instrucciones, respetar estructuras y usar herramientas. Unos pocos miles de ejemplos excelentes valen más que un millón de ejemplos ruidosos.

**4. Alineación y aprendizaje por refuerzo.**

- **RLHF:** personas comparan respuestas, se entrena un modelo de recompensa y se optimiza el LLM con aprendizaje por refuerzo.
- **DPO:** optimiza directamente a partir de pares de respuestas preferidas, sin un modelo de recompensa aparte.
- **Principios escritos:** una constitución guía la retroalimentación, a menudo generada por otro modelo.
- **Recompensas verificables (RLVR):** en matemáticas o código, la recompensa se comprueba automáticamente con la respuesta correcta o con tests. Es la base de los modelos de razonamiento.

**5. Evaluación y pruebas adversarias.** El modelo se mide en conjuntos de evaluación, vigilando la **contaminación** (preguntas del examen que se colaron en los datos de entrenamiento), y se somete a **red teaming** antes de publicarse.

## Ejemplo trabajado

**Paso 1. Estimar el preentrenamiento.** Un modelo pequeño de 8 000 millones de parámetros entrenado con 15 billones de tokens necesita:

`6 × 8 × 10⁹ × 15 × 10¹² = 7,2 × 10²³ FLOPs`

**Paso 2. Pasarlo a horas de GPU.** Con un rendimiento efectivo de 4 × 10¹⁴ FLOPs por segundo por GPU: `7,2 × 10²³ ÷ 4 × 10¹⁴ = 1,8 × 10⁹ segundos`, es decir, unas **500 000 horas de GPU**. A 2 USD la hora, cerca de **un millón de dólares solo en cómputo**, sin contar datos, equipo, pruebas fallidas ni ajuste posterior.

**Paso 3. Contrastarlo con el problema.** 50 000 documentos suman unos 100 millones de tokens, una fracción minúscula de lo que necesita un preentrenamiento. Además, las pólizas cambian cada trimestre y el asistente debe citar la fuente.

**Paso 4. Decidir:**

| Necesidad | Solución |
|---|---|
| Responder con pólizas vigentes y citarlas | **RAG** sobre los documentos |
| Tono y formato de la empresa | **Prompting** con instrucciones y ejemplos |
| Clasificar siniestros en 40 categorías propias con mucha consistencia | **Ajuste fino** de un modelo pequeño con unos miles de ejemplos revisados |
| Conocimiento general y razonamiento | Un modelo ya preentrenado, por API o de pesos abiertos |

**Paso 5. Presentarlo al comité:** RAG y prompting en semanas, ajuste fino solo donde la evaluación demuestre que hace falta, y ningún preentrenamiento.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Preentrenar para «enseñar» documentos internos | Presupuestos de millones para un problema de búsqueda | RAG sobre los documentos |
| Ajuste fino para datos que cambian | El modelo responde con versiones antiguas | Ajuste fino para comportamiento, RAG para datos |
| Miles de ejemplos de baja calidad | El modelo aprende errores y estilos inconsistentes | Pocos ejemplos, revisados y variados |
| Fiarse de un ranking público | Resultados brillantes que no se repiten con tus casos | Evaluación propia y privada |
| Olvidar la fecha de corte | Respuestas seguras y falsas sobre hechos recientes | Dar contexto actual con RAG o herramientas |
| Ajustar sin línea base | No sabes si el ajuste mejoró algo | Comparar con el modelo base bien instruido |

## Criterio profesional

- **De lo barato a lo caro:** prompting, luego RAG y, solo si la evaluación lo justifica, ajuste fino. Preentrenar casi nunca es la respuesta para una empresa.
- **El ajuste fino cambia el comportamiento, no el conocimiento.** Úsalo para formato, estilo o tareas muy repetidas, no para datos que cambian.
- **Los datos de calidad deciden.** En cualquier etapa, la curación y la revisión de los ejemplos pesan más que la cantidad.
- **Conoce el origen del modelo.** Saber cómo se entrenó y alineó explica sus fortalezas, sus sesgos y su fecha de corte.

## Checklist

- [ ] Sé ordenar las etapas: preentrenamiento, entrenamiento intermedio, ajuste por instrucciones, alineación y evaluación.
- [ ] Puedo estimar el cómputo de un entrenamiento con `6 × parámetros × tokens`.
- [ ] Distingo RLHF, DPO y recompensas verificables.
- [ ] Elijo entre prompting, RAG y ajuste fino según el problema.
- [ ] Evalúo con casos propios y no solo con rankings públicos.
- [ ] Tengo en cuenta la fecha de corte del modelo.

:::callout[Idea clave]{type="key"}
Un LLM se construye prediciendo el siguiente token a escala enorme y después se le enseña a seguir instrucciones y a preferir buenas respuestas. Una empresa casi nunca necesita preentrenar: combina prompting, RAG y, solo cuando la evaluación lo justifica, ajuste fino.
:::
