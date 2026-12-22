---
title: Listas, gestos y rendimiento a 120 fps
slug: listas-gestos-y-rendimiento
objective: Construir los datos de una lista virtualizada con claves estables, cabeceras fijas y paginación por cursor sin duplicados para sostener 60–120 fps.
minutes: 55
---

## Situación real

Trabajas en el equipo móvil de una cadena de supermercados. La pantalla de ofertas muestra unas 5 000 publicaciones agrupadas por día: banners, tarjetas de producto y avisos de tienda. En un Android de gama media, el indicador de rendimiento marca **38 fps** al hacer scroll, el gesto de deslizar para archivar se entrecorta y soporte recibe quejas de ofertas que aparecen **dos veces** cuando llega una página nueva mientras el usuario baja. Producto quiere lanzar la sección de ofertas flash en tres semanas y no quiere que la experiencia empeore con el doble de contenido.

## El concepto

Una pantalla de 60 Hz concede **16,67 ms** por fotograma; una de 120 Hz, **8,33 ms**. React Native reparte el trabajo entre dos hilos que debes vigilar por separado:

- **Hilo JS**: reconciliación de React, estado y transformación de datos.
- **Hilo UI**: layout nativo, composición y gestos táctiles.

Si el hilo JS se satura ordenando listas o volviendo a renderizar filas completas, cualquier animación acoplada a él pierde fotogramas (*jank*). Rendir a 120 fps exige tres decisiones a la vez:

1. **Virtualizar o reciclar.** Solo deben existir las vistas cercanas a la ventana visible.
2. **Sacar los gestos del hilo JS.** Las animaciones continuas se ejecutan como *worklets* en el hilo UI.
3. **Preparar los datos fuera del render.** El componente recibe filas ya deduplicadas, ordenadas y con claves estables.

| Componente | Mecanismo | Cuándo usarlo |
|---|---|---|
| `ScrollView` + `.map()` | Renderiza todos los hijos | Formularios y vistas cortas (menos de 20 elementos) |
| `FlatList` | Virtualización: monta lo cercano y desmonta lo lejano | Listas medianas y homogéneas |
| **FlashList v2** | Reciclaje de celdas con medición síncrona de Fabric | Feeds grandes, heterogéneos, rejillas y scroll intenso |

FlashList v2 se reescribió para la Nueva Arquitectura: ya no necesita `estimatedItemSize`, mantiene la posición visible al insertar contenido y **recicla** instancias de componente en lugar de crearlas. Por eso exige claves estables y `getItemType`, que separa las piscinas de reciclaje por tipo de fila.

## Ejemplo trabajado

**Paso 1. Medir antes de tocar nada.** Compilas una versión *release* (el modo desarrollo es mucho más lento y engaña) y activas el monitor de rendimiento: el hilo UI va a 58 fps, pero el hilo JS cae a 31 fps durante el scroll. El cuello de botella está en JavaScript, no en el dibujo nativo.

**Paso 2. Preparar las filas fuera del render.** Una función pura convierte las páginas recibidas en filas planas: deduplica por `id` conservando la versión más reciente, ordena de forma determinista, inserta cabeceras por día y calcula el cursor de la siguiente página. Es exactamente lo que implementarás en la práctica.

**Paso 3. Entregar la lista a FlashList con claves y tipos estables:**

```tsx
<FlashList
  data={rows}
  keyExtractor={(row) => row.key}          // 'post:48213', nunca el índice
  getItemType={(row) => row.kind}           // 'header' | 'post'
  stickyHeaderIndices={stickyHeaderIndices}
  renderItem={({ item }) =>
    item.kind === 'header'
      ? <DayHeader day={item.day} count={item.count} />
      : <OfferRow offer={item.post} />}
  onEndReached={loadNextPage}
  onEndReachedThreshold={0.5}
/>
```

**Paso 4. Mover el gesto al hilo UI** con Gesture Handler y Reanimated 4, que en la Nueva Arquitectura ejecuta los *worklets* mediante `react-native-worklets`:

```tsx
const offsetX = useSharedValue(0);
const pan = Gesture.Pan()
  .activeOffsetX([-10, 10])
  .onUpdate((e) => { offsetX.value = Math.min(0, e.translationX); })
  .onEnd(() => { offsetX.value = withSpring(offsetX.value < -120 ? -320 : 0); });
const style = useAnimatedStyle(() => ({ transform: [{ translateX: offsetX.value }] }));
```

**Paso 5. Volver a medir** en el mismo dispositivo: el hilo JS sube a 58 fps y el gesto ya no depende de él. Para transiciones de estado simples (opacidad o escala al seleccionar), Reanimated 4 también admite transiciones declarativas tipo CSS (`transitionProperty`, `transitionDuration`), que evitan escribir worklets a mano.

**Paso 6. Accesibilidad.** Las áreas táctiles deben medir al menos 44×44 pt en iOS y 48×48 dp en Android; usa `hitSlop` si el icono es más pequeño. WCAG 2.2 AA fija un mínimo de 24×24 px CSS, pero en móvil se aplican las guías de cada plataforma.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Usar el índice como `key` | Filas que muestran la imagen o el estado de otra tras insertar arriba | Claves de dominio estables, como `post:${id}` |
| Guardar estado local en una celda reciclada sin reiniciarlo | Una fila nueva aparece «expandida» porque hereda el estado de otra | Derivar el estado del `id` o reiniciarlo al cambiar; en `expo-image`, usar `recyclingKey` |
| Concatenar páginas con `[...prev, ...next]` | Ofertas duplicadas al solaparse páginas | Fusionar por `id` y quedarse con el `updatedAtMs` mayor |
| Paginación por `offset` en un feed vivo | Elementos saltados o repetidos cuando llegan publicaciones nuevas | Cursor estable compuesto (día, timestamp e `id`) |
| Animar `height` o `top` con `useState` en `onScroll` | El hilo JS cae por debajo de 30 fps durante el scroll | Animar `transform` y `opacity` con worklets en el hilo UI |
| Medir en modo desarrollo | Cifras peores que en producción y conclusiones falsas | Medir siempre en *release* y en un dispositivo de gama media |

## Criterio profesional

- **No todas las listas necesitan FlashList.** Una lista de 30 ajustes funciona bien con `FlatList` o incluso con `ScrollView`. FlashList compensa cuando hay cientos de filas, tipos distintos o scroll intenso.
- **Mide en el dispositivo más modesto de tus usuarios**, no en el último iPhone. Las analíticas de la app te dicen qué modelos usan; si el 40 % usa Android de gama media, ese es tu banco de pruebas.
- **React Compiler** reduce la memorización manual (`React.memo`, `useCallback`), pero no arregla un algoritmo O(n²) ni un render que ordena 5 000 elementos: la preparación de datos sigue siendo tu responsabilidad.
- **120 Hz consume más batería.** Prioriza fluidez en las pantallas de scroll y gestos; una pantalla estática no gana nada.
- **La función de preparación de filas debe ser pura**: así se prueba con tests unitarios y se puede mover a un hilo secundario si el volumen crece.

## Checklist

- [ ] Medí en una compilación *release* y en un dispositivo de gama media, separando fps del hilo JS y del hilo UI.
- [ ] Las filas llegan al componente ya deduplicadas, ordenadas y con claves de dominio.
- [ ] Las listas heterogéneas usan `getItemType` y ninguna celda reciclada conserva estado de otra fila.
- [ ] La paginación usa un cursor estable, no `offset`.
- [ ] Los gestos continuos y las animaciones se ejecutan en el hilo UI.
- [ ] Las áreas táctiles cumplen 44×44 pt (iOS) y 48×48 dp (Android).

:::callout[Idea clave]{type="key"}
A 120 fps solo tienes 8,33 ms por fotograma: entrega a la lista datos ya preparados con claves estables, deja que FlashList recicle celdas y saca los gestos del hilo JS.
:::
