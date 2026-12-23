---
title: Estado inmutable con useState y useReducer
slug: estado-inmutable-usestate-usereducer
objective: Escribir un reducer puro que actualice el estado de un carrito sin mutarlo, como lo exige useReducer.
minutes: 50
---

## Situación real

El carrito de una tienda falla de formas extrañas: a veces, al pulsar dos veces «añadir», solo suma uno; otras, el total no se actualiza hasta que el cliente cambia de página; y al poner la cantidad a cero, el producto se queda con 0 unidades en lugar de desaparecer. La lógica está repartida en seis manejadores de eventos que modifican el mismo objeto. Te piden reescribir la gestión del carrito para que sea predecible y se pueda probar.

## El concepto

**El estado es una instantánea.** `useState` devuelve el valor actual y una función para pedir un nuevo render con otro valor:

```jsx
const [count, setCount] = useState(0);
```

Llamar a `setCount` **no cambia** `count` en la ejecución actual: programa un nuevo render en el que `count` valdrá otra cosa. Si el siguiente valor depende del anterior, usa la **función actualizadora**, `setCount((c) => c + 1)`, para que varias actualizaciones seguidas no se pisen. React además agrupa varias actualizaciones del mismo evento en un solo render.

**Nunca mutes: crea copias.** React decide si algo cambió comparando **referencias** con `Object.is`. Si haces `cart.items.push(item)` y luego `setCart(cart)`, la referencia es la misma y React puede no volver a renderizar. Mutar también rompe el React Compiler, la memorización y la depuración.

| En lugar de… | Haz… |
|---|---|
| `items.push(x)` | `[...items, x]` |
| `items.splice(i, 1)` | `items.filter((it) => it.id !== id)` |
| `item.qty = 3` | `items.map((it) => it.id === id ? { ...it, qty: 3 } : it)` |
| `items.sort()` | `items.toSorted()` |

El operador de propagación (`...`) copia solo un nivel: en objetos anidados hay que copiar cada nivel que cambia.

**useReducer: toda la lógica en un solo lugar.** Cuando un estado tiene varias formas de cambiar, `useReducer` concentra las reglas en una función **pura**:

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

El reducer recibe el estado actual y una **acción**, un objeto que describe *qué pasó*, y devuelve el **estado siguiente**. No hace peticiones, no lee la hora y no muta nada: con las mismas entradas siempre devuelve lo mismo. Eso lo hace trivial de probar sin navegador. Si llega una acción desconocida, devuelve el **mismo** objeto `state`, y React detecta que nada cambió.

**¿useState o useReducer?** `useState` para valores independientes y sencillos. `useReducer` cuando varias acciones modifican el mismo estado, cuando las reglas de negocio importan o cuando quieres probar la lógica por separado. Para compartir el estado con componentes lejanos, se combina con **contexto**.

## Ejemplo trabajado

**Paso 1. Nombrar lo que pasa.** Las acciones del carrito son `added`, `removed`, `quantityChanged` y `cleared`. Se nombran en pasado porque describen hechos, no órdenes.

**Paso 2. `added`.** Si el producto ya está, se devuelve una lista nueva con ese producto y `qty + 1`; si no, se añade al final con `qty: 1`. El doble clic ya funciona: cada `dispatch` parte del estado anterior.

**Paso 3. `quantityChanged`.** Con una cantidad mayor que cero se crea una copia del producto con la nueva cantidad. Con cero o menos, el producto se **elimina**: se acaba el carrito con 0 unidades.

**Paso 4. El total, derivado.** `items.reduce((t, it) => t + it.price * it.qty, 0)` se calcula durante el render. Ya no puede quedar desactualizado.

**Paso 5. Probar sin navegador.** Cada caso es una llamada al reducer con un estado y una acción, y una comparación del resultado: exactamente lo que harás en la práctica.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Mutar y luego llamar al setter | La pantalla no se actualiza | Crear objetos y listas nuevos |
| `setCount(count + 1)` varias veces seguidas | Solo suma una vez | Función actualizadora `setCount((c) => c + 1)` |
| Leer el estado justo después de cambiarlo | Valor antiguo en la misma función | Calcular el siguiente valor en una variable |
| Copia superficial en objetos anidados | Cambios que aparecen en el estado anterior | Copiar cada nivel que cambia |
| Reducers con efectos secundarios | Comportamiento distinto en desarrollo | Peticiones y temporizadores fuera del reducer |
| Guardar el total como estado | Totales desactualizados | Derivarlo de los productos |

## Criterio profesional

- **El estado mínimo y explícito.** Guarda lo que no se puede calcular y deriva lo demás.
- **Acciones que describen hechos.** `quantityChanged` es más fácil de entender y registrar que `setQty`.
- **Reducers como reglas de negocio.** Son funciones puras: pruébalas con tests unitarios sin montar componentes.
- **Inmutabilidad por defecto.** Facilita la depuración, la memorización y el trabajo del compilador.

## Checklist

- [ ] Nunca muto el estado: creo copias.
- [ ] Uso la función actualizadora cuando el valor depende del anterior.
- [ ] Concentro en un reducer las reglas de un estado con varias acciones.
- [ ] Mis reducers son puros y devuelven el mismo estado ante acciones desconocidas.
- [ ] Derivo totales y listas filtradas durante el render.
- [ ] Pruebo los reducers con tests unitarios.

:::callout[Idea clave]{type="key"}
El estado de React es una instantánea inmutable: cada cambio crea objetos nuevos, y un reducer puro reúne las reglas de cómo cambia, lo que lo hace predecible y fácil de probar.
:::
