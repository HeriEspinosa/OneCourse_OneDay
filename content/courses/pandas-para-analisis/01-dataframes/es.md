---
title: DataFrames, selección y filtros
slug: dataframes-seleccion-y-filtros
objective: Seleccionar y filtrar filas y columnas de un DataFrame con loc, iloc y máscaras booleanas, respetando Copy-on-Write de pandas 3.
minutes: 40
---

## Una hoja de cálculo programable

**pandas** es la librería estándar de Python para datos en tabla. Sus dos piezas:

- **Series:** una columna con un índice.
- **DataFrame:** una tabla de columnas con nombre, cada una de un tipo (`int64`, `float64`, `str`, `datetime64`…).

```python
import pandas as pd

ventas = pd.read_csv("ventas.csv", parse_dates=["fecha"])
ventas.head()       # primeras filas
ventas.info()       # columnas, tipos y valores no nulos
ventas.describe()   # estadísticas de las columnas numéricas
```

## Seleccionar

| Quieres… | Código |
|---|---|
| Una columna (Series) | `ventas["importe"]` |
| Varias columnas | `ventas[["region", "importe"]]` |
| Filas y columnas **por etiqueta** | `ventas.loc[0:9, ["region", "importe"]]` (incluye el 9) |
| Filas y columnas **por posición** | `ventas.iloc[0:10, 0:3]` (excluye el 10, como Python) |

## Filtrar con máscaras booleanas

```python
grandes_norte = ventas[(ventas["region"] == "Norte") & (ventas["importe"] > 1000)]
```

- Se combinan con `&` (y), `|` (o) y `~` (no), **nunca** con `and` u `or`, y cada condición va **entre paréntesis**.
- `ventas["region"].isin(["Norte", "Sur"])` filtra por una lista de valores.
- `ventas.query("importe > 1000 and region == 'Norte'")` es una alternativa legible.

Una máscara es solo una Series de valores `True` y `False`, una por fila. Puedes guardarla en una variable con un nombre claro (`es_grande = ventas["importe"] > 1000`), contarla con `es_grande.sum()` o reutilizarla en varios filtros.

## Lo que cambió en pandas 3.0 (enero de 2026)

- **Copy-on-Write es el único modo.** Cada selección se comporta como una copia, así que la asignación encadenada `ventas[ventas["importe"] < 0]["importe"] = 0` **no modifica** `ventas`. La forma correcta es una sola operación con `loc`:
  ```python
  ventas.loc[ventas["importe"] < 0, "importe"] = 0
  ```
- **Tipo de texto dedicado:** las columnas de texto se infieren como `str` en lugar de `object`. El código que buscaba columnas de texto comprobando `dtype == object` deja de funcionar.

Para migrar, el equipo de pandas recomienda pasar primero a la 2.3 y eliminar todos los avisos.

:::callout[Vectoriza, no recorras]{type="tip"}
`ventas["importe"] * 1.21` opera sobre la columna entera en código optimizado. Un bucle `for` con `iterrows()` sobre un millón de filas puede ser cientos de veces más lento.
:::
