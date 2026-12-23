---
title: Renderizado, streaming y SEO
slug: renderizado-streaming-y-seo
objective: Diseñar páginas que combinan prerenderizado y streaming con Suspense, y generar metadatos, sitemap e imágenes optimizadas.
minutes: 50
---

## Situación real

La ficha de producto de la tienda muestra una pantalla en blanco durante 2,8 segundos: el servidor espera a la consulta de precios personalizados, la más lenta, antes de enviar nada. Además, todas las fichas comparten el título «Tienda online», así que en los buscadores aparecen como resultados idénticos, y al compartirlas en redes la vista previa sale sin imagen. Te piden que la página aparezca al instante, que cada producto destaque en los buscadores y que la foto principal deje de ser el elemento más lento.

## El concepto

**Prerenderizado parcial.** Con Cache Components, Next.js genera para cada ruta un **esqueleto estático**: todo lo que no depende del visitante, incluidos los datos marcados con `use cache`. Las partes que dependen de la petición, como el carrito o los precios personalizados, se envuelven en `<Suspense>` con un *fallback*. El navegador recibe el esqueleto al instante y cada parte dinámica llega después en *streaming*, dentro de la **misma respuesta HTTP**:

```tsx
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id); // 'use cache' dentro
  return (
    <>
      <ProductInfo product={product} />
      <Suspense fallback={<PriceSkeleton />}>
        <PersonalPrice productId={id} />
      </Suspense>
    </>
  );
}
```

Si un componente lee `cookies()`, `headers()`, `searchParams` o llama a `connection()` fuera de un límite de Suspense y sin caché, Next.js lo avisa al construir. Así el framework te obliga a decidir qué es estático y qué es dinámico. `loading.tsx` es un atajo que envuelve todo el segmento en un Suspense.

**Rutas dinámicas prerenderizadas.** `generateStaticParams` devuelve los parámetros que se prerenderizan en el build. Con miles de productos se prerenderizan los más visitados y el resto se genera en la primera visita y queda disponible para las siguientes.

**Metadatos para buscadores y redes.** Un `export const metadata` sirve para páginas fijas. Para fichas se usa `generateMetadata`, que recibe `params`:

```tsx
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  return {
    title: `${product.name} | Tienda`,
    description: product.summary,
    alternates: { canonical: `/shop/${id}` },
  };
}
```

Si la página y `generateMetadata` llaman a la misma función, envuélvela con `cache` de React o márcala con `use cache` para que la consulta se haga una sola vez. Otros archivos especiales completan el SEO: `sitemap.ts` genera `/sitemap.xml`, `robots.ts` genera `/robots.txt` y `opengraph-image.tsx` crea la imagen de la vista previa en redes.

**Imágenes.** El componente `Image` redimensiona, sirve formatos modernos como AVIF o WebP, carga en diferido por defecto y exige dimensiones para reservar el espacio y evitar saltos de diseño (CLS). La imagen que define el **LCP**, normalmente la foto principal, debe marcarse para que se precargue con prioridad. El texto alternativo sigue siendo obligatorio.

## Ejemplo trabajado

**Paso 1. Separar.** Nombre, descripción, fotos y reseñas son iguales para todos y se cachean con `use cache`. El precio personalizado depende de la sesión y va en su propio componente.

**Paso 2. Envolver.** `PersonalPrice` se coloca dentro de `<Suspense>` con un esqueleto del mismo tamaño que el precio final, para que no haya saltos.

**Paso 3. Prerenderizar.** `generateStaticParams` devuelve los 500 productos más vendidos. El build pasa de 50 minutos a 4, y el resto de fichas se generan en su primera visita.

**Paso 4. SEO.** `generateMetadata` da un título y una descripción únicos por producto, con su URL canónica. `sitemap.ts` lista las 40 000 fichas y `opengraph-image.tsx` genera la imagen para redes con la foto y el precio.

**Paso 5. Medir.** La foto principal se precarga con prioridad. El primer contenido aparece a los 0,4 segundos y el LCP baja de 2,8 a 1,1 segundos.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Esperar a la consulta más lenta antes de enviar nada | Pantalla en blanco larga | Suspense alrededor de la parte lenta |
| Fallbacks de tamaño distinto al contenido | Saltos de diseño al cargar | Esqueletos con las mismas dimensiones |
| El mismo título en todas las páginas | Resultados idénticos en buscadores | `generateMetadata` por página |
| Prerenderizar decenas de miles de rutas | Builds de casi una hora | Prerenderizar solo las más visitadas |
| La imagen LCP con carga diferida | LCP alto en las métricas | Precargarla con prioridad |
| Consultas duplicadas entre metadatos y página | El doble de consultas en la base de datos | `cache` de React o `use cache` |

## Criterio profesional

- **Lo estático primero.** Todo lo que puede prerenderizarse se prerenderiza; lo dinámico se aísla.
- **Cada Suspense es una decisión de producto.** Elige qué ve el usuario mientras espera.
- **El SEO se programa.** Títulos, descripciones, URLs canónicas y sitemap salen de los datos, no se escriben a mano.
- **Mide con usuarios reales.** Las Core Web Vitals de campo mandan sobre las de tu portátil.

## Checklist

- [ ] La parte estática de la página se prerenderiza.
- [ ] Lo que depende del visitante está dentro de Suspense con un esqueleto del mismo tamaño.
- [ ] Las rutas con más tráfico están en `generateStaticParams`.
- [ ] Cada página tiene título, descripción y URL canónica propios.
- [ ] Existen `sitemap.ts`, `robots.ts` e imagen Open Graph.
- [ ] La imagen LCP se precarga y todas tienen texto alternativo.

:::callout[Idea clave]{type="key"}
Con Cache Components, la página sale en dos tiempos: un esqueleto estático al instante y las partes dinámicas en streaming dentro de Suspense. Los metadatos, el sitemap y las imágenes se generan desde los datos para que cada página sea rápida y destaque en buscadores y redes.
:::
