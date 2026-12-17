---
title: Estado inmutable con useState y useReducer
slug: estado-inmutable-usestate-usereducer
objective: Escribir un reducer puro que actualice el estado de un carrito sin mutarlo, como lo exige useReducer.
minutes: 50
---

## El estado es una instantánea

`useState` devuelve el valor actual y una función para pedir un nuevo render con otro valor:

```jsx
const [count, setCount] = useState(0);
```

Llamar a `setCount` **no cambia** `count` en la ejecución actual: programa un nuevo render en el que `count` valdrá otra cosa. Por eso, si el siguiente valor depende del anterior, se usa la **función actualizadora**: `setCount((c) => c + 1)`. Así varias actualizaciones seguidas no se pisan.

## Nunca mutes: crea copias

React decide si algo cambió comparando **referencias** (`Object.is`). Si haces `cart.items.push(item)` y luego `setCart(cart)`, la referencia es la misma y React puede no volver a renderizar. Además, mutar rompe herramientas como el React Compiler y la depuración en el tiempo.

| En lugar de… | Haz… |
|---|---|
| `items.push(x)` | `[...items, x]` |
| `items.splice(i, 1)` | `items.filter((it) => it.id !== id)` |
| `item.qty = 3` | `items.map((it) => it.id === id ? { ...it, qty: 3 } : it)` |
| `items.sort()` | `items.toSorted()` |

## useReducer: toda la lógica en un solo lugar

Cuando un estado tiene varias formas de cambiar (añadir, quitar, vaciar…), `useReducer` concentra esas reglas en una función **pura**:

```jsx
function cartReducer(state, action) {
  switch (action.type) {
    case 'cleared':
      return { ...state, items: [] };
    default:
      return state;
  }
}

const [cart, dispatch] = useReducer(cartReducer, { items: [] });
dispatch({ type: 'cleared' });
```

El reducer recibe el estado actual y una **acción** (un objeto que describe *qué pasó*) y devuelve el **estado siguiente**. No hace peticiones, no lee la hora, no muta nada: con las mismas entradas siempre devuelve lo mismo. Eso lo hace trivial de probar sin navegador, exactamente lo que harás en la práctica.

:::callout[Acción desconocida, mismo estado]{type="tip"}
Si llega una acción que el reducer no reconoce, devuelve el **mismo** objeto `state`. React detecta que nada cambió y se ahorra el render.
:::
