---
title: Orquestación multiagente
slug: orquestacion-multiagente
objective: Decidir cuándo usar un sistema multiagente y diseñar su orquestación, el reparto de contexto y la comunicación entre agentes.
minutes: 50
---

## Situación real

Eres arquitecto de IA en una consultora. Los analistas piden a un agente informes como «compara precios, planes y posicionamiento de 12 competidores en el mercado de nóminas». Con un solo agente, cada informe tarda 40 minutos, llena el contexto con páginas web y se deja cuatro competidores sin analizar. Al mismo tiempo, otro equipo propone convertir el chatbot de preguntas frecuentes de recursos humanos en «un sistema de cinco agentes especializados». Te piden un criterio claro: cuándo merece la pena repartir el trabajo entre varios agentes y cómo hacerlo sin multiplicar costes y errores.

## El concepto

Un **sistema multiagente** reparte una tarea entre varios agentes, cada uno con su propio contexto, sus herramientas y sus instrucciones. Los patrones más usados son:

| Patrón | Cómo funciona | Encaja con |
|---|---|---|
| **Orquestador y trabajadores** | Un agente principal planifica, delega subtareas a subagentes en paralelo y sintetiza | Investigación amplia, tareas que se dividen en partes independientes |
| **Traspaso (*handoff*)** | Un agente de triaje pasa la conversación a un especialista con un resumen | Atención al cliente con áreas bien separadas |
| **Secuencia** | Cada agente transforma la salida del anterior | Procesos con etapas fijas |
| **Generador y evaluador** | Uno produce y otro critica hasta cumplir un criterio | Tareas con criterios de calidad claros |

La ventaja principal es **paralelizar y aislar el contexto**: cada subagente explora sin llenar la ventana del agente principal y devuelve solo un resumen. El coste también se multiplica: el equipo de Anthropic que construyó su sistema de investigación multiagente informó en 2025 de que consumía unas **15 veces más tokens** que una conversación normal. Por eso la regla es económica: el valor de la tarea tiene que justificar ese coste.

Funciona bien cuando las subtareas son **independientes**, la información supera lo que cabe en un contexto y la tarea es valiosa. Funciona mal cuando los agentes deben compartir y modificar el mismo estado constantemente (por ejemplo, varios agentes editando los mismos archivos de código) o cuando la tarea es sencilla.

Para comunicar agentes de **sistemas u organizaciones distintos** existe **A2A** (*Agent2Agent*), un protocolo abierto impulsado por Google en 2025 y cedido después a la Linux Foundation. Cada agente publica una **Agent Card** con sus capacidades, su dirección y cómo autenticarse, y los agentes intercambian tareas con estados, mensajes y artefactos sobre HTTP. La división del trabajo con MCP es clara: **MCP conecta un agente con herramientas y datos; A2A conecta agentes entre sí**.

Los riesgos propios están en el OWASP Top 10 for Agentic Applications: **ASI07 Insecure Inter-Agent Communication** (confiar sin verificar en otro agente) y **ASI08 Cascading Failures** (un error de un agente se propaga a todo el sistema).

## Ejemplo trabajado

**Paso 1. Decidir.** El informe de competidores es paralelizable (cada competidor se analiza por separado), supera un solo contexto y vale miles de euros para el cliente: multiagente justificado. El chatbot de preguntas frecuentes no: un solo agente con buen RAG es más barato y más fiable.

**Paso 2. Delegar con precisión.** El orquestador divide los 12 competidores en cuatro grupos de tres y envía a cada subagente una especificación explícita: objetivo, competidores asignados (y cuáles **no** son suyos), fuentes permitidas, formato de salida JSON (plan, precio mensual, moneda, fuente y fecha) y un presupuesto de 40 llamadas a herramientas.

**Paso 3. Validar antes de sintetizar.** El orquestador valida el JSON de cada subagente: un resultado sin fuente o con una moneda distinta de la pedida vuelve al subagente o se marca como dudoso, en lugar de pasar al informe.

**Paso 4. Observar.** Cada agente y cada llamada a herramienta generan un *span* de traza, de modo que un dato erróneo se rastrea hasta el subagente y la página que lo produjo.

**Resultado:** el informe tarda 9 minutos en lugar de 40, cubre los 12 competidores y cuesta unas seis veces más en tokens, un coste que la consultora acepta por el valor del entregable.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Multiagente para tareas simples | Coste multiplicado sin mejora de calidad | Un solo agente o un flujo fijo |
| Delegación vaga («investiga el mercado») | Subagentes que duplican trabajo o se salen del alcance | Especificación con objetivo, límites, formato y presupuesto |
| Varios agentes modificando el mismo estado | Conflictos y resultados incoherentes | Un único agente para tareas con estado compartido |
| Sintetizar sin validar | Un error de un subagente llega al informe final | Salidas estructuradas validadas antes de usarlas |
| Confiar en las respuestas de otro agente | Instrucciones inyectadas viajan entre agentes | Tratar su salida como dato no confiable y autenticar al emisor |
| Sin presupuesto por subagente | Un subagente consume horas y dinero | Límites de pasos, coste y tiempo por subagente |

## Criterio profesional

- **Empieza con un solo agente** y pasa a varios cuando la evaluación muestre que el contexto o la falta de paralelismo son el cuello de botella.
- **El orquestador es responsable del resultado.** Debe verificar, no solo pegar resúmenes.
- **A2A para cruzar fronteras.** Dentro de tu sistema, una llamada de función o un traspaso basta; A2A compensa cuando el otro agente pertenece a otro equipo, otro proveedor u otra empresa.
- **Mide coste por tarea completada**, no por llamada: un sistema multiagente más caro puede ser más barato si termina bien a la primera.

## Checklist

- [ ] Justifiqué el multiagente por paralelismo, tamaño de contexto y valor de la tarea.
- [ ] Cada subagente recibe objetivo, límites, fuentes, formato y presupuesto.
- [ ] Las salidas de los subagentes son estructuradas y se validan antes de sintetizar.
- [ ] Las respuestas de otros agentes se tratan como datos no confiables.
- [ ] Hay trazas por agente y por llamada a herramienta.
- [ ] Mido calidad y coste por tarea completada frente a la versión con un solo agente.

:::callout[Idea clave]{type="key"}
Varios agentes ganan cuando el trabajo se divide en partes independientes y valiosas: delega con especificaciones precisas, valida antes de sintetizar y trata a los demás agentes como fuentes no confiables.
:::
