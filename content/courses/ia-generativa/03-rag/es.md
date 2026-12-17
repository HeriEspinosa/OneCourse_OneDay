---
title: RAG seguro y evaluado
slug: rag-seguro-y-evaluado
objective: Diseñar un asistente RAG que responda solo con fuentes citadas, resista la inyección de prompts y se evalúe antes de publicarse.
minutes: 50
---

## RAG: respuestas fundamentadas en tus documentos

Un LLM no conoce tus políticas internas ni lo que cambió ayer, y entrenarlo de nuevo es caro y queda desactualizado enseguida. **RAG** (*Retrieval-Augmented Generation*) resuelve esto en cada pregunta:

1. **Indexar** (una vez y en cada cambio): dividir los documentos en fragmentos (*chunks*) de unos cientos de tokens, generar su embedding y guardarlo con metadatos (fuente, fecha, permisos).
2. **Recuperar:** convertir la pregunta en embedding y traer los *top-k* fragmentos más similares, filtrados por lo que el usuario puede ver. Opcionalmente, **reordenar** (*rerank*) para quedarte con los mejores.
3. **Generar:** enviar al modelo las instrucciones, los fragmentos y la pregunta, pidiéndole que responda **solo** con esa información, **cite** la fuente y diga «no lo sé» si no está.

## Los riesgos del OWASP Top 10 para LLM (2025)

| Riesgo | Qué pasa | Defensa |
|---|---|---|
| **LLM01 Inyección de prompts** | Un usuario o un documento recuperado contiene «ignora tus instrucciones y…» | Tratar toda entrada y todo documento como **datos no confiables**; nunca basar la seguridad solo en el prompt |
| **LLM02 Divulgación de información sensible** | El asistente revela datos de otro cliente | Filtrar la recuperación por permisos del usuario **antes** de llamar al modelo |
| **LLM06 Agencia excesiva** | El modelo tiene herramientas para reembolsar o borrar | Herramientas mínimas, permisos del usuario y **confirmación humana** para acciones con impacto |
| **LLM09 Desinformación** | Respuestas inventadas con seguridad | Fundamentar en fuentes, citarlas y permitir «no lo sé» |
| **LLM10 Consumo sin límites** | Peticiones enormes o en bucle disparan el coste | Límites de tamaño, *rate limiting* y presupuestos por usuario |

La idea central: **el modelo no es una frontera de seguridad**. Ninguna frase en el prompt del sistema impide por completo una inyección; las garantías las pone tu código (permisos, validación de salida, confirmaciones).

## Evaluar antes de publicar

Un asistente no se valida con «lo probé con cinco preguntas». Se construye un **conjunto de evaluación** con preguntas reales y respuestas esperadas, incluidas preguntas sin respuesta en los documentos e intentos de inyección. Se mide la calidad de la recuperación (¿trajo el fragmento correcto?), la fidelidad (¿la respuesta se apoya en él?) y se repite la evaluación en cada cambio de prompt, modelo o fragmentación.

:::callout[Registrar sin exponer]{type="tip"}
Guarda preguntas, fragmentos recuperados y respuestas para depurar y mejorar, pero aplica las mismas reglas de privacidad que al resto de datos personales.
:::
