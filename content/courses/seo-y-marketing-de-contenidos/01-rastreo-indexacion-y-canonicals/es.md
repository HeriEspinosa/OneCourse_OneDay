---
title: Rastreo, indexación, canonicals y hreflang
slug: rastreo-indexacion-y-canonicals
objective: Configurar robots.txt, directivas noindex, etiquetas canonical y hreflang en el HTML para controlar qué URLs rastrea e indexa un buscador.
minutes: 50
---

## Situación real

Lucas lleva el SEO de AcmeCloud, un software de copias de seguridad en la nube. Tras un despliegue, la página de precios en español desaparece de los resultados y en su lugar aparece una URL de staging con el título «Untitled». Además, Google muestra la versión inglesa a usuarios de México, y Search Console avisa de 4.000 URLs duplicadas con parámetros de campaña. Para «arreglarlo», alguien del equipo añadió `Disallow: /staging/` y un `noindex` a la vez, y nada cambió. Lucas tiene que entender qué controla cada mecanismo.

## El concepto

**Cuatro fases de cada URL.** Un buscador procesa cada URL en secuencia:

1. **Descubrimiento:** a través de enlaces internos, enlaces externos y sitemaps XML.
2. **Rastreo:** la descarga HTTP, condicionada por `robots.txt` y por la capacidad del servidor.
3. **Renderizado:** la ejecución de HTML, CSS y JavaScript.
4. **Indexación:** la elección de la URL canónica y el almacenamiento en el índice.

**Rastrear no es indexar.** Un `Disallow` en `robots.txt` solo impide la descarga; **no impide que la URL aparezca en el índice** si recibe enlaces. Y si el rastreo está bloqueado, el robot nunca lee un `noindex` en la página, así que la URL puede seguir indexada, sin descripción.

| Mecanismo | Fase | Efecto | Cuándo usarlo |
|---|---|---|---|
| `robots.txt` con `Disallow` | Rastreo | Evita descargas | Búsquedas internas o filtros infinitos |
| `noindex` (meta robots o `X-Robots-Tag`) | Indexación | Excluye la URL tras rastrearla | Páginas públicas sin valor orgánico |
| Redirección `301` o `308` | Rastreo e indexación | Consolida señales en el destino | Migraciones y cambios permanentes |
| `<link rel="canonical">` | Canonicalización | Sugerencia fuerte de URL preferida | Variantes con parámetros o contenido sindicado |
| Código `404` o `410` | Indexación | Retira la URL | Recursos eliminados sin sustituto |

**Canonicals.** Las URLs se multiplican sin que cambie el contenido: parámetros de campaña, filtros, mayúsculas, barras finales. La etiqueta canonical lo resuelve si cumple cuatro reglas:

- **URL absoluta con HTTPS.**
- **Canonical autorreferenciado** en la versión principal.
- **Solo apunta a URLs indexables** que responden `200`.
- **Es coherente** con los enlaces internos y el sitemap.

Es una sugerencia fuerte, no una orden: si los enlaces internos o las redirecciones la contradicen, el buscador puede elegir otra URL.

**hreflang.** En sitios multilingües, indica qué versión mostrar según el idioma y el país, con códigos ISO (`es`, `es-MX`, `en-US`). Cada página incluye su autorreferencia, todas las alternativas con **reciprocidad** (si A apunta a B, B apunta a A) y una entrada `x-default`. Cada idioma conserva su propio canonical: la versión española nunca canonicaliza hacia la inglesa.

**Sitemap XML.** Solo debe listar URLs canónicas, indexables y con respuesta `200`. La fecha `<lastmod>` se actualiza solo ante cambios reales; Google ignora `<priority>` y `<changefreq>`.

```html
<html lang="es">
<head>
  <title>Planes y precios de AcmeCloud</title>
  <link rel="canonical" href="https://acmecloud.example/es/precios">
  <link rel="alternate" hreflang="es" href="https://acmecloud.example/es/precios">
  <link rel="alternate" hreflang="en" href="https://acmecloud.example/en/pricing">
  <link rel="alternate" hreflang="x-default" href="https://acmecloud.example/en/pricing">
</head>
```

## Ejemplo trabajado

Lucas revisa cada problema por fases.

1. **Staging indexado.** El `Disallow` impedía que el robot leyera el `noindex`. Lucas retira el `Disallow` temporalmente para que se lea el `noindex` y, sobre todo, protege staging con autenticación (`401`). Así, el contenido privado no depende de directivas SEO.
2. **Página de precios desaparecida.** La inspección de URL muestra que el despliegue copió de staging un `noindex` y un canonical que apuntaba a staging. Se corrigen y se solicita la indexación.
3. **Versión inglesa en México.** El hreflang de la página inglesa no devolvía el enlace a la española: faltaba reciprocidad. Se generan las anotaciones desde el mismo enrutador para todos los idiomas.
4. **4.000 duplicados con parámetros.** Las variantes con `utm_` ya tenían canonical, pero el sitemap listaba algunas y los enlaces internos de un banner las usaban. Se limpian el sitemap y los enlaces.
5. **Prevención.** Una prueba automática en el despliegue falla si una página de producción contiene `noindex` o un canonical hacia otro dominio.

En tres semanas, la página de precios vuelve a sus posiciones y las URLs duplicadas dejan de crecer.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| `Disallow` + `noindex` para desindexar | El robot no puede leer el `noindex` | Permitir el rastreo o usar autenticación |
| Proteger datos con `robots.txt` | Es público y no protege nada | Autenticación en el servidor |
| Canonicals relativos | Se interpretan mal | URLs absolutas con HTTPS |
| Canonical de un idioma hacia otro | Se pierde la versión local | Canonical autorreferenciado por idioma |
| hreflang sin reciprocidad | Se ignora la anotación | Generar todos los enlaces desde una fuente |
| Sitemap con redirecciones o `noindex` | Señales contradictorias | Solo URLs canónicas con `200` |

## Criterio profesional

Quien gestiona el SEO técnico con criterio separa rastreo de indexación y elige el mecanismo según la fase que quiere controlar. Nunca usa `robots.txt` para desindexar ni para proteger datos. Genera canonicals, hreflang y sitemaps desde la misma fuente de verdad, con URLs absolutas y coherentes con los enlaces internos. Además, automatiza comprobaciones en cada despliegue para que un error de staging no llegue a producción.

## Checklist

- [ ] `robots.txt` solo controla el rastreo.
- [ ] Las páginas que se quieren desindexar son rastreables.
- [ ] Los entornos privados exigen autenticación.
- [ ] Cada página indexable tiene canonical autorreferenciado y absoluto.
- [ ] hreflang es recíproco e incluye `x-default`.
- [ ] Cada idioma tiene su propio canonical.
- [ ] El sitemap solo lista URLs canónicas con `200`.
- [ ] Hay pruebas automáticas contra `noindex` en producción.

:::callout[Idea clave]{type="key"}
`robots.txt` controla el rastreo, `noindex` la indexación y el canonical la URL preferida. Genera canonicals, hreflang y sitemaps desde una misma fuente y protege lo privado con autenticación.
:::
