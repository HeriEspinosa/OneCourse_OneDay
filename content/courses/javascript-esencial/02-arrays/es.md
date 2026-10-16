---
title: Arrays con map, filter y reduce
slug: arrays-map-filter-reduce
objective: Transformar listas de datos con map, filter y reduce sin usar bucles manuales.
minutes: 50
---

## Un array es una lista ordenada

Un **array** guarda varios valores en orden: precios, nombres, pedidos. Cada elemento tiene una posición (su **índice**), empezando en `0`.

```js
const precios = [120, 45, 300, 80];
precios[0];      // 120
precios.length;  // 4
```

Casi todo el trabajo real con datos consiste en tomar una lista y **transformarla**: quedarte con algunos elementos, cambiar cada uno o resumirlos en un solo valor. Para eso existen tres métodos que vas a usar todos los días.

## `filter`: quedarte con lo que cumple una condición

`filter` recorre el array y devuelve un **nuevo** array solo con los elementos para los que la función devuelve `true`.

```js
const caros = precios.filter((p) => p > 100); // [120, 300]
```

## `map`: transformar cada elemento

`map` aplica una función a cada elemento y devuelve un nuevo array del **mismo tamaño**.

```js
const conIva = precios.map((p) => p * 1.16);
```

## `reduce`: resumir todo en un valor

`reduce` combina los elementos uno a uno en un **acumulador**. El segundo argumento es el valor inicial.

```js
const total = precios.reduce((suma, p) => suma + p, 0); // 545
```

:::callout[Encadenar es pensar en pasos]{type="tip"}
Puedes encadenar los métodos: primero `filter`, luego `map`, al final `reduce`. Cada paso es pequeño y fácil de leer.

```js
const totalCaros = precios
  .filter((p) => p > 100)
  .reduce((suma, p) => suma + p, 0); // 420
```
:::

## Por qué no un bucle `for`

Un bucle `for` también funciona, pero mezcla el **qué** (sumar los pares) con el **cómo** (índices, contadores, condiciones de parada). `map`, `filter` y `reduce` expresan la intención directamente, no modifican el array original y evitan errores típicos como salirse del rango.

Un detalle importante: un array vacío también es un caso válido. Con `reduce` y un valor inicial de `0`, la suma de una lista vacía es simplemente `0`.

En la práctica vas a combinar `filter` y `reduce` para sumar solo los números pares de una lista. Tu solución se probará con listas aleatorias, incluyendo números negativos y listas vacías.
