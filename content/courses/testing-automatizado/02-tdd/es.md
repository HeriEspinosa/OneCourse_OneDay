---
title: Desarrollo guiado por pruebas (TDD)
slug: desarrollo-guiado-por-pruebas-tdd
objective: Implementar una función a partir de sus pruebas siguiendo el ciclo rojo, verde y refactorizar.
minutes: 50
---

## Primero la prueba, después el código

En **TDD** (*Test-Driven Development*) escribes la prueba **antes** que el código. Parece al revés, pero cambia la pregunta: en lugar de «¿cómo lo programo?», empiezas por «¿qué debe hacer exactamente?». Las pruebas se convierten en la especificación ejecutable.

## El ciclo

1. **Rojo:** escribe una prueba pequeña para un comportamiento que todavía no existe. Ejecútala y comprueba que **falla** (si pasa sin código, la prueba no sirve).
2. **Verde:** escribe el código **mínimo** para que pase. Sin adelantarte.
3. **Refactorizar:** con todo en verde, mejora nombres, elimina duplicación y simplifica. Las pruebas te avisan si rompes algo.

Repite con el siguiente comportamiento. Cada vuelta dura minutos.

## Un ejemplo: leer duraciones

Queremos `parseDuration('1h 30m')` → `90` minutos. Las pruebas van creciendo de lo simple a lo difícil:

```ts
it('lee solo minutos', () => expect(parseDuration('45m')).toBe(45));
it('lee horas y minutos', () => expect(parseDuration('1h 30m')).toBe(90));
it('ignora mayúsculas y espacios de más', () => expect(parseDuration(' 1H 5M ')).toBe(65));
it('rechaza unidades desconocidas', () => expect(parseDuration('5s')).toBeNull());
```

Fíjate en las últimas: los **casos límite** (vacío, unidades desconocidas, orden incorrecto, decimales) son donde viven los errores en producción. TDD te obliga a decidir qué pasa con ellos antes de escribir la primera línea.

## Cuándo encaja

TDD brilla en lógica de negocio con reglas claras: cálculos, validaciones, transformaciones de datos o analizadores como este. Para explorar una interfaz o un prototipo desechable suele bastar con probar después. Lo importante es el hábito: **ninguna corrección de un error sin una prueba que lo reproduzca primero**.

:::callout[Las pruebas visibles son tu especificación]{type="tip"}
En la práctica tienes las pruebas escritas, como en TDD. Léelas antes de programar: definen el formato exacto, cuándo devolver `null` y qué entradas son válidas.
:::
