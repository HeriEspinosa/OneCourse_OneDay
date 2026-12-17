---
title: Caché con use cache y revalidación
slug: cache-use-cache-y-revalidacion
objective: Configurar la caché de datos con use cache, cacheLife y cacheTag, y elegir entre updateTag y revalidateTag tras una mutación.
minutes: 50
---

## Cache Components: nada se cachea sin pedirlo

Con `cacheComponents: true` en `next.config.ts` (el modelo de Next.js 16), el acceso a datos **no se cachea por defecto**. Tú decides qué se cachea marcando una función o un componente con la directiva `'use cache'`:

```tsx
import { cacheLife, cacheTag } from 'next/cache';

export async function getProducts(category: string) {
  'use cache';
  cacheLife('hours');
  cacheTag('products');
  return db.product.findMany({ where: { category } });
}
```

- **Clave de caché:** se forma con el build y los **argumentos serializados**. `getProducts('mate')` y `getProducts('yerba')` son entradas distintas.
- **`cacheLife`:** define cuánto vive la entrada. Perfiles incluidos: `seconds`, `minutes`, `hours`, `days`, `weeks`, `max`. La documentación recomienda acompañar cada `'use cache'` con un `cacheLife`; sin él se aplica el perfil `default` (revalida cada 15 minutos).
- **`cacheTag`:** etiqueta la entrada para invalidarla bajo demanda.

## Invalidar tras una mutación

| | `updateTag('products')` | `revalidateTag('products', 'max')` |
|---|---|---|
| Efecto | Expira **ya**; la siguiente lectura espera datos frescos | *Stale-while-revalidate*: sirve lo viejo y regenera en segundo plano |
| Dónde | Solo en Server Actions | Server Actions y Route Handlers |
| Ideal para | Que el usuario vea **su propio cambio** al instante | Catálogos, blogs, contenido que tolera segundos de retraso |

`revalidatePath('/products')` invalida por ruta en lugar de por etiqueta.

## Datos de la petición: fuera de la caché

`cookies()`, `headers()` y `searchParams` dependen de cada visitante. No se leen dentro de un ámbito `'use cache'`: se leen fuera y se pasan **como argumento**. El componente que los usa va dentro de un `<Suspense>`: el resto de la página sale en el HTML prerenderizado y esa parte llega en *streaming*.

:::callout[Nunca cachees datos de un usuario con una clave compartida]{type="warning"}
Si una función cacheada lee la sesión por su cuenta y no la recibe como argumento, dos usuarios distintos podrían compartir la misma entrada. Pasa siempre el identificador como argumento para que forme parte de la clave.
:::
