---
title: Limpieza de datos
slug: limpieza-de-datos
objective: Limpiar un conjunto de datos tratando valores ausentes, tipos incorrectos, textos inconsistentes y duplicados en un orden reproducible.
minutes: 50
---

## El 80 % del trabajo

Los datos reales llegan sucios: importes escritos como texto («1,200.75»), regiones con espacios y mayúsculas distintas (« norte », «SUR»), celdas vacías y pedidos repetidos porque una exportación se ejecutó dos veces. Analizar sin limpiar produce totales equivocados con total confianza.

## Las herramientas de pandas

| Problema | pandas |
|---|---|
| Detectar ausentes | `df.isna().sum()` cuenta los nulos por columna |
| Eliminar o rellenar ausentes | `dropna(subset=["importe"])` · `fillna({"region": "Unknown"})` |
| Texto a número | `pd.to_numeric(df["importe"].str.replace(",", ""), errors="coerce")`: lo que no se puede convertir queda como `NaN` |
| Texto a fecha | `pd.to_datetime(df["fecha"], format="%Y-%m-%d", errors="coerce")` |
| Normalizar texto | `df["region"].str.strip().str.title()` |
| Duplicados | `df.drop_duplicates(subset=["order_id"], keep="first")` |

## El orden importa

Un flujo de limpieza es una **receta**: cada paso depende del anterior y debe poder repetirse con los datos de mañana.

```python
limpio = (
    crudo
    .assign(importe=lambda d: pd.to_numeric(d["importe"].str.replace(",", ""), errors="coerce"))
    .dropna(subset=["importe"])
    .drop_duplicates(subset=["order_id"], keep="first")
    .assign(region=lambda d: d["region"].str.strip().str.title().replace("", pd.NA).fillna("Unknown"))
)
```

Si quitas duplicados **antes** de descartar los importes inválidos, puedes quedarte con la copia mala de un pedido y tirar la buena. Por eso primero se descartan las filas inutilizables y después se deduplica.

## Buenas prácticas

- **Nunca sobrescribas el archivo original:** la limpieza es código que se vuelve a ejecutar.
- **Cuenta lo que descartas:** si de 10 000 filas se eliminan 3 000, eso es un hallazgo que hay que contar, no un detalle.
- **Decide con el negocio** qué significa un valor ausente: ¿cero, desconocido o error?

En la práctica escribirás esa misma receta en Python puro: así ves exactamente qué hace cada paso de pandas.

:::callout[Los métodos encadenados se leen como una receta]{type="tip"}
`assign`, `dropna`, `drop_duplicates` y `pipe` permiten escribir la limpieza como una cadena de pasos, sin variables intermedias ni modificaciones en el sitio, y encajan con Copy-on-Write.
:::
