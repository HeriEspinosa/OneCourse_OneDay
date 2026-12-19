---
title: Datos estructurados JSON-LD y grafo de entidades
slug: datos-estructurados-json-ld
objective: Implementar bloques JSON-LD de Schema.org enlazados con @id y paridad estricta con el HTML visible para habilitar resultados enriquecidos.
minutes: 50
---

## Por qué JSON-LD y grafos con `@id` estables

Los datos estructurados traducen el significado de una página —quién publica, quién escribe, qué producto se vende y a qué precio— a un formato legible por máquinas. Google recomienda **JSON-LD** frente a Microdata o RDFa porque vive en un bloque `<script type="application/ld+json">` desacoplado de las clases CSS y de la jerarquía DOM, sobrevive a rediseños visuales y permite expresar un **grafo conectado de entidades** mediante `@graph`.

La pieza arquitectónica clave es el identificador **`@id`**: una URI persistente (por ejemplo, `https://nortetech.example/#organization` o `https://nortetech.example/autores/marta-gil#person`). En lugar de repetir objetos desconectados de marca o autor en miles de páginas, cada nodo referencia al otro por `@id`. Así el buscador consolida las relaciones `publisher`, `author`, `brand` y `mainEntityOfPage` sin fragmentar entidades duplicadas.

## Tipos prioritarios de Schema.org vigentes en 2026

No todo el vocabulario de Schema.org produce impacto en búsqueda. En 2026 conviene centrarse en los tipos con soporte activo y alto valor semántico, descartando formatos retirados:

| Tipo Schema.org | Propiedades críticas | Rol en búsqueda |
|---|---|---|
| `Organization` | `@id`, `name`, `url`, `logo`, `sameAs` | Ancla la identidad oficial de la marca y perfiles verificados |
| `Person` | `@id`, `name`, `url`, `jobTitle`, `sameAs` | Conecta artículos con autores reales y credenciales comprobables |
| `Article` / `BlogPosting` | `headline`, `datePublished`, `dateModified`, `author`, `publisher`, `image` | Aclara fechas, autoría y entidad editorial en noticias y guías |
| `Product` + `Offer` | `name`, `sku`, `brand`, `offers` (`price`, `priceCurrency`, `availability`) | Habilita precio, moneda y disponibilidad en fichas comerciales |
| `BreadcrumbList` | `itemListElement` (`position`, `name`, `item`) | Representa la jerarquía de navegación dentro del resultado |

Ten presentes dos hechos clave del ecosistema actual: Google restringió los resultados enriquecidos de **`FAQPage`** (limitados principalmente a sitios oficiales de gobierno y salud) y retiró por completo **`HowTo`**. Además, **no existe un «esquema especial de IA»** para aparecer en AI Overviews: basta con JSON-LD estándar de Schema.org limpio y consistente.

## Paridad estricta y generación desde el modelo de datos

Toda propiedad declarada en JSON-LD debe coincidir exactamente con lo que un usuario ve al cargar la página: precio, moneda ISO 4217 (`EUR`, `USD`), disponibilidad (`https://schema.org/InStock` o `OutOfStock`), fechas reales y valoraciones verificables. Declarar precios distintos al HTML, marcar productos agotados como disponibles o inyectar reseñas inexistentes infringe las políticas de spam de datos estructurados y puede provocar una acción manual.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://nortetech.example/#organization",
      "name": "NorteTech",
      "url": "https://nortetech.example/"
    },
    {
      "@type": "Product",
      "@id": "https://nortetech.example/productos/teclado-mecanico-pro#product",
      "name": "Teclado Mecánico Pro 75",
      "sku": "NT-KB-2026",
      "brand": { "@id": "https://nortetech.example/#organization" },
      "offers": {
        "@type": "Offer",
        "price": "79.00",
        "priceCurrency": "EUR",
        "availability": "https://schema.org/InStock"
      }
    }
  ]
}
</script>
```

## Antipatrones frecuentes

- **✗** Incluir el símbolo de moneda dentro de `price` (`"79,00 €"`) o mostrar un precio en HTML y otro en JSON-LD.
- **✓** Serializar HTML y JSON-LD desde el mismo modelo del servidor, separando `price` numérico y `priceCurrency` ISO 4217.
- **✗** Añadir `FAQPage` o `HowTo` en fichas comerciales genéricas esperando desplegables en la SERP.
- **✓** Priorizar `Organization`, `Person`, `Article`, `Product`/`Offer` y validar despliegues con Rich Results Test y Schema Markup Validator.

:::callout[Sin paridad visible no hay dato estructurado válido]{type="warning"}
JSON-LD es un espejo legible por máquinas del contenido visible, nunca una capa oculta para buscadores. Genera el bloque desde la misma fuente de datos que renderiza el DOM y valida su sintaxis JSON en CI.
:::
