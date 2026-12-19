---
title: Listas, gestos y rendimiento a 120 fps
slug: listas-gestos-y-rendimiento
objective: Optimizar listas virtualizadas, gestos en el hilo UI y paginación sin duplicados para sostener 60 y 120 fps estables.
minutes: 50
---

## Presupuesto de fotograma e hilos en móvil

Una pantalla de 60 Hz concede **16,67 ms** por fotograma; una pantalla moderna de 120 Hz (ProMotion o LTPO) reduce el margen a **8,33 ms**. React Native reparte el trabajo entre el **hilo JS** (reconciliación de React, transformación de datos y estado) y el **hilo UI** (layout nativo, composición de capas y gestos táctiles). Si el hilo JS se satura ordenando listas o re-renderizando filas completas, cualquier animación o gesto acoplado a JS pierde fotogramas (*jank*).

## Virtualización frente a reciclaje de celdas

Montar un feed largo con `ScrollView` y `.map()` mantiene todas las vistas vivas en memoria y dispara el tiempo de arranque. Para listas dinámicas existen dos estrategias reales:

| Componente | Mecanismo | Cuándo usarlo |
|---|---|---|
| **`ScrollView`** | Renderiza todos los hijos a la vez | Formularios cortos o vistas estáticas (< 20 elementos) |
| **`FlatList`** | Virtualización: monta vistas cercanas al viewport y desmonta las lejanas | Listas medianas homogéneas sin cambios bruscos de layout |
| **`FlashList v2`** | Reciclaje de celdas nativas en JS puro sobre medición síncrona de Fabric | Feeds grandes, layouts heterogéneos, grids tipo masonry y scroll intenso |

**FlashList v2** fue reescrita para la Nueva Arquitectura: mide síncronamente vía Fabric en `useLayoutEffect`, elimina `estimatedItemSize`, activa `maintainVisibleContentPosition` por defecto y recicla vistas en lugar de recrearlas. En feeds heterogéneos, pasa siempre `getItemType` (como `'header'` y `'post'`) para separar las piscinas de reciclaje.

### Claves estables y estado reciclado

- Usa identificadores estables de dominio en `keyExtractor` (como `post:${item.id}`), nunca el índice del array.
- Envuelve filas complejas con `React.memo` y evita crear objetos de estilo o closures nuevos en cada iteración de `renderItem`.
- En celdas recicladas, no confíes en `useState` sin reiniciarlo cuando cambie el `id` del elemento; si usas `expo-image`, asigna `recyclingKey={item.id}` para evitar parpadeos de la imagen anterior.

## Trabajo fuera del hilo JS

Los gestos continuos (arrastrar, deslizar para archivar, *bottom sheets*) y las animaciones interactivas no deben cruzar el hilo JS en cada píxel. Combina **React Native Gesture Handler** con **Reanimated 4** (que en la Nueva Arquitectura extrae el motor de *worklets* a `react-native-worklets` y añade una API declarativa de animaciones y transiciones compatible con CSS):

```tsx
// Animación de estado en hilo UI con Reanimated 4 (Nueva Arquitectura)
<Animated.View
  style={{
    opacity: isSelected ? 1 : 0.6,
    transitionProperty: ['opacity', 'transform'],
    transitionDuration: 180,
  }}
/>
```

Respeta además objetivos táctiles cómodos: WCAG 2.2 AA exige al menos 24×24 CSS px, y en móvil conviene mantener **44×44 pt** (iOS) o **48×48 dp** (Android) usando `hitSlop` si el icono visual es más compacto.

## Paginación por cursor y feeds sin duplicados

En feeds vivos donde llegan publicaciones mientras el usuario hace scroll, la paginación por `offset` duplica o salta filas. Usa **paginación por cursor** estable (fecha, timestamp e `id`), fusiona páginas en un `Map` por `id` conservando el mayor `updatedAtMs` para no pisar ediciones optimistas, y aplana secciones con `stickyHeaderIndices` para `FlashList`.

## Antipatrones frecuentes

- ✗ **Pasar `estimatedItemSize` heredado en FlashList v2** o usar el índice como `key`. ✓ Dejar que Fabric mida síncronamente y usar claves de dominio únicas.
- ✗ **Animar `height` o `top` con `useState` en `onScroll`**. ✓ Ejecutar *worklets* en el hilo UI con `transform` y `opacity`.
- ✗ **Concatenar páginas nuevas con `[...prev, ...next]` sin deduplicar**. ✓ Fusionar por `id` comparando frescura y recalcular índices de cabeceras de forma pura.

:::callout[Trampa clásica al reciclar celdas]{type="warning"}
Al reciclar una celda en FlashList, React reutiliza la instancia del componente con nuevas props. Si guardas estado local (como un botón expandido o una imagen previa) sin sincronizarlo con `item.id`, la fila nueva heredará visualmente el estado de una fila que salió de pantalla.
:::
