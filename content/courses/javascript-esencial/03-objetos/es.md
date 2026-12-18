---
title: Objetos y desestructuración
slug: objetos
objective: Modelar información real con objetos y extraer sus datos con desestructuración.
minutes: 35
---

## Un objeto describe una cosa

Si un array es una lista, un **objeto** es una ficha: agrupa datos relacionados bajo **claves** con nombre. Un usuario, un pedido o un producto se modelan naturalmente como objetos.

```js
const pedido = {
  id: 'A-1024',
  cliente: 'Ana',
  total: 349.9,
  pagado: true,
};

pedido.cliente;   // 'Ana'
pedido['total'];  // 349.9
pedido.envio;     // undefined (la clave no existe)
```

Leer una clave que no existe no lanza un error: devuelve `undefined`. Es una de las fuentes de errores más comunes, así que acostúmbrate a revisar qué claves tiene realmente tu objeto.

## Modificar y agregar propiedades

Los objetos son mutables, incluso si los declaras con `const`. `const` impide **reasignar la variable**, no cambiar su contenido:

```js
const producto = { nombre: 'Taza', precio: 90 };
producto.precio = 80;     // permitido
producto.stock = 12;      // agrega una propiedad nueva
```

## Desestructuración: sacar lo que necesitas

La **desestructuración** extrae propiedades en variables con una sola línea:

```js
const { cliente, total } = pedido;
// cliente = 'Ana', total = 349.9
```

También funciona en los parámetros de una función, lo que hace muy claro qué datos usa:

```js
const resumen = ({ cliente, total }) => `${cliente}: $${total}`;
```

## Copiar sin modificar el original

Para crear un objeto nuevo basado en otro, usa el **operador de propagación** (`...`). Así no alteras el original, una práctica clave en aplicaciones modernas:

```js
const actualizado = { ...pedido, pagado: false };
```

:::callout[Cuidado con las copias]{type="warning"}
`const copia = pedido` **no** copia nada: ambas variables apuntan al mismo objeto. Si cambias `copia`, cambias `pedido`.
:::

## Recorrer un objeto

`Object.keys`, `Object.values` y `Object.entries` convierten un objeto en arrays, y ahí ya sabes usar `map`, `filter` y `reduce`.

## Datos anidados y lectura segura

Los datos reales vienen anidados: un pedido tiene un cliente, que tiene una dirección. Si algún nivel falta, `pedido.cliente.direccion.ciudad` lanza *TypeError: Cannot read properties of undefined*. Dos operadores lo evitan:

```js
const ciudad = pedido.cliente?.direccion?.ciudad ?? 'Sin ciudad';
```

- `?.` (encadenamiento opcional) se detiene y devuelve `undefined` si el valor de la izquierda es `null` o `undefined`.
- `??` da un valor por defecto **solo** si lo de la izquierda es `null` o `undefined`. A diferencia de `||`, respeta el `0` y la cadena vacía: `stock ?? 10` deja `0` como `0`, mientras que `stock || 10` lo convertiría en `10`.

## JSON: objetos que viajan

Las APIs envían objetos como texto **JSON**. `JSON.stringify(pedido)` lo convierte en texto y `JSON.parse(texto)` lo devuelve a objeto. JSON solo admite datos: las funciones y los `undefined` desaparecen, y las fechas llegan como texto, así que conviértelas con `new Date(...)` al recibirlas.

En la práctica responderás preguntas sobre objetos reales. Cada intento genera preguntas y valores distintos, así que lo que cuenta es entender el concepto, no memorizar respuestas.
