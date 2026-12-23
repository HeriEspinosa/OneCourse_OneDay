---
title: Datos estructurados JSON-LD y grafo de entidades
slug: datos-estructurados-json-ld
objective: Implementar bloques JSON-LD de Schema.org enlazados con @id y paridad estricta con el HTML visible para habilitar resultados enriquecidos.
minutes: 50
---

## Situación real

Iker es desarrollador web en NorteTech, una tienda online de periféricos. Las fichas de producto no muestran precio ni disponibilidad en los resultados de búsqueda, y la prueba de resultados enriquecidos da avisos en cientos de páginas. Al revisar el código, Iker encuentra tres bloques JSON-LD distintos por ficha, añadidos por tres plugins: uno con el precio antiguo, otro con «79,00 €» dentro del campo de precio y un tercero con una sección de preguntas frecuentes inventada «para salir en la IA». Además, la marca aparece repetida como objeto suelto en 6.000 páginas.

## El concepto

**Qué son los datos estructurados.** Traducen el significado de una página (quién publica, quién escribe, qué producto se vende y a qué precio) a un formato legible por máquinas. Google recomienda **JSON-LD** frente a Microdata o RDFa: vive en un bloque `<script type="application/ld+json">`, separado del DOM y de las clases CSS, sobrevive a los rediseños y permite expresar un **grafo de entidades** con `@graph`.

**Identificadores `@id` estables.** Cada entidad recibe una URI persistente, como `https://nortetech.example/#organization`. En lugar de repetir la marca o el autor como objetos sueltos en miles de páginas, cada nodo referencia al otro por su `@id`. Así el buscador consolida relaciones como `publisher`, `author` o `brand` sin entidades duplicadas.

**Tipos prioritarios.** No todo el vocabulario de Schema.org tiene impacto en la búsqueda. Conviene centrarse en los tipos con soporte activo:

| Tipo | Propiedades críticas | Función |
|---|---|---|
| `Organization` | `@id`, `name`, `url`, `logo`, `sameAs` | Identidad oficial de la marca |
| `Person` | `@id`, `name`, `url`, `jobTitle`, `sameAs` | Autores reales con credenciales |
| `Article` / `BlogPosting` | `headline`, `datePublished`, `dateModified`, `author`, `publisher` | Fechas y autoría editorial |
| `Product` + `Offer` | `name`, `sku`, `brand`, `offers` (`price`, `priceCurrency`, `availability`) | Precio y disponibilidad |
| `BreadcrumbList` | `itemListElement` | Jerarquía de navegación |

Dos hechos del ecosistema actual: Google limitó los resultados enriquecidos de **`FAQPage`** a sitios oficiales de gobierno y salud, y retiró **`HowTo`**. Además, **no existe un «esquema de IA»** para aparecer en las respuestas generativas: basta con Schema.org estándar, limpio y coherente.

**Paridad estricta.** Todo lo que declara el JSON-LD debe coincidir con lo que ve el usuario: precio, moneda ISO 4217 (`EUR`, `USD`), disponibilidad (`https://schema.org/InStock`), fechas y valoraciones reales. Declarar un precio distinto, marcar como disponible algo agotado o inventar reseñas infringe las políticas de spam y puede provocar una acción manual.

**Generar desde el modelo de datos.** La forma más segura de mantener la paridad es serializar el HTML visible y el JSON-LD desde la misma fuente de datos del servidor, y validar la sintaxis en la integración continua.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://nortetech.example/#organization", "name": "NorteTech" },
    {
      "@type": "Product",
      "@id": "https://nortetech.example/productos/teclado-mecanico-pro#product",
      "name": "Teclado Mecánico Pro 75",
      "sku": "NT-KB-2026",
      "brand": { "@id": "https://nortetech.example/#organization" },
      "offers": { "@type": "Offer", "price": "79.00", "priceCurrency": "EUR", "availability": "https://schema.org/InStock" }
    }
  ]
}
```

## Ejemplo trabajado

Iker rehace los datos estructurados de las fichas.

1. **Inventario.** Desactiva los tres plugins y comprueba que no queda ningún bloque JSON-LD en las fichas.
2. **Grafo único.** Crea un solo bloque por página con `@graph`: la `Organization` con un `@id` fijo, el `Product` con su `@id` propio y el `BreadcrumbList`. La marca del producto referencia a la organización por `@id`, en lugar de repetirla.
3. **Paridad.** El JSON-LD se genera desde el mismo objeto que pinta la ficha. El precio se envía como `"79.00"` con `priceCurrency: "EUR"`, y la disponibilidad sale del stock real.
4. **Limpieza.** Elimina la sección de preguntas frecuentes inventada: no aporta resultados enriquecidos en una tienda y el contenido no era visible para el usuario.
5. **Validación.** Una prueba en la integración continua comprueba que el JSON es válido y que el precio del JSON-LD coincide con el del HTML. Después, Iker revisa una muestra de fichas con la prueba de resultados enriquecidos y con el validador de Schema.org.

En un mes, los avisos de Search Console bajan casi a cero y las fichas vuelven a mostrar precio y disponibilidad.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Varios bloques contradictorios por página | Señales incoherentes | Un único grafo por página |
| Símbolo de moneda dentro de `price` | Valor no numérico | `price` numérico y `priceCurrency` ISO |
| Precio distinto en HTML y JSON-LD | Infringe las políticas | Generar ambos desde la misma fuente |
| `FAQPage` o `HowTo` en fichas comerciales | Sin resultado enriquecido | Tipos con soporte activo |
| Entidades repetidas sin `@id` | El grafo se fragmenta | Referencias por `@id` estable |
| Buscar un «esquema de IA» | No existe | Schema.org estándar y limpio |

## Criterio profesional

Quien implementa datos estructurados con criterio los trata como un espejo legible por máquinas del contenido visible, nunca como una capa oculta para buscadores. Construye un único grafo por página con identificadores estables, se centra en los tipos con soporte activo y genera el JSON-LD desde el mismo modelo que el HTML. Valida en cada despliegue y desconfía de cualquier atajo que prometa visibilidad en la IA.

## Checklist

- [ ] Hay un único bloque JSON-LD por página.
- [ ] Las entidades tienen `@id` estables.
- [ ] Las relaciones se expresan por `@id`.
- [ ] `price` es numérico y `priceCurrency` usa ISO 4217.
- [ ] La disponibilidad sale del stock real.
- [ ] Todo dato del JSON-LD es visible en la página.
- [ ] No se usan tipos retirados o restringidos sin motivo.
- [ ] La integración continua valida sintaxis y paridad.

:::callout[Idea clave]{type="key"}
El JSON-LD es un espejo del contenido visible: un único grafo con `@id` estables, generado desde la misma fuente que el HTML y con paridad exacta en precio, disponibilidad y fechas.
:::
