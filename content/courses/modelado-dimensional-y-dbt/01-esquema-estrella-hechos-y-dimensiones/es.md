---
title: 'Esquema estrella: hechos, dimensiones y grano'
slug: esquema-estrella-hechos-y-dimensiones
objective: Diseñar consultas sobre un esquema estrella respetando el grano de la tabla de hechos para evitar duplicaciones por fan-out.
minutes: 45
---

## Por qué el esquema estrella sigue vigente

Las bases operacionales (OLTP) se normalizan en tercera forma normal para evitar anomalías de escritura. En analítica (OLAP), ese diseño obliga a encadenar decenas de uniones costosas y frágiles. El **modelado dimensional de Kimball** resuelve ese problema mediante un **esquema estrella**: una tabla central de **hechos** con eventos medibles, rodeada por tablas de **dimensiones** desnormalizadas que aportan contexto de negocio.

A diferencia del esquema copo de nieve, que vuelve a normalizar las dimensiones en subtablas, la estrella mantiene un único salto de `JOIN` entre hechos y cada dimensión. Esto simplifica el SQL, mejora la previsibilidad en herramientas de BI y reduce el riesgo de multiplicar filas accidentalmente.

| Característica | Tabla de hechos (`fct_`) | Tabla de dimensiones (`dim_`) |
|---|---|---|
| **Propósito** | Registrar eventos o mediciones de negocio | Describir el quién, qué, dónde y cuándo |
| **Columnas clave** | Claves foráneas sustitutas + métricas numéricas | Clave sustituta (`_sk`), clave natural y atributos |
| **Volumen típico** | Millones o miles de millones de filas estrechas | Cientos a millones de filas anchas |
| **Cambio** | Crece de forma continua por eventos | Cambia de forma periódica al actualizar atributos |

## Definir el grano y clasificar métricas

El **grano** declara en una frase exacta qué representa una fila de la tabla de hechos: por ejemplo, *una línea de artículo dentro de un pedido*, nunca una descripción vaga como *ventas*. Todas las métricas de esa tabla deben coincidir con ese grano. Guardar el costo de envío del pedido en una tabla a grano de línea provoca que `SUM(costo_envio)` cuente el mismo envío tantas veces como artículos tenga el pedido.

Además conviene distinguir tres tipos de métricas al agregar:

- **Aditivas:** pueden sumarse por cualquier dimensión (`unidades`, `importe_neto`).
- **Semiaditivas:** se suman entre tiendas o cuentas, pero no a lo largo del tiempo (`saldo_diario`, `stock`).
- **No aditivas:** razones o porcentajes (`margen_pct`, `precio_unitario`); nunca promedies porcentajes ya calculados, suma primero numerador y denominador.

## Dimensiones conformadas y claves sustitutas

Una **dimensión conformada** (`dim_productos`, `dim_tiendas`, `dim_fecha`) se comparte entre múltiples procesos de negocio —como ventas, devoluciones e inventario— para que los reportes de distintas áreas concilien sin discrepancias. Sus **claves sustitutas** (`producto_sk`, `tienda_sk`), generadas como enteros secuenciales o hashes deterministas en ELT, aíslan el warehouse de reciclajes de IDs en el ERP y habilitan el control histórico.

## El fan-out trap y el cruce seguro entre hechos

El **fan-out trap** ocurre cuando una unión multiplica filas de la tabla de hechos porque el lado derecho no es único para la clave de unión. El caso más frecuente aparece al unir directamente dos tablas de hechos con distinto grano o cardinalidad muchos a muchos (por ejemplo, `hechos_ventas` con `hechos_devoluciones` por producto y tienda).

- **✗ Antipatrón:** unir `hechos_ventas` y `hechos_devoluciones` antes de agrupar infla tanto los ingresos como las devoluciones en silencio.
- **✓ Patrón seguro (drill-across):** preagrega cada tabla de hechos en su propia CTE al grano común de las dimensiones conformadas y realiza la unión al final.

```sql
WITH ventas AS (
  SELECT t.region, p.categoria, SUM(v.importe_neto) AS ingresos_brutos
  FROM hechos_ventas v
  JOIN dim_tiendas t   ON t.tienda_sk   = v.tienda_sk
  JOIN dim_productos p ON p.producto_sk = v.producto_sk
  GROUP BY t.region, p.categoria
),
devoluciones AS (
  SELECT t.region, p.categoria, SUM(d.importe) AS importe_devuelto
  FROM hechos_devoluciones d
  JOIN dim_tiendas t   ON t.tienda_sk   = d.tienda_sk
  JOIN dim_productos p ON p.producto_sk = d.producto_sk
  GROUP BY t.region, p.categoria
)
SELECT v.region, v.categoria, v.ingresos_brutos,
       COALESCE(d.importe_devuelto, 0) AS importe_devuelto
FROM ventas v
LEFT JOIN devoluciones d
  ON d.region = v.region AND d.categoria = v.categoria;
```

:::callout[Regla de oro del grano]{type="key"}
Después de unir una tabla de hechos con sus dimensiones, el conteo total de filas de la tabla de hechos debe permanecer idéntico. Si aumenta, tienes un fan-out trap en alguna clave de unión.
:::
