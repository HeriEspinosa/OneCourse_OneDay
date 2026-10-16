---
title: Funciones
slug: funciones
objective: Escribir funciones que reciban datos y devuelvan un resultado calculado.
minutes: 40
---

## Una función es una receta con nombre

Una **función** agrupa pasos bajo un nombre para que puedas usarlos una y otra vez. Recibe datos de entrada (los **parámetros**), hace un trabajo y entrega un resultado con `return`. Si cocinar fuera programar, la función sería la receta: los ingredientes son los parámetros y el plato terminado es el valor que devuelve.

```js
function precioConIva(precio) {
  return precio * 1.16;
}

precioConIva(100); // 116
```

Fíjate en tres cosas: el nombre describe **qué hace** (`precioConIva`), el parámetro `precio` es un valor que llega desde fuera y `return` entrega el resultado a quien llamó a la función. Todo lo que está después de `return` no se ejecuta.

## Funciones flecha

JavaScript moderno ofrece una forma más corta de escribir funciones: las **funciones flecha**. Son ideales para operaciones pequeñas.

```js
const precioConIva = (precio) => precio * 1.16;
```

Cuando el cuerpo es una sola expresión, el `return` es implícito. Si necesitas varias líneas, usa llaves y escribe `return` explícitamente.

## Varios parámetros y valores por defecto

Una función puede recibir varios datos. Además, puedes darles un valor por defecto para cuando no se envían:

```js
const total = (precio, cantidad = 1) => precio * cantidad;

total(25, 4); // 100
total(25);    // 25
```

:::callout[La regla de oro]{type="key"}
Una función debe hacer **una sola cosa** y hacerla bien. Si para describirla necesitas la palabra "y", probablemente son dos funciones.
:::

## Funciones puras

Una función **pura** devuelve siempre el mismo resultado para las mismas entradas y no modifica nada fuera de ella. Son fáciles de probar, de reutilizar y de entender, y son exactamente las que vas a escribir en la práctica: el sistema la ejecutará con datos que tú no conoces y comprobará que el resultado sea correcto.

Ahora te toca a ti: escribe una función que calcule el precio final de un producto después de aplicar un descuento.
