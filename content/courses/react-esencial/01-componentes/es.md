---
title: Componentes, props y listas
slug: componentes-props-y-listas
objective: Dividir una interfaz en componentes puros que reciben props y renderizar listas con claves estables.
minutes: 40
---

## Un componente es una función que devuelve interfaz

En React, cada pieza de la pantalla es un **componente**: una función de JavaScript cuyo nombre empieza en mayúscula y que devuelve **JSX**, una sintaxis parecida a HTML que se convierte en llamadas de JavaScript.

```jsx
function PriceTag({ amount, currency = 'USD' }) {
  return <span className="price">{amount.toFixed(2)} {currency}</span>;
}

export function ProductCard({ product }) {
  return (
    <article>
      <h3>{product.name}</h3>
      <PriceTag amount={product.price} />
    </article>
  );
}
```

Las **props** son los argumentos del componente. Viajan de padre a hijo y son de **solo lectura**: un componente nunca modifica sus props. Si algo tiene que cambiar, ese dato es **estado** y vive en el componente que lo controla.

## Componentes puros

React exige que el renderizado sea **puro**: con las mismas props y el mismo estado, el componente devuelve el mismo JSX y no provoca efectos secundarios (no modifica variables externas, no hace peticiones, no cambia el DOM a mano). Esta regla permite que React renderice dos veces en desarrollo (`StrictMode`) para detectar errores y que el **React Compiler**, estable desde octubre de 2025, memorice componentes automáticamente.

## Listas y la prop `key`

Para pintar una colección usas `map`. Cada elemento necesita una `key` **estable y única entre hermanos**, normalmente el id que viene de la base de datos:

```jsx
<ul>
  {products.map((p) => <li key={p.id}>{p.name}</li>)}
</ul>
```

React usa la `key` para saber qué elemento es cuál entre renderizados. Si usas el **índice** del array y la lista se reordena o se filtra, React puede mezclar el estado de una fila con otra (por ejemplo, el texto de un campo que queda en la fila equivocada). Tampoco sirve `Math.random()`: cambia en cada render y obliga a recrear todos los elementos.

:::callout[Composición antes que herencia]{type="tip"}
En React no se heredan componentes. Se **componen**: un `Card` recibe `children` y cualquier contenido se anida dentro. Así un mismo componente sirve para casos distintos sin multiplicar variantes.
:::

En la práctica decidirás qué es prop, qué es estado y cómo dar claves correctas a una lista.
