---
title: Server Components y Client Components
slug: server-components-y-client-components
objective: Elegir entre Server y Client Component para cada pieza de una página y colocar la frontera 'use client' lo más abajo posible.
minutes: 50
---

## Situación real

Una tienda migró su web al App Router de Next.js, pero la ficha de producto envía 480 KB de JavaScript al móvil y tarda 4 segundos en ser interactiva. Al revisar el código ves que alguien puso `'use client'` en el layout raíz para usar un proveedor de tema, que la descripción en Markdown se convierte en el navegador con una librería pesada y que una clave de la pasarela de pago estuvo a punto de llegar al paquete del cliente. Te piden reorganizar qué se ejecuta dónde.

## El concepto

**Por defecto, en el servidor.** En el App Router, cada `page.tsx` y `layout.tsx` es un **Server Component** salvo que digas lo contrario. Se ejecuta en el servidor, puede ser `async`, leer la base de datos o usar secretos, y su código **no se envía al navegador**:

```tsx
// app/products/[id]/page.tsx — Server Component
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await db.product.findUnique({ where: { id } });
  return <ProductDetail product={product} />;
}
```

El navegador recibe HTML y el **RSC Payload**, una representación compacta del árbol ya renderizado. Menos JavaScript significa páginas que se ven antes y responden antes.

**Cuándo hace falta un Client Component.** Marcas un archivo con `'use client'` cuando necesitas **interactividad o APIs del navegador**: estado, efectos, manejadores como `onClick`, `localStorage` o `window`.

| Necesitas… | Componente |
|---|---|
| Leer la base de datos o una API con clave secreta | Server |
| Mantener lejos del cliente dependencias pesadas (Markdown, resaltado de código) | Server |
| Un botón de favoritos con estado o un menú desplegable | Client |
| Leer `window.matchMedia` o `localStorage` | Client |

**La frontera, lo más abajo posible.** `'use client'` marca una **frontera**: ese archivo y todo lo que importa forman parte del paquete del cliente. Si la pones en el layout raíz, toda la aplicación se vuelve cliente. Lo correcto es aislar la parte interactiva, como `FavoriteButton`, y dejar el resto en el servidor. Para proveedores de contexto se crea un `Providers.tsx` con `'use client'` y el layout de servidor lo usa para envolver `children`.

**Intercalado y serialización.** Un Server Component puede pasar otros Server Components como `children` a un Client Component sin que se conviertan en código de cliente. Las props que cruzan la frontera deben ser **serializables**: datos planos, no funciones ni instancias de clase. Las Server Actions son la excepción.

**Proteger los secretos.** `import 'server-only'` al principio de un módulo hace fallar el build si alguien lo importa desde el cliente. Solo las variables de entorno con prefijo `NEXT_PUBLIC_` llegan al navegador.

**Hidratación.** El navegador muestra el HTML y después React «hidrata» los Client Components para hacerlos interactivos. Si el primer render del cliente no coincide con el HTML del servidor, como al mostrar la hora actual, aparece un error de hidratación.

## Ejemplo trabajado

**Paso 1. Inventario.** La ficha tiene galería, título, precio, descripción en Markdown, reseñas, botón de favoritos y selector de talla.

**Paso 2. Clasificar.** Título, precio, descripción y reseñas solo muestran datos: servidor. Favoritos y selector de talla tienen estado: cliente. La galería tiene un carrusel interactivo: cliente, pero recibe las imágenes ya preparadas como props.

**Paso 3. Mover la frontera.** Se quita `'use client'` del layout raíz y se crea `Providers.tsx` para el tema. La conversión de Markdown pasa al servidor y su librería desaparece del paquete del cliente.

**Paso 4. Blindar los secretos.** `lib/payments.ts` recibe `import 'server-only'`. Si alguien lo importa desde un Client Component, el build falla antes de llegar a producción.

**Paso 5. Medir.** El JavaScript de la ficha baja de 480 KB a 95 KB y la página es interactiva en 1,6 segundos en el mismo móvil.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `'use client'` en el layout raíz | Toda la aplicación en el paquete del cliente | Componente `Providers` aislado |
| Librerías pesadas en Client Components | Paquetes de cientos de KB | Hacer la transformación en el servidor |
| Pasar funciones normales como props a un Client Component | Error de serialización | Pasar datos o una Server Action |
| Secretos en módulos sin protección | Claves que podrían llegar al navegador | `import 'server-only'` |
| Prefijo `NEXT_PUBLIC_` en una clave secreta | La clave aparece en el JavaScript público | Solo para valores que pueden ser públicos |
| Valores distintos en servidor y cliente | Avisos de hidratación | Calcularlos solo en el cliente o pasarlos desde el servidor |

## Criterio profesional

- **Servidor por defecto, cliente por necesidad.** Cada `'use client'` debe tener una razón concreta.
- **Componentes interactivos pequeños.** Cuanto más abajo está la frontera, menos JavaScript se envía.
- **Los secretos se protegen con herramientas, no con disciplina.** `server-only` convierte un despiste en un error de build.
- **Mide el paquete.** El analizador de paquetes muestra qué ocupa el JavaScript de cada página.

## Checklist

- [ ] Las páginas y layouts son Server Components salvo necesidad.
- [ ] `'use client'` aparece solo en componentes interactivos pequeños.
- [ ] Los proveedores de contexto están aislados en un componente cliente.
- [ ] Las props que cruzan la frontera son serializables.
- [ ] Los módulos con secretos importan `server-only`.
- [ ] Comprobé el tamaño del JavaScript de las páginas principales.

:::callout[Idea clave]{type="key"}
En el App Router todo empieza en el servidor: datos, secretos y trabajo pesado se quedan allí. Solo las piezas que necesitan interactividad se marcan con `'use client'`, y la frontera se coloca lo más abajo posible.
:::
