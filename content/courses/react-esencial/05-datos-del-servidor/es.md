---
title: 'Datos del servidor: carga, caché y mutaciones'
slug: datos-del-servidor
objective: Elegir cómo cargar, cachear y actualizar datos del servidor en React con Server Components, Suspense y una librería de datos.
minutes: 55
---

## Situación real

El panel de administración de una tienda carga productos, pedidos y recomendaciones con `useEffect` y `fetch` en cada componente. Los problemas se acumulan: al escribir rápido en el buscador aparecen resultados de una búsqueda anterior, la misma petición se lanza cuatro veces porque cuatro componentes la necesitan, la página muestra cuatro indicadores de carga uno detrás de otro y, tras editar un precio, la lista sigue mostrando el antiguo hasta recargar. Te piden ordenar cómo la aplicación trata los datos del servidor.

## El concepto

**Estado del servidor frente a estado del cliente.** El estado del cliente es tuyo: si un menú está abierto o qué pestaña está activa. El **estado del servidor** vive en otro sitio, puede cambiar sin que tú lo sepas y llega con retraso: hay que cargarlo, guardarlo en caché, saber cuándo está obsoleto, reintentar si falla e invalidarlo cuando lo modificas. Gestionarlo a mano con `useEffect` es reinventar todo eso, con errores.

**Las opciones actuales:**

| Opción | Cuándo |
|---|---|
| **Server Components** (por ejemplo, en Next.js) | Datos para la carga inicial: se piden en el servidor, sin JavaScript extra en el cliente |
| **Librería de datos** (TanStack Query, SWR) | Datos que cambian en el cliente: filtros, paginación, refrescos, mutaciones |
| **Suspense** y `use(promesa)` | Declarar qué parte espera a qué datos y mostrar un estado de carga por sección |
| `useEffect` con `fetch` | Casi nunca: solo en casos aislados y protegiendo las carreras |

**Una librería de datos resuelve** la caché por **clave** (`['products', { category, page }]`), la deduplicación de peticiones iguales, los reintentos con espera creciente, el refresco en segundo plano y la **invalidación** tras una mutación. La clave debe incluir **todos** los parámetros de la consulta: si cambia un filtro, cambia la clave y no se mezclan resultados.

**Mutaciones.** Tras guardar, hay que decir qué datos dejaron de ser válidos: `queryClient.invalidateQueries({ queryKey: ['products'] })` en el cliente, o `revalidatePath`/`revalidateTag` en el servidor. Una **actualización optimista** muestra el cambio al instante y lo revierte si el servidor falla.

**Carga en paralelo, no en cascada.** Si cada componente pide sus datos después de que su padre termine, la página espera la suma de todos los tiempos. Pedir en paralelo y mostrar cada sección con su propio límite de `Suspense` hace que la página aparezca por partes, empezando por lo importante.

**Errores.** Cada sección tiene un **límite de error** con mensaje y botón de reintento, y los datos que ya estaban en caché siguen visibles.

## Ejemplo trabajado

**Paso 1. Carga inicial en el servidor.** La página del panel es un Server Component que pide productos y pedidos en paralelo con `Promise.all`. El HTML llega con los datos y sin cascada de indicadores de carga.

**Paso 2. Secciones lentas, en streaming.** Las recomendaciones tardan 2 segundos. Van dentro de su propio `<Suspense>`, así que el resto de la página aparece antes y ellas llegan después.

**Paso 3. Filtros en el cliente.** El buscador usa `useQuery` con la clave `['products', { search, page }]`. Escribir rápido ya no mezcla resultados, y volver a una búsqueda anterior es instantáneo porque está en caché.

**Paso 4. Editar un precio.** `useMutation` guarda el cambio e invalida `['products']`. Todas las vistas que muestran productos se refrescan solas.

**Paso 5. Favoritos.** Marcar un favorito usa una actualización optimista: el corazón se rellena al instante y, si el servidor falla, vuelve a su estado y aparece un aviso.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `fetch` en `useEffect` en cada componente | Peticiones duplicadas y resultados desordenados | Server Components o una librería de datos |
| Clave de caché sin todos los parámetros | Resultados de otro filtro | Incluir en la clave cada parámetro de la consulta |
| Cargas en cascada | Indicadores de carga uno tras otro | Pedir en paralelo y usar varios límites de Suspense |
| Mutar sin invalidar | Datos antiguos hasta recargar | Invalidar o revalidar las claves afectadas |
| Optimismo sin reversión | La interfaz muestra algo que el servidor rechazó | Revertir y avisar cuando falla |
| Un único error para toda la página | Pantalla en blanco ante un fallo parcial | Límites de error por sección con reintento |

## Criterio profesional

- **No guardes datos del servidor en estado local.** Son una caché de algo ajeno: trátalos con herramientas de caché.
- **El servidor primero para la carga inicial.** Menos JavaScript, menos cascadas y mejor SEO.
- **Diseña las claves como un contrato.** Una clave incompleta es un error de datos difícil de ver.
- **Planifica los estados de carga y error por sección.** Una parte lenta o caída no debe bloquear el resto.

## Checklist

- [ ] Distingo estado del cliente de estado del servidor.
- [ ] La carga inicial ocurre en el servidor o en paralelo.
- [ ] Las claves de caché incluyen todos los parámetros de la consulta.
- [ ] Cada mutación invalida los datos que afecta.
- [ ] Las actualizaciones optimistas se revierten al fallar.
- [ ] Cada sección tiene su estado de carga y su límite de error.

:::callout[Idea clave]{type="key"}
Los datos del servidor son una caché de algo que no controlas. Cárgalos en el servidor o con una librería de datos, con claves completas, en paralelo, invalidándolos tras cada mutación y con estados de carga y error por sección.
:::
