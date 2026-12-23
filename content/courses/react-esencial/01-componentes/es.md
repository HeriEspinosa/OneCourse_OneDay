---
title: Componentes, props y listas
slug: componentes-props-y-listas
objective: Dividir una interfaz en componentes puros que reciben props y renderizar listas con claves estables.
minutes: 50
---

## Situación real

Te incorporas a una tienda en línea cuya página de catálogo es un único archivo de 1 800 líneas. Cada cambio rompe algo: al reordenar la lista de favoritos, la nota que el cliente había escrito en un producto aparece en otro; el mismo diseño de tarjeta está copiado en cinco sitios con pequeñas diferencias; y nadie se atreve a tocar el precio porque se calcula en tres lugares. Te piden reorganizar la página en componentes antes de añadir funciones nuevas.

## El concepto

**Un componente es una función que devuelve interfaz.** Su nombre empieza en mayúscula y devuelve **JSX**, una sintaxis parecida a HTML que se convierte en llamadas de JavaScript:

```jsx
function PriceTag({ amount, currency = 'EUR' }) {
  return <span className="price">{amount.toFixed(2)} {currency}</span>;
}

export function ProductCard({ product, children }) {
  return (
    <article>
      <h3>{product.name}</h3>
      <PriceTag amount={product.price} />
      {children}
    </article>
  );
}
```

**Las props** son los argumentos del componente. Viajan de padre a hijo y son de **solo lectura**: un componente nunca modifica sus props. Lo que cambia con el tiempo es **estado**, y vive en el componente que lo controla, normalmente el ancestro común más cercano de quienes lo usan. A esto se le llama **elevar el estado**.

**Componentes puros.** Con las mismas props y el mismo estado, el componente devuelve el mismo JSX y no provoca efectos secundarios durante el renderizado: no modifica variables externas, no hace peticiones y no toca el DOM a mano. Esta regla permite que React renderice dos veces en desarrollo con `StrictMode` para detectar errores, y que el **React Compiler**, estable desde octubre de 2025, memorice componentes automáticamente.

**Datos derivados.** Si un valor se puede calcular a partir de props o estado, se calcula durante el render; no se guarda como estado aparte. La lista filtrada se deriva del texto de búsqueda y de los productos. Guardarla duplicaría datos que acabarían desincronizados.

**Listas y la prop `key`.** Para pintar una colección se usa `map`, y cada elemento necesita una `key` **estable y única entre hermanos**, normalmente el id de la base de datos:

```jsx
<ul>
  {products.map((p) => <li key={p.id}>{p.name}</li>)}
</ul>
```

React usa la `key` para saber qué elemento es cuál entre renderizados. Con el **índice** del array, al reordenar o filtrar, el estado de una fila acaba en otra. `Math.random()` tampoco sirve, porque cambia en cada render y obliga a recrear todos los elementos.

**Composición antes que herencia.** En React no se heredan componentes: se componen. Un `Card` que recibe `children` sirve para cualquier contenido sin multiplicar variantes.

## Ejemplo trabajado

**Paso 1. Dibujar cajas.** Sobre una captura del catálogo se marcan las piezas: `SearchBar`, `ProductList`, `ProductCard`, `PriceTag` y `FavoriteNote`.

**Paso 2. Decidir el estado mínimo.** Solo dos datos cambian por la interacción: el texto de búsqueda y las notas de favoritos. Los productos llegan como prop. La lista filtrada y el número de resultados se **calculan**.

**Paso 3. Ubicar el estado.** El texto de búsqueda lo usan `SearchBar` y `ProductList`, así que vive en su padre, `CatalogPage`, y baja como prop.

**Paso 4. Corregir las claves.** La lista de favoritos usaba `key={index}`. Al reordenar, la nota de la fila 1 quedaba en el producto que ahora ocupaba esa posición. Con `key={product.id}`, cada nota sigue a su producto.

**Paso 5. Un único precio.** `PriceTag` concentra el formato del precio. Los cinco diseños de tarjeta pasan a ser un `ProductCard` que recibe `children` para el contenido variable.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Modificar props | Cambios que no se ven o que afectan a otro componente | Tratar las props como solo lectura y elevar el estado |
| `key={index}` en listas que cambian | Estado de una fila que aparece en otra | Usar el id estable del dato |
| Guardar como estado algo derivable | Datos que se desincronizan | Calcularlo durante el render |
| Efectos secundarios en el render | Comportamientos distintos con `StrictMode` | Moverlos a eventos o efectos |
| Componentes gigantes | Archivos de cientos de líneas que nadie entiende | Dividir por responsabilidad visual |
| Variantes copiadas en lugar de composición | El mismo diseño con diferencias sutiles | Un componente con `children` y props |

## Criterio profesional

- **Divide por responsabilidad.** Un componente debería hacer una cosa; si su nombre necesita «y», probablemente son dos.
- **El estado, lo más abajo posible y lo más arriba necesario.** Vive en el ancestro común más cercano de quienes lo usan.
- **La pureza no es estética.** Es lo que permite a React y al compilador optimizar sin sorpresas.
- **Claves que vienen de los datos.** Si los datos no tienen id, créalo al recibirlos, no al renderizar.

## Checklist

- [ ] Cada componente tiene una responsabilidad clara.
- [ ] Las props nunca se modifican.
- [ ] Guardo como estado solo lo mínimo y derivo el resto.
- [ ] Las listas usan claves estables que vienen de los datos.
- [ ] El renderizado no tiene efectos secundarios.
- [ ] Uso composición con `children` en lugar de variantes copiadas.

:::callout[Idea clave]{type="key"}
Una interfaz React es un árbol de componentes puros: reciben props de solo lectura, guardan el estado mínimo en el lugar adecuado, derivan el resto durante el render y pintan las listas con claves estables.
:::
