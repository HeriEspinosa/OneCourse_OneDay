---
title: Filtrar con SELECT y WHERE
slug: select-y-where
objective: Consultar una tabla y filtrar sus filas con SELECT, WHERE y ORDER BY.
minutes: 40
---

## Una tabla es una hoja de cálculo con reglas

Una base de datos guarda la información en **tablas**: filas (cada pedido, cada cliente) y columnas (id, cliente, total). A diferencia de una hoja de cálculo, cada columna tiene un **tipo** fijo y la base garantiza que los datos lo respeten. **SQL** es el lenguaje para preguntarle cosas a esas tablas.

```sql
SELECT id, cliente, total
FROM pedidos;
```

`SELECT` dice **qué columnas** quieres y `FROM` **de qué tabla**. El resultado de una consulta también es una tabla.

## WHERE: solo las filas que cumplen una condición

```sql
SELECT id, cliente, total
FROM pedidos
WHERE estado = 'pagado' AND total > 100;
```

- Los textos van entre **comillas simples**: `'pagado'`.
- Combina condiciones con `AND` (todas deben cumplirse) y `OR` (basta una).
- `>` excluye el límite; `>=` lo incluye. Ese detalle cambia el resultado, y los datos de prueba lo van a comprobar.

## ORDER BY: el orden no es casualidad

Sin `ORDER BY`, la base de datos devuelve las filas **en el orden que le convenga**, que puede cambiar de un día a otro.

```sql
ORDER BY total DESC, id
```

`DESC` ordena de mayor a menor. La segunda columna desempata: si dos pedidos tienen el mismo total, se ordenan por id. Desempatar es lo que hace que una consulta sea **determinista**.

:::callout[Piensa en conjuntos, no en bucles]{type="key"}
En SQL no recorres filas una por una: describes **qué** filas quieres y la base decide **cómo** encontrarlas. Por eso una buena consulta se lee casi como una frase.
:::

En la práctica escribirás una consulta sobre la tabla `pedidos`. Se probará con varias tablas generadas al azar, con totales justo en el límite y estados distintos, así que solo una consulta correcta funciona siempre.
