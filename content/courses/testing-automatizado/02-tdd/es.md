---
title: Desarrollo guiado por pruebas (TDD)
slug: desarrollo-guiado-por-pruebas-tdd
objective: Implementar una función a partir de sus pruebas siguiendo el ciclo rojo, verde y refactorizar.
minutes: 50
---

## Situación real

Paula trabaja en Jornada, una aplicación de registro de horas para consultoras. Los usuarios escriben cuánto han trabajado en un campo de texto libre: «1h 30m», «45m», «2 h». El analizador original se escribió en una tarde y cada mes aparecía un caso nuevo que lo rompía: «1h30m» sin espacio, «30m 1h» al revés o «1.5h» con decimales, que se guardaba como 5 horas.

Cada corrección arreglaba un caso y rompía otro, porque nadie sabía qué formatos debían aceptarse. Cuando Paula recibió el encargo de rehacerlo, empezó por una pregunta que el código original nunca respondió: ¿qué debe hacer exactamente esta función con cada entrada posible?

## El concepto

### Primero la prueba, después el código

En **TDD** (*Test-Driven Development*) escribes la prueba **antes** que el código. Parece al revés, pero cambia la pregunta: en lugar de «¿cómo lo programo?», empiezas por «¿qué debe hacer exactamente?». Las pruebas se convierten en la especificación ejecutable.

### El ciclo

1. **Rojo:** escribe una prueba pequeña para un comportamiento que todavía no existe. Ejecútala y comprueba que **falla**. Si pasa sin código, la prueba no sirve.
2. **Verde:** escribe el código **mínimo** para que pase, sin adelantarte.
3. **Refactorizar:** con todo en verde, mejora nombres, elimina duplicación y simplifica. Las pruebas te avisan si rompes algo.

Repite con el siguiente comportamiento. Cada vuelta dura minutos. El ritmo importa: pasos pequeños significan que, cuando algo falla, sabes exactamente qué lo ha roto.

### De lo simple a lo difícil

Las pruebas crecen en un orden deliberado: primero el caso más simple, después las combinaciones y al final los casos límite y los errores.

```ts
it('lee solo minutos', () => expect(parseDuration('45m')).toBe(45));
it('lee horas y minutos', () => expect(parseDuration('1h 30m')).toBe(90));
it('ignora mayúsculas y espacios de más', () => expect(parseDuration(' 1H 5M ')).toBe(65));
it('rechaza unidades desconocidas', () => expect(parseDuration('5s')).toBeNull());
```

Los **casos límite** (vacío, unidades desconocidas, orden incorrecto, decimales) son donde viven los errores en producción. TDD te obliga a decidir qué pasa con ellos antes de escribir la primera línea.

### Cuándo encaja

TDD brilla en lógica con reglas claras: cálculos, validaciones, transformaciones de datos o analizadores como este. Para explorar una interfaz o un prototipo desechable suele bastar con probar después. El hábito que nunca se negocia es otro: **ninguna corrección de un error sin una prueba que lo reproduzca primero**.

## Ejemplo trabajado

Paula reunió los formatos reales de los registros del último año y los convirtió en una lista de decisiones: se aceptan horas y minutos en ese orden, con o sin espacios, y en mayúsculas o minúsculas. Se rechazan decimales, unidades desconocidas, números sin unidad y el orden invertido.

Empezó en rojo con `'45m' → 45` y lo resolvió con una expresión regular mínima. Siguió con `'2h' → 120`, `'1h 30m' → 90` y `'1h30m' → 90`. Con cuatro pruebas en verde, refactorizó la expresión regular para que fuera legible y extrajo la conversión a minutos.

Después añadió los casos que habían causado incidencias: `'1.5h'` debía devolver `null`, no 5 horas, y `'30m 1h'` también. La prueba de los decimales falló en rojo, como se esperaba, y obligó a endurecer la expresión. Al terminar tenía catorce pruebas que documentaban cada decisión. Cuando soporte preguntó si «90» sin unidad era válido, la respuesta estaba en una prueba con nombre: «rechaza números sin unidad».

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Escribir varias pruebas antes de pasar la primera | Pasos grandes y fallos difíciles de aislar | Una prueba en rojo cada vez |
| No ver la prueba fallar | Pruebas que pasarían incluso sin código | Ejecutar siempre en rojo antes de programar |
| Escribir más código del necesario en verde | Lógica no especificada y sin probar | Lo mínimo; la siguiente prueba pedirá más |
| Saltarse la refactorización | Código que funciona pero nadie entiende | Refactorizar en cada vuelta con todo en verde |
| Corregir un error sin prueba | El error vuelve en la siguiente versión | Prueba que lo reproduce y después la corrección |

## Criterio profesional

TDD no es una religión, es una herramienta de diseño. Úsala donde las reglas son claras y el coste de un error es alto. Donde todavía estás descubriendo qué construir, explora primero y fija el comportamiento con pruebas en cuanto se estabilice.

Lee las pruebas como documentación: deben contar qué hace la función sin abrir el código. Si un nombre no explica la decisión que protege, cámbialo.

## Checklist

- [ ] Escribo una prueba pequeña y la veo fallar.
- [ ] Escribo el código mínimo para pasarla.
- [ ] Refactorizo con todas las pruebas en verde.
- [ ] Ordeno las pruebas de lo simple a los casos límite.
- [ ] Cada decisión de formato tiene una prueba con nombre claro.
- [ ] Cada error encontrado empieza por una prueba que lo reproduce.

:::callout[Idea clave]{type="key"}
TDD convierte las decisiones en pruebas antes de escribir el código: rojo para especificar, verde con lo mínimo y refactorizar con red de seguridad. Los casos límite se deciden al principio, no cuando llegan en producción.
:::
