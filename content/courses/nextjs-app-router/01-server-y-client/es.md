---
title: Server Components y Client Components
slug: server-components-y-client-components
objective: Elegir entre Server y Client Component para cada pieza de una página y colocar la frontera 'use client' lo más abajo posible.
minutes: 45
---

## Por defecto, en el servidor

En el App Router de Next.js, cada `page.tsx` y `layout.tsx` es un **Server Component** salvo que digas lo contrario. Se ejecuta en el servidor, puede ser `async`, leer la base de datos o usar secretos, y su código **no se envía al navegador**:

```tsx
// app/products/page.tsx — Server Component
export default async function ProductsPage() {
  const products = await db.product.findMany();
  return <ProductList products={products} />;
}
```

El navegador recibe HTML y el **RSC Payload**, una representación compacta del árbol ya renderizado. Menos JavaScript significa páginas más rápidas.

## Cuándo necesitas un Client Component

Marcas un archivo con `'use client'` cuando necesitas **interactividad o APIs del navegador**: estado (`useState`), efectos, manejadores como `onClick`, `localStorage` o `window`.

| Necesitas… | Componente |
|---|---|
| Leer datos de la base de datos o de una API con clave secreta | Server |
| Mantener lejos del cliente dependencias pesadas (Markdown, resaltado de código) | Server |
| Un botón de «me gusta» con estado, un menú desplegable | Client |
| Leer `window.matchMedia` o `localStorage` | Client |

## La frontera, lo más abajo posible

`'use client'` marca una **frontera**: ese archivo y todo lo que importa forman parte del paquete del cliente. Si la pones en el layout raíz, toda la app se vuelve cliente. Lo correcto es aislar la parte interactiva (`LikeButton`) y dejar el resto en el servidor.

Un Server Component sí puede pasar Server Components como `children` a un Client Component (**intercalado**). Las props que cruzan la frontera deben ser **serializables**: datos planos, no funciones ni instancias de clase (la excepción son las Server Actions).

:::callout[Evita el envenenamiento del entorno]{type="warning"}
Un módulo con secretos (`process.env.API_KEY`) puede acabar importado por error desde un Client Component. Añade `import 'server-only'` al principio: el build fallará si alguien lo importa en el cliente. Solo las variables con prefijo `NEXT_PUBLIC_` llegan al navegador.
:::

En la práctica decidirás dónde va cada pieza de una tienda real.
