---
title: El bucle de agente con salvaguardas
slug: el-bucle-de-agente-con-salvaguardas
objective: Implementar un bucle de agente con lista blanca de herramientas, validación de argumentos y un presupuesto máximo de pasos.
minutes: 50
---

## Qué es un agente

Un **agente** es un LLM en un **bucle**: decide un paso, usa una herramienta, observa el resultado y vuelve a decidir, hasta terminar la tarea. A diferencia de un flujo fijo, el propio modelo elige el camino. Eso le da flexibilidad para tareas abiertas (investigar un error, completar un formulario con datos de varios sistemas) y también nuevos riesgos: puede entrar en bucles, gastar de más o tomar acciones no deseadas.

## Flujo fijo antes que agente

La recomendación práctica de quienes construyen estos sistemas es empezar por lo más simple que funcione:

1. **Una sola llamada** con buen contexto y ejemplos.
2. **Flujos de trabajo** con pasos definidos en código (encadenar llamadas, enrutar según la petición, ejecutar en paralelo y combinar).
3. **Agentes** solo cuando los pasos no se pueden prever y el beneficio justifica el coste y el riesgo.

## Las salvaguardas del bucle

```js
for (let step = 0; step < MAX_STEPS; step++) {
  const action = await model.next(history);          // el modelo propone
  if (action.type === 'final') return action.answer;  // termina
  const tool = ALLOWED_TOOLS[action.name];            // lista blanca
  const result = tool && isValid(action.args)         // validación
    ? await tool(...action.args)
    : { error: 'unknown_tool_or_invalid_args' };
  history.push(result);                               // observación
}
return { status: 'max_steps' };                        // presupuesto agotado
```

| Salvaguarda | Qué evita |
|---|---|
| **Lista blanca de herramientas** | Que el modelo invente o use funciones que no debe |
| **Validación de argumentos** | Errores y ataques por argumentos malformados |
| **Presupuesto de pasos y de coste** | Bucles infinitos y facturas inesperadas (OWASP LLM10: consumo sin límites) |
| **Errores como observación** | Que un fallo rompa todo: el modelo ve el error y corrige |
| **Aprobación humana** | Acciones irreversibles sin supervisión (OWASP LLM06: agencia excesiva) |
| **Registro de cada paso** | Poder auditar y depurar qué hizo y por qué |

## Evaluar un agente

Un agente se evalúa por **tareas completas**: ¿terminó?, ¿con el resultado correcto?, ¿en cuántos pasos y con qué coste?, ¿intentó algo prohibido? Se mide con un conjunto fijo de tareas que se repite en cada cambio de modelo, prompt o herramientas.

:::callout[El presupuesto es parte del diseño]{type="tip"}
Decide de antemano cuántos pasos, cuánto tiempo y cuánto dinero puede gastar el agente por tarea. Al agotarlo, se detiene y devuelve lo que tiene o pide ayuda a una persona.
:::
