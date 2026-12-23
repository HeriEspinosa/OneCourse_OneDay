---
title: Caché con use cache y revalidación
slug: cache-use-cache-y-revalidacion
objective: Configurar la caché de datos con use cache, cacheLife y cacheTag, y elegir entre updateTag y revalidateTag tras una mutación.
minutes: 50
---

## Situación real

El catálogo de una tienda tiene 40 000 productos y la base de datos se satura en cada campaña: cada visita consulta de nuevo los mismos datos. Cuando el equipo activó una caché agresiva, aparecieron dos problemas: los precios tardaban horas en actualizarse tras un cambio y, en una ocasión, un cliente vio en «Mis pedidos» los pedidos de otra persona. Te piden diseñar una caché que alivie la base de datos sin servir datos viejos ni ajenos.

## El concepto

**Cache Components: nada se cachea sin pedirlo.** Con `cacheComponents: true` en `next.config.ts`, el modelo de Next.js 16, el acceso a datos **no se cachea por defecto**. Tú decides qué se cachea marcando una función o un componente con la directiva `'use cache'`:

```tsx
import { cacheLife, cacheTag } from 'next/cache';

export async function getProducts(category: string) {
  'use cache';
  cacheLife('hours');
  cacheTag('products', `category:${category}`);
  return db.product.findMany({ where: { category } });
}
```

- **Clave de caché:** se forma con el build y los **argumentos serializados**. `getProducts('mate')` y `getProducts('yerba')` son entradas distintas.
- **`cacheLife`:** define cuánto vive la entrada. Perfiles incluidos: `seconds`, `minutes`, `hours`, `days`, `weeks` y `max`. Sin él se aplica el perfil `default`; conviene declararlo siempre.
- **`cacheTag`:** etiqueta la entrada para invalidarla bajo demanda. Las etiquetas por colección (`products`) y por entidad (`product:42`) permiten invalidar con precisión.

**Invalidar tras una mutación:**

| | `updateTag('products')` | `revalidateTag('products', 'max')` |
|---|---|---|
| Efecto | Expira ya: la siguiente lectura espera datos frescos | Sirve el valor viejo y regenera en segundo plano |
| Dónde | Solo en Server Actions | Server Actions y Route Handlers |
| Ideal para | Que el usuario vea su propio cambio al instante | Catálogos y contenido que tolera segundos de retraso |

`revalidatePath('/products')` invalida por ruta en lugar de por etiqueta.

**Datos de la petición: fuera de la caché.** `cookies()`, `headers()` y `searchParams` dependen de cada visitante. No se leen dentro de un ámbito `'use cache'`: se leen fuera y se pasan **como argumento**, de modo que forman parte de la clave. El componente que los usa va dentro de un `<Suspense>`: el resto de la página sale en el HTML prerenderizado y esa parte llega en *streaming*.

**Datos de un usuario.** Si una función cacheada lee la sesión por su cuenta en lugar de recibir el identificador como argumento, dos usuarios distintos pueden compartir la misma entrada. Ese fue el error de «Mis pedidos».

## Ejemplo trabajado

**Paso 1. Clasificar los datos.** El catálogo y las fichas son iguales para todos: cacheables. El carrito y los pedidos dependen del usuario: o no se cachean, o el `userId` entra como argumento.

**Paso 2. Elegir duraciones.** Categorías y fichas, `cacheLife('hours')`. Stock disponible, `cacheLife('minutes')`, porque cambia a menudo.

**Paso 3. Etiquetar.** El listado lleva `products`; la ficha del producto 42, `products` y `product:42`.

**Paso 4. Invalidar.** Cuando un responsable cambia un precio desde el panel, la Server Action llama a `updateTag('product:42')` y ve el precio nuevo al instante. Cuando el ERP actualiza 3 000 precios por la noche, su webhook llama a `revalidateTag('products', 'max')`: los visitantes nunca esperan y los datos se renuevan en segundo plano.

**Paso 5. Corregir «Mis pedidos».** La función recibe `userId` como argumento, que pasa a formar parte de la clave. Las consultas a la base de datos en campaña bajan un 85 % y ningún cliente vuelve a ver datos ajenos.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Esperar caché automática con Cache Components | La base de datos recibe cada visita | Marcar con `'use cache'` lo compartible |
| Leer la sesión dentro de una función cacheada | Usuarios que ven datos de otros | Pasar el identificador como argumento |
| `use cache` sin `cacheLife` | Duraciones implícitas que nadie conoce | Declarar siempre el perfil |
| Una sola etiqueta para todo | Cada cambio invalida el sitio entero | Etiquetas por colección y por entidad |
| `revalidateTag` cuando el usuario debe ver su cambio | El usuario ve el valor viejo tras guardar | `updateTag` en la Server Action |
| `cookies()` dentro del ámbito cacheado | Error o datos de otro visitante | Leer fuera y pasar como argumento |

## Criterio profesional

- **Cachea con intención.** Cada `'use cache'` debe responder qué se comparte, cuánto dura y cómo se invalida.
- **La seguridad antes que el rendimiento.** Ningún dato personal puede quedar en una entrada compartida.
- **Elige la invalidación por la experiencia.** Lectura de la propia escritura con `updateTag`; contenido general con `revalidateTag`.
- **Mide la tasa de aciertos.** Una caché que casi nunca acierta solo añade complejidad.

## Checklist

- [ ] Sé qué datos son iguales para todos y cuáles dependen del usuario.
- [ ] Cada `'use cache'` tiene su `cacheLife` y sus etiquetas.
- [ ] Los datos de la petición se pasan como argumento.
- [ ] Las mutaciones invalidan las etiquetas afectadas.
- [ ] Uso `updateTag` cuando el usuario debe ver su cambio al instante.
- [ ] Las partes dinámicas están dentro de `<Suspense>`.

:::callout[Idea clave]{type="key"}
Con Cache Components nada se cachea sin `'use cache'`. Cachea solo lo que es igual para todos, con duración y etiquetas explícitas, pasa como argumento todo lo que depende de la petición y elige `updateTag` o `revalidateTag` según si el usuario debe ver su cambio al instante.
:::
