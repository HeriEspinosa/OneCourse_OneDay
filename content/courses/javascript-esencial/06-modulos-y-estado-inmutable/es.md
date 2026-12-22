---
title: Módulos ESM y actualizaciones inmutables de estado
slug: modulos-y-estado-inmutable
objective: Implementar actualizaciones inmutables de estado y organización modular ESM en aplicaciones JavaScript.
minutes: 55
---

## Situación real

Un equipo frontend construye el carrito de compras de un comercio electrónico moderno (React + Vite) donde cada cambio de cantidad actualiza el total, el botón de pago y el historial de «deshacer». Sin embargo, los usuarios reportan que al pulsar «+1» en un producto, el contador en la cabecera a veces no se refresca y la función «deshacer» muestra el carrito ya modificado en vez del estado anterior.

Al revisar el módulo `cart.js`, encuentras dos problemas raíz: todo el archivo exporta un único objeto mutable compartido (`export const state = { items: [] }`), y las funciones de actualización modifican el array directamente con `.push()`, `.splice()` e `item.qty += delta`. En arquitecturas modernas, las vistas comparan **referencias** para saber si algo cambió: mutar en sitio rompe el renderizado, el historial y las pruebas. La solución es combinar **módulos ESM cohesivos** con **funciones puras de actualización inmutable**.

## El concepto

Dos piezas trabajan juntas para que una base de código JavaScript escale sin efectos colaterales impredecibles:

1. **Módulos ES (ESM — `import` / `export`):** es el estándar oficial de JavaScript tanto en navegadores como en Node.js moderno. Cada archivo tiene su propio ámbito aislado (nada contamina el espacio global) y declara explícitamente su contrato público:
   - **Exportaciones nombradas (`export function updateCartQuantity(...)`):** preferidas para librerías y módulos de dominio porque permiten importar solo lo necesario, facilitan el *tree-shaking* y evitan renombrados confusos.
   - **Exportación por defecto (`export default ...`):** útil cuando un archivo representa una única entidad principal (como un componente de página).
   - **Sin estado global mutable exportado:** un módulo de dominio debe exportar **funciones puras y constantes**, no objetos mutables compartidos que cualquier consumidor pueda corromper.

2. **Actualizaciones inmutables sobre listas de objetos:** en lugar de modificar el array `items` o una propiedad `item.qty` en su lugar, produces una **nueva versión** de la colección aplicando tres operaciones canónicas:
   - **Añadir:** `[...items, newItem]` (en vez de `items.push(newItem)`).
   - **Eliminar:** `items.filter((item) => item.id !== targetId)` (en vez de `items.splice(...)`).
   - **Actualizar un elemento:** `items.map((item) => item.id === targetId ? { ...item, qty: nextQty } : item)` —creando una nueva referencia únicamente para el array y el objeto modificado, manteniendo intacto el original.

## Ejemplo trabajado

Veamos cómo diseñar un módulo ESM limpio `cart-actions.js` con una función pura `updateCartQuantity(cart, targetId, delta)` que añade, actualiza o elimina un producto sin mutar jamás `cart` ni sus ítems:

```js
// cart-actions.js (módulo ESM sin estado global mutable)

/**
 * Devuelve un nuevo array de carrito tras aplicar delta al producto targetId.
 * - Si existe y qty + delta > 0: actualiza su cantidad en un objeto nuevo.
 * - Si existe y qty + delta <= 0: lo elimina del carrito.
 * - Si no existe y delta > 0: añade { id: targetId, qty: delta } al final.
 * - Si no existe y delta <= 0: devuelve una copia superficial sin cambios.
 */
export function updateCartQuantity(cart, targetId, delta) {
  const exists = cart.some((item) => item.id === targetId);

  if (!exists) {
    return delta > 0 ? [...cart, { id: targetId, qty: delta }] : [...cart];
  }

  return cart.flatMap((item) => {
    if (item.id !== targetId) {
      return [item];
    }
    const nextQty = item.qty + delta;
    return nextQty > 0 ? [{ ...item, qty: nextQty }] : [];
  });
}

// Uso desde otro módulo:
const initial = [{ id: 1, qty: 2 }, { id: 2, qty: 1 }];
const step1 = updateCartQuantity(initial, 1, 1);  // [{ id: 1, qty: 3 }, { id: 2, qty: 1 }]
const step2 = updateCartQuantity(step1, 2, -1);   // [{ id: 1, qty: 3 }]
// initial sigue intacto: [{ id: 1, qty: 2 }, { id: 2, qty: 1 }]
```

Observa la elegancia de `flatMap` combinado con `{ ...item, qty: nextQty }`: en un solo recorrido gestiona tanto la actualización inmutable como la eliminación cuando `nextQty <= 0`, y `initial` conserva exactamente su estado original para historial, depuración y detección de cambios en UI.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Mutar un objeto dentro de `map` (`item.qty += delta; return item;`) | El array es nuevo, pero el estado anterior también muestra la cantidad cambiada | Devuelve siempre un objeto nuevo `{ ...item, qty: item.qty + delta }` |
| Usar `.push()`, `.pop()`, `.splice()` o `.sort()` sobre estado recibido | Frameworks como React no re-renderizan porque la referencia del array es la misma | Usa `[...arr, x]`, `.filter(...)`, `.map(...)` y `.toSorted(...)` |
| Exportar un objeto mutable compartido (`export const cart = []`) | Los tests interfieren entre sí y cualquier archivo puede alterar el estado a escondidas | Exporta funciones puras y mantén el estado en un gestor controlado o capa de aplicación |
| Mezclar `require()` (CommonJS) e `import` (ESM) en el mismo módulo | Errores de sintaxis o fallos al empaquetar en Node.js y Vite | Usa ESM estándar (`import`/`export` + `"type": "module"` en `package.json`) de forma consistente |
| Crear dependencias circulares entre dos módulos (`A` importa `B` y `B` importa `A`) | Valores `undefined` o `ReferenceError` inesperados al inicializar el módulo | Extrae las utilidades o tipos compartidos a un tercer módulo base sin dependencias mutuas |

## Criterio profesional

La inmutabilidad no consiste en clonar la memoria entera en cada clic, sino en aplicar **compartición estructural (*structural sharing*)**: solo los objetos en la ruta modificada (el array nuevo y el ítem actualizado) obtienen una nueva referencia, mientras los demás elementos del array se reutilizan intactos. Así obtienes comparaciones `prevCart !== nextCart` en tiempo constante `O(1)` sin penalizar rendimiento.

En cuanto a módulos ESM, organiza los archivos por **dominio o funcionalidad** (`cart-actions.js`, `pricing.js`, `validators.js`) con archivos pequeños de responsabilidad única y exportaciones nombradas. Un archivo de utilidades sin estado de 80 líneas es infinitamente más fácil de probar, reutilizar y eliminar mediante *tree-shaking* que un monolito `utils.js` de 1500 líneas.

## Checklist

- [ ] Cada operación de alta, baja o edición devuelve un array nuevo sin usar `push`, `splice` ni `sort` mutantes.
- [ ] Al modificar un ítem dentro de un array, creas un objeto nuevo (`{ ...item, ... }`) en vez de mutar sus propiedades.
- [ ] El código está separado en módulos ESM (`import` / `export`) con responsabilidad clara y sin estado global mutable.
- [ ] Prefieres exportaciones nombradas para funciones de dominio y evitas dependencias circulares.
- [ ] Comprobaste con una prueba explícita que el estado original permanece idéntico tras ejecutar la transformación.

:::callout[Idea clave]{type="key"}
Combinar **módulos ESM puros** con **actualizaciones inmutables** (`spread`, `map`, `filter`, `flatMap`) garantiza estados predecibles, renderizados confiables y cero efectos secundarios ocultos entre módulos.
:::
