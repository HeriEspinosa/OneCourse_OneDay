---
title: Inyección SQL y consultas parametrizadas
slug: inyeccion-sql
objective: Construir consultas SQL dinámicas con parámetros posicionales ($1, $2…) para que ningún dato del usuario se ejecute como código.
minutes: 50
---

## Situación real

En una auditoría externa de una tienda online, alguien escribió `x' OR '1'='1` en el buscador de productos y obtuvo la lista completa de clientes con sus correos. El buscador armaba la consulta SQL pegando el texto del usuario. El equipo tiene una semana para corregirlo antes del siguiente despliegue y quiere asegurarse de que ningún otro formulario de la aplicación tenga el mismo problema.

## El concepto

**El ataque más antiguo que sigue funcionando.** La **inyección**, A05 en el OWASP Top 10:2025, ocurre cuando un dato que escribe el usuario termina **interpretado como código**. El ejemplo clásico es concatenar texto para armar una consulta:

```js
// ✗ NUNCA
const sql = "SELECT * FROM users WHERE email = '" + email + "' AND password_hash = '" + hash + "'";
```

Si alguien escribe como correo `' OR '1'='1' --`, la consulta se convierte en:

```sql
SELECT * FROM users WHERE email = '' OR '1'='1' --' AND password_hash = '…'
```

`'1'='1'` siempre es verdadero y `--` comenta el resto: el atacante entra sin contraseña. Con la misma técnica se pueden leer tablas enteras, modificar datos o, en algunas configuraciones, ejecutar comandos en el servidor.

**La solución: separar código y datos.** Una **consulta parametrizada** envía la estructura SQL y los valores **por separado**. La base de datos analiza primero la consulta y después recibe los valores como datos puros, que nunca se interpretan como SQL:

```js
// ✓ PostgreSQL (node-postgres): $1, $2… son marcadores de posición
await client.query(
  'SELECT id, name FROM users WHERE email = $1 AND active = $2',
  [email, true],
);
```

No importa lo que contenga `email`: será siempre un texto comparado con la columna. Los ORM y constructores de consultas, como Prisma, Drizzle o Knex, parametrizan por ti, **excepto** en sus funciones de SQL crudo cuando les pasas texto concatenado. En Prisma, `$queryRaw` con plantilla etiquetada es seguro, mientras que `$queryRawUnsafe` con texto concatenado no lo es.

**Consultas dinámicas sin concatenar valores.** En un buscador con filtros opcionales sí concatenas, pero **solo fragmentos fijos escritos por ti**, nunca valores. Cada filtro activo añade una condición con su marcador y guarda su valor en la lista:

```js
const where = [];
const values = [];
if (filters.category) {
  values.push(filters.category);
  where.push(`category = $${values.length}`);
}
```

**Lo que no se puede parametrizar.** Los nombres de columnas, de tablas o la dirección del orden no admiten marcadores. Si vienen del usuario, se comparan con una **lista permitida**, como `['price', 'name']`, y se rechaza cualquier otro valor.

**Más allá de SQL.** La misma idea sirve para otras inyecciones: comandos del sistema (pasar argumentos como lista, no como texto para la shell), consultas a bases de datos NoSQL (no aceptar objetos con operadores como `$ne` desde la petición) o plantillas. La regla es siempre la misma: los datos viajan separados del código.

**Capas adicionales.** La validación de entradas con un esquema rechaza formatos absurdos antes de llegar a la base de datos, y el usuario de la base de datos de la aplicación tiene solo los permisos que necesita. Si algo falla, el daño queda limitado.

## Ejemplo trabajado

**Paso 1. Reproducir.** En un entorno de pruebas, `x' OR '1'='1` en el buscador devuelve todos los productos, y con `UNION SELECT` aparecen los correos de clientes.

**Paso 2. Reescribir.** El buscador construye la consulta con marcadores `$1`, `$2`… y una lista de valores, como harás en la práctica.

**Paso 3. Ordenación segura.** El parámetro de orden se compara con `['price', 'name', 'id']`; cualquier otro valor usa `id`.

**Paso 4. Barrido.** Una búsqueda en el código de concatenaciones dentro de llamadas a `query` y de `$queryRawUnsafe` encuentra otros tres casos, que se corrigen.

**Paso 5. Prevenir.** Una regla de análisis estático en CI marca cualquier SQL crudo con concatenación, y el usuario de la base de datos de la aplicación pierde los permisos que no usa.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Concatenar valores en SQL | `+` o plantillas dentro de la consulta | Parámetros posicionales |
| «Escapar» comillas a mano | Funciones de limpieza propias | Parametrización |
| SQL crudo inseguro en el ORM | `$queryRawUnsafe` con texto del usuario | Plantillas etiquetadas o el constructor |
| Columna de orden desde la petición | `ORDER BY ${sort}` | Lista permitida |
| Objetos de la petición en consultas NoSQL | Operadores como `$ne` aceptados | Validar tipos con un esquema |
| Usuario de base de datos con todos los permisos | Una inyección puede borrar tablas | Mínimo privilegio |

## Criterio profesional

- **Separar código y datos es innegociable.** No hay excepciones por «es un campo interno».
- **Desconfía del SQL crudo.** Cada uso debe estar justificado y revisado.
- **Valida y limita.** El esquema y el mínimo privilegio no sustituyen a la parametrización, pero reducen el daño.
- **Automatiza la detección.** Las reglas de análisis estático encuentran concatenaciones que se escapan en la revisión.

## Checklist

- [ ] Todas las consultas usan parámetros o un ORM sin SQL crudo concatenado.
- [ ] Los nombres de columna y el orden se validan con listas permitidas.
- [ ] Las entradas se validan con un esquema antes de la consulta.
- [ ] El usuario de la base de datos tiene el mínimo privilegio.
- [ ] Hay pruebas que intentan inyectar SQL en cada filtro.
- [ ] El análisis estático marca el SQL crudo con concatenación.

:::callout[Idea clave]{type="key"}
La inyección ocurre cuando un dato se convierte en código. Las consultas parametrizadas lo impiden al enviar la estructura y los valores por separado; lo que no se puede parametrizar se valida con listas permitidas, y el mínimo privilegio limita el daño si algo falla.
:::
