---
title: Enrutamiento, layouts y segmentos dinámicos
slug: enrutamiento-layouts-y-segmentos-dinamicos
objective: Estructurar la carpeta app con layouts, segmentos dinámicos, grupos de rutas y archivos especiales de carga y error.
minutes: 50
---

## Situación real

Una tienda con 200 categorías y 40 000 productos migra a Next.js. El sitio antiguo tenía una plantilla por página, con el menú copiado en cada una, y un error en una ficha tumbaba la página completa. Además, la documentación de ayuda tiene URLs de profundidad variable, como `/ayuda/pagos` o `/ayuda/pagos/tarjetas/rechazos`. Te piden diseñar la estructura de la carpeta `app` para que las URLs se mantengan, el menú se escriba una sola vez y un fallo en una sección no afecte al resto.

## El concepto

**Las carpetas son la URL.** En el App Router, cada carpeta dentro de `app` es un segmento de la URL, y una ruta solo es pública si contiene un `page.tsx`. `app/shop/sale/page.tsx` responde en `/shop/sale`. El resto de archivos de la carpeta, como componentes o utilidades, no se publican.

**Archivos especiales por segmento:**

| Archivo | Función |
|---|---|
| `page.tsx` | La interfaz de esa URL |
| `layout.tsx` | Interfaz compartida que envuelve a sus hijos y **se conserva** al navegar entre ellos |
| `loading.tsx` | Interfaz de carga instantánea; Next.js la envuelve en un `<Suspense>` |
| `error.tsx` | Captura los errores de ese segmento sin tumbar el resto; debe ser Client Component |
| `not-found.tsx` | Se muestra al llamar a `notFound()` o cuando la ruta no existe |
| `route.ts` | Un endpoint HTTP (Route Handler) con funciones `GET`, `POST`… |

Los layouts se anidan: el layout raíz contiene el `<html>` y el `<body>`, el de `shop` añade el menú de categorías y cada página se dibuja dentro de ambos. Al pasar de un producto a otro, el layout no se vuelve a montar y conserva su estado.

**Segmentos dinámicos.** Los corchetes capturan partes de la URL:

- `[id]`: exactamente un segmento. `app/shop/[category]/[id]` responde a `/shop/mate/42`.
- `[...slug]` (catch-all): uno o más segmentos. `app/ayuda/[...slug]` responde a `/ayuda/pagos/tarjetas`.
- `[[...slug]]` (catch-all opcional): cero o más segmentos, así que también responde a `/ayuda`.

Desde Next.js 15, `params` y `searchParams` son **Promises** y se leen con `await`:

```tsx
export default async function Product({ params }: { params: Promise<{ category: string; id: string }> }) {
  const { category, id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  return <ProductView product={product} category={category} />;
}
```

**Organizar sin cambiar la URL.** Una carpeta entre paréntesis, como `(marketing)` o `(tienda)`, es un **grupo de rutas**: agrupa páginas y les da un layout propio sin añadir un segmento a la URL. Una carpeta con guion bajo, como `_components`, queda fuera del enrutamiento.

**Navegar.** El componente `<Link>` precarga las rutas visibles y navega sin recargar la página. Para navegar desde código existe `useRouter` en Client Components y `redirect()` en el servidor.

**Redirecciones globales con `proxy.ts`.** En Next.js 16, `proxy.ts` sustituye a `middleware.ts`. Se ejecuta antes de cada petición y sirve para redirigir URLs antiguas o reescribir rutas, pero no debe ser la única barrera de seguridad.

## Ejemplo trabajado

**Paso 1. Grupos.** Se crean `app/(marketing)` para la portada y las páginas legales, y `app/(tienda)` para el catálogo, cada uno con su layout. Las URLs no cambian.

**Paso 2. Catálogo.** `app/(tienda)/shop/[category]/[id]/page.tsx` cubre las 40 000 fichas con un único archivo. El layout de `shop` dibuja el menú de categorías una sola vez.

**Paso 3. Ayuda.** `app/ayuda/[[...slug]]/page.tsx` recibe el array de segmentos y busca el artículo; con el array vacío muestra el índice.

**Paso 4. Resiliencia.** `loading.tsx` en `shop` muestra un esqueleto al instante, `error.tsx` aísla los fallos de una ficha y `not-found.tsx` muestra productos sugeridos cuando el id no existe.

**Paso 5. URLs antiguas.** Un script compara cada URL antigua con los patrones de `app`, de la misma forma que tu práctica, y las que no tienen equivalente reciben una redirección permanente en la configuración.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Copiar el menú en cada página | Cambios repetidos en muchos archivos | Un `layout.tsx` compartido |
| Leer `params.id` sin `await` | Avisos o valores `undefined` | `const { id } = await params` |
| Sin `error.tsx` por sección | Un fallo tumba la página entera | Un `error.tsx` en cada segmento crítico |
| Carpetas solo para organizar que cambian la URL | URLs con segmentos sin sentido | Grupos de rutas `(nombre)` |
| `[...slug]` cuando la raíz también debe existir | 404 en la URL sin segmentos | `[[...slug]]` |
| Confiar en `proxy.ts` como única autorización | Datos accesibles por otras vías | Verificar permisos también junto a los datos |

## Criterio profesional

- **La estructura de carpetas es arquitectura.** Refleja las secciones del producto y sus layouts.
- **Diseña para el fallo.** Cada sección importante tiene su carga y su error propios.
- **Conserva las URLs.** Cambiarlas sin redirección pierde posicionamiento y enlaces.
- **Mantén `proxy.ts` ligero.** Se ejecuta en cada petición; cuanto menos haga, mejor.

## Checklist

- [ ] Cada sección tiene un layout con su interfaz compartida.
- [ ] Los segmentos dinámicos usan el tipo de corchetes adecuado.
- [ ] `params` y `searchParams` se leen con `await`.
- [ ] Las secciones críticas tienen `loading.tsx` y `error.tsx`.
- [ ] Las URLs antiguas tienen una redirección permanente.
- [ ] Los grupos de rutas organizan sin alterar las URLs.

:::callout[Idea clave]{type="key"}
En el App Router, la carpeta `app` es el mapa del sitio: cada carpeta es un segmento, los layouts comparten interfaz sin volver a montarse y los corchetes capturan segmentos dinámicos. `loading.tsx` y `error.tsx` hacen que cada sección cargue y falle por separado.
:::
