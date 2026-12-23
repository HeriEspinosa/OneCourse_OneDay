---
title: Cobertura y pruebas de mutación
slug: cobertura-y-pruebas-de-mutacion
objective: Medir la calidad real de una suite con cobertura de ramas y pruebas de mutación, e integrar umbrales razonables en la CI.
minutes: 50
---

## Situación real

Gabriel trabaja en Seguros Atalaya, en el módulo que calcula las primas de los seguros de coche. La CI exigía un 90 % de cobertura y el módulo tenía un 95 %. Aun así, un error llegó a producción: la regla «conductores con **más de** 25 años» se había escrito con `>=` en lugar de `>`, y los conductores de exactamente 25 años pagaban la tarifa equivocada.

La prueba existía y ejecutaba esa línea, así que la cobertura la contaba como probada. Pero solo comprobaba un conductor de 40 años y otro de 19: ningún valor en el borde. La cobertura decía que el código se *ejecutaba*; nadie había medido si las pruebas *detectarían* un cambio en él.

## El concepto

### Qué mide la cobertura

La **cobertura** indica qué partes del código se ejecutaron durante las pruebas. Vitest la calcula con `@vitest/coverage-v8` o con Istanbul y distingue varios tipos:

| Tipo | Qué cuenta | Qué se le escapa |
|---|---|---|
| **Líneas y sentencias** | Instrucciones ejecutadas | Ramas no tomadas dentro de una línea |
| **Ramas** | Cada camino de un `if`, `?:`, `&&` o `??` | Si el resultado se comprobó |
| **Funciones** | Funciones llamadas al menos una vez | Con qué datos se llamaron |

La cobertura de ramas es la más útil de las tres, pero ninguna dice si las pruebas comprueban algo. Una prueba sin `expect` puede dar un 100 %.

### Pruebas de mutación

Las **pruebas de mutación** miden si tu suite detecta errores. Una herramienta como **Stryker** introduce cambios pequeños en el código (**mutantes**): cambia `>` por `>=`, `+` por `-`, `true` por `false` o vacía un bloque. Después ejecuta las pruebas contra cada mutante:

- **killed:** alguna prueba falla; la suite detectó el cambio.
- **survived:** todas las pruebas pasan; un error así llegaría a producción.
- **no_coverage:** ninguna prueba ejecuta ese código.
- **timeout:** el mutante provoca un bucle infinito; cuenta como detectado.
- **compile_error** o **runtime_error:** el mutante no es válido y no cuenta.

La **puntuación de mutación** es detectados (killed + timeout) entre válidos (detectados + survived + no_coverage). Stryker también da una puntuación sobre el código cubierto, que excluye `no_coverage` y responde a otra pregunta: de lo que pruebas, ¿cuánto compruebas bien?

```json
{
  "testRunner": "vitest",
  "mutate": ["src/pricing/**/*.ts"],
  "thresholds": { "high": 80, "low": 60, "break": 70 },
  "incremental": true
}
```

El umbral `break` hace fallar la CI por debajo de ese valor. El modo `incremental` reutiliza resultados anteriores y solo vuelve a probar lo que cambió.

### El coste y dónde merece la pena

Las pruebas de mutación son caras: ejecutan la suite muchas veces. Úsalas en el código donde un error cuesta dinero o confianza (precios, impuestos, permisos y cálculos) y ejecútalas de forma incremental en los *pull requests* o completas por la noche. No tiene sentido aplicarlas a todo el código de interfaz.

## Ejemplo trabajado

Gabriel ejecutó Stryker sobre `src/pricing`. Con un 95 % de cobertura, la puntuación de mutación era del 64 %. Entre los 41 mutantes supervivientes estaba exactamente el error de producción: cambiar `>=` por `>` en la regla de edad no hacía fallar ninguna prueba.

Revisó los supervivientes por archivo, empezando por el de peor puntuación. La mayoría eran bordes sin probar: 25 años, 0 kilómetros y el último día de la póliza. Añadió casos con `it.each` en los límites exactos y comprobaciones del importe en lugar de «devuelve un número». Doce mutantes sobrevivían en código de registro sin efecto en el resultado: los marcó como ignorados con una justificación.

La puntuación subió al 86 %. El equipo fijó `break: 70` para el módulo de precios y añadió la ejecución incremental a cada *pull request* que tocara `src/pricing`. La regla de cobertura del 90 % se mantuvo como aviso, no como bloqueo.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Tomar la cobertura como prueba de calidad | Código ejecutado pero sin comprobar | Pruebas de mutación en el código crítico |
| Exigir un 100 % de cobertura | Pruebas vacías para llegar a la cifra | Umbral razonable y revisión de las ramas críticas |
| Mutación sobre todo el código en cada *commit* | CI lentísima | Modo incremental y alcance acotado |
| Matar mutantes con pruebas que fijan la implementación | Pruebas frágiles | Comprobar el resultado observable en los bordes |
| Ignorar mutantes sin justificación | La puntuación miente | Justificar cada exclusión en el código |

## Criterio profesional

Usa la cobertura para encontrar código sin probar y la mutación para saber si las pruebas que tienes detectarían un error. Son complementarias: una cobertura baja indica huecos; una puntuación de mutación baja con cobertura alta indica pruebas que ejecutan sin comprobar.

Cada mutante superviviente es una pregunta: ¿qué comportamiento no estoy comprobando? A veces la respuesta es una prueba nueva, a veces código muerto que sobra y, de vez en cuando, un mutante equivalente que no cambia el comportamiento.

## Checklist

- [ ] Miro la cobertura de ramas, no solo la de líneas.
- [ ] El código crítico tiene pruebas de mutación.
- [ ] Reviso los supervivientes empezando por el archivo con peor puntuación.
- [ ] Pruebo los valores exactos en los límites de cada regla.
- [ ] La CI usa un umbral `break` razonable y ejecución incremental.
- [ ] Cada mutante ignorado tiene una justificación.

:::callout[Idea clave]{type="key"}
La cobertura dice qué código se ejecuta; las pruebas de mutación dicen si tus pruebas detectarían un error en él. Aplica la mutación donde un fallo cuesta caro y trata cada mutante superviviente como una prueba que falta.
:::
