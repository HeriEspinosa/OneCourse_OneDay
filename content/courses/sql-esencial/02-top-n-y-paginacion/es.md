---
title: Top-N y paginación con LIMIT y OFFSET
slug: top-n-y-paginacion
objective: Extraer rankings Top-N y páginas deterministas de una tabla usando ORDER BY, LIMIT y OFFSET sin duplicar ni omitir filas.
minutes: 50
---

## Situación real

Eres desarrollador backend en un catálogo de comercio electrónico con 120 000 productos. El equipo de soporte recibe quejas de clientes: al navegar de la página 1 a la página 2 de los productos más caros, un televisor aparece repetido en ambas páginas y una cafetera de igual precio jamás aparece. Al revisar el endpoint encuentras `SELECT id, nombre, precio FROM productos WHERE activo = true ORDER BY precio DESC LIMIT 20 OFFSET 20`. Como varios productos comparten exactamente el mismo precio (`199.99`) y no existe desempate determinista, PostgreSQL reordena libremente esos empates entre peticiones, rompiendo la paginación ante los ojos del usuario.

## El concepto

En SQL, las cláusulas **`LIMIT`** y **`OFFSET`** recortan la porción final de resultados **después** de filtrar con `WHERE` y ordenar con `ORDER BY`:

- **`LIMIT n`** restringe el resultado a como máximo `n` filas (ideal para rankings Top-5, Top-10 o el tamaño de página de una API).
- **`OFFSET k`** descarta las primeras `k` filas del conjunto ya ordenado antes de empezar a devolver las `n` filas de `LIMIT`.

Para paginar un listado numerado con páginas de tamaño `tamano_pagina` empezando en la página 1, la fórmula exacta es:

- **Página 1:** `LIMIT tamano_pagina OFFSET 0`
- **Página *p*:** `LIMIT tamano_pagina OFFSET (p - 1) * tamano_pagina`

Por ejemplo, para la **página 2** con **3 filas por página**, debes usar `LIMIT 3 OFFSET 3` (saltas los 3 primeros elementos de la página 1 y devuelves los puestos 4, 5 y 6).

Un principio indispensable de PostgreSQL: **`LIMIT` y `OFFSET` sin un `ORDER BY` totalmente determinista son un bug latente**. Si el criterio principal de orden admite empates (como `precio` o `fecha`), la última columna del `ORDER BY` debe ser siempre una columna única (`PRIMARY KEY` como `id`) para que cada fila ocupe una posición exacta y repetible entre páginas.

## Ejemplo trabajado

Supongamos la tabla `productos` de un catálogo retail:

```sql
CREATE TABLE productos (
  id        int PRIMARY KEY,
  nombre    text NOT NULL,
  categoria text NOT NULL, -- 'electronica' | 'hogar' | 'ropa'
  precio    numeric(10,2) NOT NULL,
  stock     int NOT NULL,
  activo    boolean NOT NULL
);
```

Supón que necesitas la **página 2** (3 productos por página) de productos **activos** (`activo = true`), con **existencias** (`stock > 0`) y de las categorías `'electronica'` o `'hogar'`, ordenados del más caro al más barato y desempatados por `id ASC`:

| id | nombre | categoria | precio | stock | activo | ¿Elegible? |
|---|---|---|---|---|---|---|
| 1 | Monitor 4K | electronica | 500.00 | 8 | true | Sí (puesto 1) |
| 2 | Cafetera Pro | hogar | 300.00 | 4 | true | Sí (puesto 2) |
| 3 | Auriculares | electronica | 200.00 | 10 | true | Sí (puesto 3) |
| 4 | Licuadora | hogar | 200.00 | 5 | true | Sí (puesto 4) |
| 5 | Teclado | electronica | 120.00 | 0 | true | No (sin stock) |
| 6 | Lámpara | hogar | 90.00 | 12 | true | Sí (puesto 5) |
| 7 | Chaqueta | ropa | 450.00 | 6 | true | No (categoría ropa) |
| 8 | Consola | electronica | 600.00 | 3 | false | No (inactivo) |

Primero `WHERE` descarta los puestos no elegibles (`5`, `7` y `8`). Quedan 5 productos ordenados por `precio DESC, id ASC`: `1` (500), `2` (300), `3` (200), `4` (200) y `6` (90). Observa cómo el empate en `200.00` coloca de forma estable a `3` al final de la página 1 y a `4` al inicio de la página 2.

```sql
SELECT id, nombre, precio
FROM productos
WHERE activo = true
  AND stock > 0
  AND categoria IN ('electronica', 'hogar')
ORDER BY precio DESC, id ASC
LIMIT 3 OFFSET 3;
```

Al aplicar `LIMIT 3 OFFSET 3`, PostgreSQL salta los puestos 1, 2 y 3 y devuelve los puestos 4 y 5 (una última página incompleta de 2 filas):

| id | nombre | precio |
|---|---|---|
| 4 | Licuadora | 200.00 |
| 6 | Lámpara | 90.00 |

Si solo hubiera 3 o menos productos elegibles, la consulta devuelve limpiamente un conjunto vacío (`0` filas) sin error.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Calcular mal el desplazamiento (usar `OFFSET 2` en vez de `OFFSET 3` para página 2 de 3) | El último elemento de la página 1 reaparece como primer elemento de la página 2 | Aplica siempre `OFFSET (pagina - 1) * tamano_pagina` |
| Usar `LIMIT` / `OFFSET` sin desempate único en `ORDER BY` | Productos con el mismo precio se repiten o se saltan al cambiar de página | Añade `id ASC` (u otra clave única) al final de `ORDER BY` |
| Filtrar `stock` o `activo` en la capa de aplicación después de `LIMIT` | La página 1 devuelve menos filas de las solicitadas porque descartaste registros tras recortar | Aplica todos los filtros de elegibilidad en el `WHERE` antes de `ORDER BY` y `LIMIT` |
| Usar `OFFSET` profundo (`OFFSET 100000`) en tablas millonarias | Las páginas altas tardan segundos porque PostgreSQL debe leer y descartar las 100 000 filas previas | Para *scroll* infinito o APIs de gran volumen, migra a paginación por cursor (*keyset pagination*) |
| Olvidar que `ORDER BY` sobre columnas anulables coloca `NULL` al principio con `DESC` | Productos sin precio (`NULL`) encabezan la página 1 del ranking más caro | En columnas que permitan `NULL`, especifica `ORDER BY precio DESC NULLS LAST, id ASC` |

## Criterio profesional

`LIMIT` con `OFFSET` es claro, estándar y suficiente para tableros administrativos, rankings Top-N y catálogos con pocas decenas de páginas donde el usuario puede saltar directamente a la «página 4».

Sin embargo, todo ingeniero senior conoce sus **dos limitaciones** en producción:

1. **Rendimiento en páginas profundas:** PostgreSQL no «salta mágicamente» a la fila 50 000; evalúa y descarta las 50 000 filas anteriores. A partir de miles de filas paginadas secuencialmente, usa **paginación por cursor (*keyset*)**: `WHERE (precio, id) < (ultimo_precio, ultimo_id) ORDER BY precio DESC, id ASC LIMIT 20`, que aprovecha un índice compuesto en tiempo casi constante.
2. **Deriva de datos (*pagination drift*):** si entre la petición de la página 1 y la página 2 se inserta un producto nuevo más caro, con `OFFSET` el último producto de la página 1 se desplaza al inicio de la página 2. La paginación por cursor también elimina ese efecto en feeds dinámicos.

En SQL estándar (y soportado en PostgreSQL moderno), también puedes encontrar `FETCH FIRST 3 ROWS ONLY` equivalente a `LIMIT 3`; en proyectos PostgreSQL `LIMIT` y `OFFSET` siguen siendo la forma más idiomática y concisa.

## Checklist

- [ ] Apliqué todos los filtros de negocio en `WHERE` antes de ordenar y recortar con `LIMIT`/`OFFSET`.
- [ ] Calculé el desplazamiento con la fórmula `(pagina - 1) * tamano_pagina`.
- [ ] Incluí una columna única (como `id ASC`) al final de `ORDER BY` para garantizar límites de página estables.
- [ ] Verifiqué cómo responde la consulta cuando la página solicitada está incompleta o completamente vacía.
- [ ] Evalué si el volumen real de la tabla amerita `OFFSET` o paginación por cursor (*keyset*).

:::callout[Idea clave]{type="key"}
Una paginación SQL solo es confiable cuando todos los filtros van en `WHERE`, el `OFFSET` sigue `(página − 1) × tamaño` y `ORDER BY` termina siempre en una clave única de desempate.
:::
