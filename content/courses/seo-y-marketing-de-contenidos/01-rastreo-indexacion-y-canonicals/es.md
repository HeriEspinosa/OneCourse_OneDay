---
title: Rastreo, indexación, canonicals y hreflang
slug: rastreo-indexacion-y-canonicals
objective: Configurar robots.txt, directivas noindex, etiquetas canonical y hreflang en el HTML para controlar qué URLs rastrea e indexa un buscador.
minutes: 45
---

## Rastreo frente a indexación: dos fases independientes

Un buscador procesa cada URL en una tubería secuencial: **descubrimiento** (enlaces internos y sitemaps XML), **rastreo** (descarga HTTP condicionada por `robots.txt` y capacidad del servidor), **renderizado** (ejecución de HTML, CSS y JavaScript) e **indexación** (canonicalización y almacenamiento en el índice).

Confundir rastreo con indexación provoca incidentes graves en producción. La regla `Disallow` en `robots.txt` solo impide que el robot descargue el recurso; **no impide que la URL aparezca en el índice** si recibe enlaces externos o internos. Peor aún: al bloquear el rastreo, Googlebot nunca descarga el documento ni lee una etiqueta `<meta name="robots" content="noindex">`, dejando la URL indexada indefinidamente sin descripción.

| Mecanismo | Fase afectada | Efecto real | Cuándo aplicarlo |
|---|---|---|---|
| `robots.txt` (`Disallow`) | Rastreo | Evita descargas HTTP | Proteger presupuesto de rastreo en búsquedas internas o facetas infinitas |
| `meta robots` / `X-Robots-Tag: noindex` | Indexación | Excluye la URL del índice tras rastrearla | Páginas públicas sin valor orgánico (gracias, staging accesible, filtros) |
| Redirección `301` / `308` | Rastreo e indexación | Consolida señales en la URL destino | Migraciones, cambio de dominio, HTTP → HTTPS o fusiones permanentes |
| `<link rel="canonical">` | Canonicalización | Sugerencia fuerte de URL preferida | Variantes con parámetros (`utm_*`, ordenación) o contenido sindicado |
| Código `404` / `410` | Indexación | Retira la URL al confirmar ausencia | Recursos eliminados sin sustituto equivalente |

## Canonicals y control de contenido duplicado

En comercio electrónico y SaaS, las URLs se multiplican sin que cambie el contenido principal: parámetros de campaña (`?utm_source=ads`), filtros combinables, mayúsculas o barras finales. Si cada variante devuelve `200 OK` sin señal canónica, los enlaces se diluyen y el rastreador malgasta cuota.

La etiqueta `<link rel="canonical">` resuelve la duplicación siempre que siga cuatro reglas estrictas: usar **URLs absolutas con HTTPS**, incluir un **canonical autorreferenciado** en la propia versión principal, apuntar únicamente a URLs `200 OK` indexables y mantener coherencia total con los enlaces internos y el sitemap XML. Recuerda que `canonical` es una **sugerencia fuerte**, no una directiva obligatoria: si contradices la etiqueta desde los enlaces internos o las redirecciones, Google puede ignorarla y elegir otra URL.

## Internacionalización con hreflang y sitemaps XML

Para sitios multilingües o multirregionales, las anotaciones `hreflang` indican qué variante mostrar según idioma y país del usuario usando códigos ISO 639-1 y, opcionalmente, ISO 3166-1 Alpha-2 (`es`, `es-MX`, `en-US`). Cada página debe incluir su **autorreferencia**, todos los enlaces alternativos con **reciprocidad exacta** (si A apunta a B, B debe apuntar a A) y una entrada `x-default` para regiones sin versión dedicada. Nunca apuntes el `canonical` de la versión en español hacia la URL en inglés: cada idioma conserva su propio canonical autorreferenciado.

El **sitemap XML** complementa el descubrimiento, pero solo debe listar URLs limpias, canónicas e indexables que respondan `200 OK`. Mantén `<lastmod>` actualizado únicamente ante cambios reales de contenido; Google ignora `<priority>` y `<changefreq>`.

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Planes y precios de AcmeCloud</title>
  <meta name="description" content="Compara planes mensual y anual de AcmeCloud con SLA garantizado y soporte técnico.">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="https://acmecloud.example/es/precios">
  <link rel="alternate" hreflang="es" href="https://acmecloud.example/es/precios">
  <link rel="alternate" hreflang="en" href="https://acmecloud.example/en/pricing">
  <link rel="alternate" hreflang="x-default" href="https://acmecloud.example/en/pricing">
</head>
```

## Decisiones en la práctica

- **✗** Bloquear `/checkout` o una página de campaña en `robots.txt` y añadir `noindex` esperando desindexarla.
- **✓** Permitir el rastreo para que Googlebot lea `noindex` o proteger rutas privadas con autenticación (`401`/`403`).
- **✗** Colocar rutas relativas en `canonical` o listar URLs con redirección `301` dentro de `sitemap.xml`.
- **✓** Generar `canonical`, `hreflang` y `sitemap.xml` desde el mismo enrutador canónico con URLs absolutas HTTPS.

:::callout[robots.txt no desindexa ni protege datos sensibles]{type="warning"}
El archivo `robots.txt` es público y únicamente gestiona el rastreo. Para retirar una URL pública del índice, deja que el rastreador lea `noindex`; para contenido privado, exige autenticación en servidor (`401`/`403`) sin depender de directivas SEO.
:::
