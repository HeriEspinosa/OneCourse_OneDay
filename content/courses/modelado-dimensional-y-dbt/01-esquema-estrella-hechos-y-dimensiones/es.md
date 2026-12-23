---
title: 'Esquema estrella: hechos, dimensiones y grano'
slug: esquema-estrella-hechos-y-dimensiones
objective: Diseñar consultas sobre un esquema estrella respetando el grano de la tabla de hechos para evitar duplicaciones por fan-out.
minutes: 50
---

## Situación real

Hugo es analista de datos en Almacenes Sierra, una cadena de tiendas de electrodomésticos. El comité de dirección recibió dos informes el mismo lunes: el de ventas decía que la región norte había facturado 4,2 millones en el trimestre y el de devoluciones, cruzado con ventas, decía 6,8 millones. Nadie había vendido más; la segunda consulta unía las ventas con las devoluciones por producto y tienda antes de agrupar, y cada venta se repetía tantas veces como devoluciones tuviera ese producto en esa tienda.

El error no estaba en los datos, sino en el modelo mental. Nadie había declarado qué representaba una fila de cada tabla, así que nadie sabía qué uniones eran seguras. Hugo propuso empezar por ahí: definir el grano de cada tabla de hechos y cruzarlas solo a través de dimensiones compartidas.

## El concepto

### Por qué el esquema estrella sigue vigente

Las bases operacionales (OLTP) se normalizan para evitar anomalías de escritura. En analítica, ese diseño obliga a encadenar decenas de uniones costosas y frágiles. El **modelado dimensional de Kimball** lo resuelve con un **esquema estrella**: una tabla central de **hechos** con eventos medibles rodeada de tablas de **dimensiones** desnormalizadas que aportan el contexto de negocio.

| Característica | Tabla de hechos (`fct_`) | Tabla de dimensiones (`dim_`) |
|---|---|---|
| **Propósito** | Registrar eventos o mediciones | Describir el quién, qué, dónde y cuándo |
| **Columnas clave** | Claves sustitutas foráneas y métricas | Clave sustituta (`_sk`), clave natural y atributos |
| **Volumen típico** | Millones de filas estrechas | Cientos a millones de filas anchas |
| **Cambio** | Crece con cada evento | Cambia al actualizar atributos |

A diferencia del copo de nieve, que vuelve a normalizar las dimensiones, la estrella mantiene un único salto de `JOIN` entre los hechos y cada dimensión. El SQL es más simple y el riesgo de multiplicar filas, menor.

### Definir el grano y clasificar las métricas

El **grano** declara en una frase exacta qué representa una fila de hechos: *una línea de artículo dentro de un pedido*, nunca algo vago como *ventas*. Todas las métricas deben coincidir con ese grano. Guardar el coste de envío del pedido en una tabla a grano de línea hace que `SUM(coste_envio)` cuente el mismo envío tantas veces como artículos tenga el pedido.

Al agregar, distingue tres tipos de métricas:

- **Aditivas:** se suman por cualquier dimensión (`unidades`, `importe_neto`).
- **Semiaditivas:** se suman entre tiendas o cuentas, pero no en el tiempo (`saldo_diario`, `stock`).
- **No aditivas:** razones y porcentajes (`margen_pct`); nunca promedies porcentajes ya calculados: suma numerador y denominador y divide al final.

### Dimensiones conformadas y claves sustitutas

Una **dimensión conformada** (`dim_productos`, `dim_tiendas`, `dim_fecha`) se comparte entre procesos de negocio como ventas, devoluciones e inventario, para que los informes de distintas áreas cuadren. Sus **claves sustitutas**, enteros secuenciales o *hashes* deterministas, aíslan el *warehouse* de los identificadores reciclados del ERP y permiten guardar la historia.

### La trampa del fan-out y el cruce seguro

El **fan-out** ocurre cuando una unión multiplica filas porque el lado derecho no es único para la clave de unión. El caso típico es unir dos tablas de hechos de distinto grano. El patrón seguro, llamado *drill-across*, preagrega cada tabla de hechos al grano común de las dimensiones conformadas y une al final.

## Ejemplo trabajado

Hugo declaró los granos: `hechos_ventas` tiene una fila por línea de *ticket* y `hechos_devoluciones` una fila por artículo devuelto. Comprobó el problema contando filas: tras el `JOIN` directo, las 1,2 millones de líneas de venta se convertían en 1,9 millones.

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

Con el *drill-across*, la región norte volvió a 4,2 millones brutos y 0,3 millones devueltos. Hugo añadió una comprobación al proceso: el número de filas de hechos debe ser el mismo antes y después de unir con las dimensiones. También detectó que el margen por región se calculaba promediando márgenes de tienda; lo cambió por suma de margen entre suma de ventas.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Unir dos tablas de hechos antes de agrupar | Importes inflados en silencio | Preagregar cada una y unir al grano común |
| No declarar el grano | Nadie sabe qué uniones son seguras | Una frase de grano por tabla de hechos |
| Métricas de pedido en una tabla de líneas | Sumas que se repiten por artículo | Cada métrica en la tabla de su grano |
| Promediar porcentajes | Resultados ponderados de forma incorrecta | Sumar numerador y denominador |
| Usar los identificadores del ERP como claves | Historia rota al reciclar identificadores | Claves sustitutas en las dimensiones |

## Criterio profesional

Antes de escribir una consulta, pregúntate cuál es el grano de cada tabla y si la unión lo conserva. Si no puedes contestar, la cifra resultante no es fiable, por muy razonable que parezca.

Invierte en las dimensiones conformadas: son lo que permite que finanzas, ventas y operaciones hablen de los mismos números. Y desconfía de cualquier informe que no puedas cuadrar con otro que usa las mismas dimensiones.

## Checklist

- [ ] Cada tabla de hechos tiene su grano declarado en una frase.
- [ ] Las métricas viven en la tabla de su grano.
- [ ] Distingo métricas aditivas, semiaditivas y no aditivas.
- [ ] Las dimensiones compartidas son conformadas y usan claves sustitutas.
- [ ] Nunca uno dos tablas de hechos directamente.
- [ ] Compruebo que el conteo de filas de hechos no cambia al unir dimensiones.

:::callout[Idea clave]{type="key"}
El grano manda. Después de unir una tabla de hechos con sus dimensiones, su número de filas debe ser idéntico; si aumenta, hay fan-out. Para cruzar procesos, preagrega cada tabla de hechos al grano común y une al final.
:::
