---
title: El bucle de agente con salvaguardas
slug: el-bucle-de-agente-con-salvaguardas
objective: Implementar un bucle de agente con lista blanca de herramientas, validación de argumentos y un presupuesto máximo de pasos.
minutes: 55
---

## Situación real

Eres ingeniera de IA en una fintech. Un agente concilia cada noche los cobros de la pasarela con los apuntes contables y abre incidencias cuando no cuadran. Una madrugada, un cobro con un formato inesperado hizo que el agente repitiera la misma consulta **400 veces**: la factura del proveedor de modelos subió 180 dólares en una noche. En la misma ejecución, el agente intentó llamar a `approve_payment`, una herramienta que ni siquiera debía conocer, porque alguien la había dejado registrada en el entorno de pruebas. Te piden un núcleo de bucle que no pueda volver a hacer ninguna de las dos cosas.

## El concepto

Un **agente** es un LLM en un **bucle**: decide un paso, usa una herramienta, observa el resultado y vuelve a decidir, hasta terminar. A diferencia de un flujo fijo, el modelo elige el camino. Eso le da flexibilidad para tareas abiertas y también riesgos nuevos: bucles infinitos, gasto descontrolado y acciones no deseadas. El OWASP Top 10 para LLM 2026 los recoge como **LLM06 Consumo sin límites** y **LLM03 Agencia excesiva**.

Antes de construir un agente, pregúntate si lo necesitas. La recomendación práctica es empezar por lo más simple que funcione:

1. **Una sola llamada** con buen contexto.
2. **Flujos de trabajo** definidos en código: encadenar llamadas, enrutar según la petición, ejecutar en paralelo y combinar, o generar y evaluar en bucle con un número fijo de iteraciones.
3. **Agentes** solo cuando los pasos no se pueden prever y el beneficio justifica el coste y el riesgo.

Cuando sí necesitas un agente, el bucle lleva salvaguardas que no dependen del modelo:

| Salvaguarda | Qué evita |
|---|---|
| **Lista blanca de herramientas** | Que el modelo use funciones que no le corresponden |
| **Validación de argumentos** | Errores y ataques por argumentos malformados |
| **Presupuesto de pasos, tokens, dinero y tiempo** | Bucles infinitos y facturas inesperadas |
| **Errores como observación** | Que un fallo rompa el bucle: el modelo ve el error y corrige |
| **Aprobación humana** | Acciones irreversibles sin supervisión |
| **Traza de cada paso** | No poder auditar qué hizo el agente y por qué |

Los SDK de agentes de los principales proveedores y los *frameworks* de orquestación implementan el bucle por ti, pero la lista blanca, los presupuestos y las aprobaciones siguen siendo **tu** responsabilidad de diseño.

## Ejemplo trabajado

**Paso 1. Lista blanca por agente.** El agente de conciliación solo recibe `find_ledger_entry`, `get_gateway_charge` y `open_incident`. `approve_payment` no existe para él, aunque esté registrada en el sistema.

**Paso 2. El núcleo del bucle:**

```js
async function runAgent(task, { maxSteps = 15, maxCostUsd = 0.5 }) {
  const history = [task];
  let costUsd = 0;
  for (let step = 0; step < maxSteps; step++) {
    const action = await model.next(history);              // el modelo propone
    costUsd += action.costUsd;
    if (costUsd > maxCostUsd) return { status: 'budget_exceeded', history };
    if (action.type === 'final') return { status: 'done', answer: action.answer };
    const tool = Object.hasOwn(ALLOWED_TOOLS, action.name) ? ALLOWED_TOOLS[action.name] : null;
    const check = tool ? tool.schema.safeParse(action.args) : null;
    const result = !tool
      ? { error: 'unknown_tool' }
      : !check.success
        ? { error: 'invalid_args' }
        : await tool.run(check.data);
    trace.record({ step, action, result });                   // auditoría
    history.push({ role: 'tool', name: action.name, result }); // observación
  }
  return { status: 'max_steps', history };
}
```

`Object.hasOwn` evita que un nombre como `constructor` o `toString` se cuele por la cadena de prototipos del objeto de herramientas.

**Paso 3. Detener la espiral.** Además del límite de pasos, el bucle detecta repeticiones: si el agente pide tres veces la misma herramienta con los mismos argumentos, se detiene y abre una incidencia para una persona.

**Paso 4. Evaluar.** Un conjunto fijo de 60 conciliaciones reales, ejecutado cinco veces cada una, mide la tasa de éxito, los pasos y el coste medios y los intentos de usar herramientas no permitidas. La métrica **pass^k** (que las *k* ejecuciones de la misma tarea salgan bien) revela agentes que aciertan «a veces».

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Usar un agente para un proceso fijo | Coste y variabilidad altos en tareas que siempre siguen los mismos pasos | Un flujo de trabajo en código |
| Bucle sin presupuesto | Ejecuciones de cientos de pasos en los registros | Límite de pasos, tokens, dinero y tiempo |
| Registrar todas las herramientas para todos los agentes | Llamadas a funciones que no tocan | Lista blanca por agente y por tarea |
| Lanzar excepciones ante un error de herramienta | El agente se detiene sin intentar corregirse | Devolver el error como observación |
| Evaluar con una sola ejecución | Agentes que fallan en producción una de cada tres veces | Repetir cada tarea varias veces y medir pass^k |
| No guardar trazas | Imposible explicar una decisión del agente | Registrar paso, acción, argumentos y resultado |

## Criterio profesional

- **Presupuestos con sentido de negocio.** Una conciliación vale unos céntimos: un límite de 0,50 USD por tarea es generoso. Fija el presupuesto según el valor de la tarea, no según lo que «suele gastar».
- **Al agotar el presupuesto, falla de forma útil**: devuelve lo que tienes, el motivo y una incidencia para una persona.
- **Mínimo privilegio también para agentes.** Cada agente con sus herramientas y sus credenciales; un agente de lectura no debería poder escribir aunque el modelo lo pida.
- **Mide antes de ampliar.** Añade herramientas o autonomía solo cuando la evaluación demuestre que el agente es fiable con las actuales.

## Checklist

- [ ] Comprobé que un flujo fijo no resuelve la tarea antes de usar un agente.
- [ ] El agente tiene una lista blanca propia de herramientas.
- [ ] Cada argumento se valida con un esquema antes de ejecutar.
- [ ] Hay límites de pasos, coste y tiempo, y detección de repeticiones.
- [ ] Los errores vuelven al modelo como observación y las acciones irreversibles requieren aprobación.
- [ ] Evalúo con tareas repetidas y guardo la traza de cada paso.

:::callout[Idea clave]{type="key"}
El modelo decide el camino, pero el bucle pone los límites: solo herramientas permitidas, argumentos validados, presupuesto de pasos y coste, errores como observación y una traza de todo.
:::
