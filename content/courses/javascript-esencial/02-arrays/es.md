---
title: Transformación de listas con filter, map y reduce
slug: arrays
objective: Transformar y agregar listas de datos con filter, map y reduce sin mutar el array original.
minutes: 50
---

## Situación real

Formas parte del equipo de analítica operativa de una plataforma logística. Cada hora llega un arreglo con miles de lecturas numéricas de sensores y registros de envíos. Tus compañeros escriben bucles `for` anidados con contadores mutables (`let i = 0; let total = 0;`) y llaman a `.push()` y `.sort()` directamente sobre el array que pasó otro módulo. El resultado: bugs silenciosos en el panel de control porque ordenar una lista para mostrar el top 5 alteraba también el orden cronológico en la gráfica vecina.

Para procesar colecciones de datos de forma declarativa, legible y libre de mutaciones accidentales, el estándar en JavaScript moderno es encadenar **`filter`**, **`map`** y **`reduce`** (junto con los métodos no mutantes de ES2023+ como `toSorted` y `toReversed`).

## El concepto

Piensa en una transformación de arrays como una **línea de ensamblaje inmutable**: el array original entra intacto y cada etapa produce un valor nuevo sin modificar el anterior. Los tres métodos fundamentales responden a tres preguntas distintas:

1. **`filter(predicado)` — ¿Qué elementos pasan?**
   Devuelve un **nuevo array** (de longitud menor o igual) que contiene solo los elementos donde el predicado devuelve `true`. Ejemplo: quedarse únicamente con los pedidos pagados o los números pares (`n % 2 === 0`).
2. **`map(transformador)` — ¿En qué se convierte cada elemento?**
   Devuelve un **nuevo array de exactamente la misma longitud**, aplicando la transformación 1 a 1 sobre cada elemento. Ejemplo: convertir precios de dólares a euros o extraer el campo `amount` de cada factura.
3. **`reduce(acumulador, valorInicial)` — ¿Cómo se resume todo en un único resultado?**
   Recorre la lista acumulando un valor (un número, un objeto agrupado o un nuevo array) a partir de un **valor inicial explícito** (`0` para sumas, `{}` para índices).

Una regla técnica crucial en JavaScript: el operador resto `%` conserva el signo del dividendo, así que `-4 % 2 === -0`, que en comparación estricta con cero cumple `-0 === 0` (`true`), mientras que `-3 % 2 === -1` (¡no `1`!). Por eso, para detectar números pares usa siempre **`n % 2 === 0`**, nunca `n % 2 !== 1`, porque fallaría con impares negativos.

## Ejemplo trabajado

Supón que recibes un lote de variaciones enteras de inventario y necesitas sumar únicamente los movimientos pares (incluyendo ajustes negativos) sin alterar el array de entrada:

```js
const adjustments = [12, -3, -4, 7, 0, 8, -5];

// Paso 1: seleccionar solo enteros pares (funciona con positivos, cero y negativos)
const evenAdjustments = adjustments.filter((n) => n % 2 === 0);
// [12, -4, 0, 8]

// Paso 2: acumular la suma arrancando SIEMPRE en valor inicial 0
const totalEven = evenAdjustments.reduce((sum, n) => sum + n, 0);
// 16

// En producción suelen encadenarse en un pipeline limpio y expresivo:
function sumEven(numbers) {
  return numbers
    .filter((n) => n % 2 === 0)
    .reduce((sum, n) => sum + n, 0);
}

sumEven([]);              // 0 (gracias al valor inicial 0 de reduce)
sumEven([-2, -3, -4]);    // -6
sumEven([1, 3, 5]);       // 0
```

Observa la seguridad del valor inicial `0` en `reduce((sum, n) => sum + n, 0)`: cuando `numbers` llega vacío (`[]`) o cuando `filter` descarta todos los elementos (`[1, 3, 5]`), `reduce` devuelve `0` sin lanzar `TypeError: Reduce of empty array with no initial value`.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Omitir el valor inicial en `reduce` | Tu función pasa con arrays poblados pero explota con `TypeError` al recibir `[]` | Pasa siempre el segundo argumento a `reduce` (`0`, `{}`, `[]`) |
| Comprobar paridad con `n % 2 === 1` para impares o `n % 2 !== 1` para pares | Los números impares negativos (`-3 % 2 === -1`) se cuelan como pares | Comprueba pares con `n % 2 === 0` e impares con `n % 2 !== 0` |
| Usar `map` cuando solo quieres efectos secundarios (guardar o imprimir) | Creas un array lleno de `undefined` que nadie usa | Usa `forEach` o `for...of` para efectos secundarios; reserva `map` para producir un nuevo array |
| Llamar a `.sort()` o `.reverse()` directamente sobre el parámetro recibido | Otro componente que comparte la referencia ve sus datos reordenados por sorpresa | Usa `.toSorted(...)` / `.toReversed()` (ES2023+) o copia primero con `[...arr].sort(...)` |
| Olvidar `return` en el callback de `filter`, `map` o `reduce` | `filter` devuelve `[]` y `reduce` produce `NaN` | Devuelve siempre el nuevo valor o usa arrow function de expresión única |

## Criterio profesional

La regla de oro en código de equipo es elegir el método que **comunique la intención a primera vista**: `filter` para seleccionar, `map` para proyectar, `reduce` para agregar, `some`/`every` para condiciones booleanas y `find` para localizar el primer elemento coincidente (sin filtrar toda la lista innecesariamente).

¿Cuándo **no** encadenar tres o cuatro pasos? Cuando proceses millones de registros en un bucle crítico de latencia donde crear tres arrays intermedios presione la memoria: ahí un único `reduce` o un `for...of` limpio evita asignaciones extra. En el 95 % del código de aplicación (listas de decenas o miles de filas), `filter` + `map` + `reduce` gana por claridad y menor tasa de errores.

## Checklist

- [ ] Elegiste el método adecuado según la intención (`filter`, `map`, `reduce`, `find`, `some`).
- [ ] Incluiste siempre un valor inicial explícito en `reduce` para soportar listas vacías.
- [ ] Comprobaste casos con números negativos (`-3 % 2 === -1`) y con el valor `0`.
- [ ] Ninguna operación muta el array recibido por parámetro (`toSorted` o copia previa cuando ordenas).
- [ ] Verificaste la función con listas vacías, de un solo elemento y sin coincidencias.

:::callout[Idea clave]{type="key"}
`filter` selecciona, `map` transforma 1 a 1 y `reduce` resume en un único valor: encadenarlos con valor inicial explícito mantiene tus datos inmutables y tu lógica legible de arriba abajo.
:::
