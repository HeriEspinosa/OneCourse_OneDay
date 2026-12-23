---
title: Rendimiento y React Compiler
slug: rendimiento-y-react-compiler
objective: Diagnosticar renderizados innecesarios comparando props con Object.is y aplicar memorización, transiciones y virtualización donde se miden.
minutes: 55
---

## Situación real

La pantalla de pedidos de un sistema logístico muestra 3 000 filas con un buscador encima. Cada tecla tarda casi medio segundo en aparecer y en los portátiles de los almacenes el ventilador se dispara. Un compañero envolvió cada fila en `memo` sin ninguna mejora y ahora propone «reescribirlo todo en otro framework». Antes de decidir nada, te piden medir qué se renderiza, por qué y qué técnica lo resuelve.

## El concepto

**Cuándo renderiza React.** Un componente se vuelve a renderizar cuando cambia su estado, cuando se renderiza su padre o cuando cambia un contexto que usa. Renderizar significa llamar a la función y comparar el resultado; React solo toca el DOM donde hay diferencias. La mayoría de los renders son baratos. El problema aparece cuando son **muchos** o **caros**.

**Cómo compara.** `memo(Componente)` evita renderizar un hijo si sus props no cambiaron. La comparación es **superficial**: cada prop se compara con `Object.is`. Los números y textos iguales coinciden, pero un objeto, un array o una función creados de nuevo en cada render del padre son **referencias distintas** aunque tengan el mismo contenido:

```jsx
<Row order={order} style={{ color: 'red' }} onSelect={() => select(order.id)} />
```

Aquí `style` y `onSelect` son nuevos en cada render, así que `memo` nunca evita nada. `useMemo` y `useCallback` conservan la referencia entre renders.

**React Compiler.** Estable desde octubre de 2025, analiza los componentes al compilar y añade esa memorización automáticamente, con más precisión que a mano. Solo puede hacerlo si el código respeta las **reglas de React**: componentes puros, sin mutar props ni estado. Con el compilador activo, la mayoría de `useMemo` y `useCallback` manuales sobran.

**Otras herramientas, para otros problemas:**

| Problema | Herramienta |
|---|---|
| Miles de filas en el DOM | **Virtualización**: renderizar solo las filas visibles |
| Escribir va lento porque cada tecla recalcula una lista enorme | `useDeferredValue` o `useTransition`: la entrada responde ya y la lista se actualiza después |
| Un paquete de JavaScript enorme | División de código con `lazy` y rutas cargadas bajo demanda |
| Un contexto que cambia a menudo y renderiza todo el árbol | Dividir el contexto o acercar el estado a quien lo usa |

**Medir antes de optimizar.** El **Profiler** de React DevTools muestra cuánto tarda cada componente y por qué se renderizó. Desde React 19.2, las pistas de rendimiento de React aparecen también en el panel de rendimiento del navegador.

## Ejemplo trabajado

**Paso 1. Medir.** El Profiler muestra que cada tecla renderiza las 3 000 filas, unos 420 ms en total. La entrada del buscador bloquea mientras tanto.

**Paso 2. Preguntar por qué.** La herramienta indica que las filas se renderizan porque cambian sus props `style` y `onSelect`. Comparando las props anteriores y las nuevas, `order` es el mismo objeto, pero `style` y `onSelect` son referencias nuevas: por eso `memo` no servía.

**Paso 3. Activar el compilador.** Con React Compiler, esas referencias se conservan entre renders y las filas cuyo pedido no cambió dejan de renderizarse.

**Paso 4. Mantener la entrada fluida.** El texto del buscador se pasa por `useDeferredValue`: la tecla aparece al instante y la lista filtrada se actualiza en cuanto puede, sin bloquear.

**Paso 5. Virtualizar.** Solo se renderizan las 40 filas visibles. Cada tecla pasa de 420 ms a menos de 16 ms, un fotograma, y no hizo falta cambiar de framework.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Optimizar sin medir | Cambios que no mejoran nada | Profiler antes y después |
| `memo` con props que son objetos o funciones nuevas | El componente se renderiza igual | Conservar referencias o activar el compilador |
| `useMemo` en todas partes | Código difícil de leer sin ganancia | Dejarlo al compilador o usarlo donde se mide |
| Miles de nodos en el DOM | Desplazamiento lento y mucha memoria | Virtualizar la lista |
| Cálculos caros en cada tecla | Entrada que no responde | `useDeferredValue` o `useTransition` |
| Mutar props o estado | El compilador no puede optimizar o falla | Respetar las reglas de React |

## Criterio profesional

- **Primero mide, después optimiza.** La intuición sobre qué es lento suele fallar.
- **Corrige la causa, no el síntoma.** Si un componente se renderiza de más, averigua qué prop cambia.
- **Deja la memorización al compilador.** Escribe código puro y legible; optimiza a mano solo donde el Profiler lo pide.
- **Elige la herramienta por el problema.** Virtualizar, diferir o dividir código resuelven cosas distintas.

## Checklist

- [ ] Medí con el Profiler antes de cambiar nada.
- [ ] Sé qué props cambian y por qué se renderiza cada componente.
- [ ] Uso React Compiler y respeto las reglas de React.
- [ ] Virtualizo las listas largas.
- [ ] Mantengo la entrada fluida con transiciones o valores diferidos.
- [ ] Comprobé la mejora midiendo de nuevo.

:::callout[Idea clave]{type="key"}
React compara las props con `Object.is`: los objetos y funciones creados en cada render rompen la memorización. Mide con el Profiler, deja que React Compiler conserve las referencias y aplica virtualización o transiciones solo donde la medición lo justifica.
:::
