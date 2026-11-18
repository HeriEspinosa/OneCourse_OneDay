---
title: Inyección SQL y consultas parametrizadas
slug: inyeccion-sql
objective: Construir consultas SQL dinámicas con parámetros posicionales ($1, $2…) para que ningún dato del usuario se ejecute como código.
minutes: 50
---

## El ataque más viejo que sigue funcionando

La **inyección** (A05 en el OWASP Top 10:2025) ocurre cuando un dato que escribe el usuario termina **interpretado como código**. El ejemplo clásico es concatenar texto para armar una consulta:

```js
// ✗ NUNCA
const sql = "SELECT * FROM users WHERE email = '" + email + "' AND password_hash = '" + hash + "'";
```

Si alguien escribe como correo `' OR '1'='1' --`, la consulta se convierte en:

```sql
SELECT * FROM users WHERE email = '' OR '1'='1' --' AND password_hash = '…'
```

`'1'='1'` siempre es verdadero y `--` comenta el resto: el atacante entra sin contraseña. Con la misma técnica se pueden leer tablas enteras, modificar datos o, en algunas configuraciones, ejecutar comandos en el servidor.

## La solución: separar código y datos

Una **consulta parametrizada** envía la estructura SQL y los valores **por separado**. La base de datos compila primero la consulta y después recibe los valores como datos puros, que nunca se interpretan como SQL:

```js
// ✓ PostgreSQL (node-postgres): $1, $2… son marcadores de posición
await client.query(
  'SELECT id, name FROM users WHERE email = $1 AND active = $2',
  [email, true],
);
```

No importa lo que contenga `email`: será siempre un texto comparado con la columna. Los ORM y constructores de consultas (Prisma, Drizzle, Knex…) parametrizan por ti, **excepto** en sus funciones de SQL crudo cuando les pasas texto concatenado.

## Consultas dinámicas sin concatenar valores

En un buscador con filtros opcionales sí concatenas, pero **solo fragmentos fijos escritos por ti**, nunca valores. Cada filtro activo añade una condición con su marcador y empuja su valor a la lista:

```js
const where = [];
const values = [];
if (filters.category) {
  values.push(filters.category);
  where.push(`category = $${values.length}`);
}
```

Los nombres de columnas o la dirección del orden no se pueden parametrizar: si vienen del usuario, compáralos con una **lista permitida** (`['price', 'name']`).

:::callout[Escapar no es suficiente]{type="warning"}
«Limpiar» comillas a mano falla con codificaciones, comillas dobles, barras invertidas y casos que no imaginaste. La defensa principal es la parametrización; la validación de entradas y el principio de mínimo privilegio en el usuario de la base son capas extra.
:::

En la práctica construirás el buscador de productos de una tienda. Los tests intentarán inyectar SQL en cada filtro.
