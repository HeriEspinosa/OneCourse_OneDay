---
title: DataFrames, selección y filtros
slug: dataframes-seleccion-y-filtros
objective: Seleccionar y filtrar filas y columnas de un DataFrame con loc, iloc y máscaras booleanas, respetando Copy-on-Write de pandas 3.
minutes: 50
---

## Situación real

Marta, analista de una cadena de ferreterías, recibe cada lunes un CSV de 1,2 millones de ventas y lo abre en Excel, que tarda minutos en cargar y a veces se cuelga. Su responsable le pide las ventas de más de 1000 € de las regiones Norte y Sur del último trimestre, con el IVA calculado. Marta decide probar pandas. Su primer script «funciona», pero el informe dice que no hay importes negativos cuando sí los hay: había intentado corregirlos con una asignación encadenada que, en pandas 3, no modifica nada. El error no da ningún mensaje claro y el informe llega a dirección con datos equivocados.

## El concepto

**pandas** es la librería estándar de Python para datos en tabla. La versión actual es la **3.1** (octubre de 2026). Sus dos piezas son:

- **Series:** una columna con un índice.
- **DataFrame:** una tabla de columnas con nombre, cada una de un tipo (`int64`, `float64`, `str`, `datetime64`…).

```python
import pandas as pd

ventas = pd.read_csv("ventas.csv", parse_dates=["fecha"])
ventas.head()       # primeras filas
ventas.info()       # columnas, tipos y valores no nulos
ventas.describe()   # estadísticas de las columnas numéricas
ventas.shape        # (filas, columnas)
```

**Seleccionar:**

| Quieres… | Código |
|---|---|
| Una columna (Series) | `ventas["importe"]` |
| Varias columnas | `ventas[["region", "importe"]]` |
| Filas y columnas **por etiqueta** | `ventas.loc[0:9, ["region", "importe"]]` (incluye el 9) |
| Filas y columnas **por posición** | `ventas.iloc[0:10, 0:3]` (excluye el 10, como Python) |

**Filtrar con máscaras booleanas.** Una máscara es una Series de `True` y `False`, una por fila:

```python
grandes_norte = ventas[(ventas["region"] == "Norte") & (ventas["importe"] > 1000)]
```

- Se combinan con `&` (y), `|` (o) y `~` (no), **nunca** con `and` u `or`, y cada condición va **entre paréntesis**.
- `ventas["region"].isin(["Norte", "Sur"])` filtra por una lista de valores.
- `ventas.query("importe > 1000 and region == 'Norte'")` es una alternativa legible.
- `ventas["fecha"].between("2026-07-01", "2026-09-30")` filtra un rango, con los extremos incluidos.

**Lo que cambió en pandas 3 (enero de 2026) y 3.1:**

- **Copy-on-Write es el único modo.** Cada selección se comporta como una copia, así que la asignación encadenada `ventas[ventas["importe"] < 0]["importe"] = 0` **no modifica** `ventas`. La forma correcta es una sola operación con `loc`: `ventas.loc[ventas["importe"] < 0, "importe"] = 0`.
- **Tipo de texto dedicado:** las columnas de texto se infieren como `str` en lugar de `object`. El código que buscaba columnas de texto comprobando `dtype == object` deja de funcionar.
- **Expresiones con `pd.col()`:** sustituyen a muchas `lambda`. `ventas.assign(con_iva=pd.col("importe") * 1.21)` equivale a `ventas.assign(con_iva=lambda d: d["importe"] * 1.21)`.
- **`DataFrame.select` (3.1):** elige y calcula columnas en una sola llamada: `ventas.select("region", "importe", con_iva=pd.col("importe") * 1.21)`.
- **`inplace` en retirada (3.1):** métodos como `dropna`, `drop_duplicates` o `sort_values` avisan si usas `inplace=True`. Reasigna el resultado: `ventas = ventas.dropna()`.

## Ejemplo trabajado

Marta rehace su script paso a paso:

```python
ventas = pd.read_csv("ventas.csv", parse_dates=["fecha"])
ventas.info()                                  # 1 200 000 filas, importe float64

ventas.loc[ventas["importe"] < 0, "importe"] = 0   # 1. corrige en una sola operación

es_trimestre = ventas["fecha"].between("2026-07-01", "2026-09-30")
es_region = ventas["region"].isin(["Norte", "Sur"])
es_grande = ventas["importe"] > 1000
print(es_grande.sum())                         # 2. cuántas ventas grandes hay: 18 432

informe = (
    ventas[es_trimestre & es_region & es_grande]   # 3. combina las máscaras
    .select("fecha", "region", "producto", "importe",
            con_iva=pd.col("importe") * 1.21)      # 4. calcula vectorizado
    .sort_values("importe", ascending=False)
)
print(len(informe))                            # 5. comprueba el tamaño: 4 107 filas
```

Cada máscara tiene un nombre que explica la regla de negocio, puede contarse con `.sum()` y se reutiliza. El cálculo del IVA opera sobre la columna entera: en un millón de filas tarda milisegundos, mientras que un bucle con `iterrows()` tardaría minutos. Antes de entregar, Marta comprueba que `informe["importe"].min()` es mayor que 1000 y que solo aparecen las dos regiones pedidas.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Asignación encadenada `df[m]["col"] = x` | En pandas 3 no modifica el DataFrame original | `df.loc[m, "col"] = x` |
| Combinar máscaras con `and` / `or` | `ValueError: The truth value of a Series is ambiguous` | `&`, `\|` y `~` con paréntesis |
| Olvidar los paréntesis en cada condición | La precedencia de `&` produce comparaciones erróneas | `(cond1) & (cond2)` |
| Confundir `loc` e `iloc` | Se pierde o se duplica una fila en los bordes | `loc` por etiqueta (incluye el final), `iloc` por posición |
| Recorrer filas con `iterrows()` | Scripts cientos de veces más lentos | Operaciones vectorizadas sobre columnas |
| Detectar texto con `dtype == object` | Falla en pandas 3, donde el texto es `str` | `pd.api.types.is_string_dtype(col)` |

## Criterio profesional

Un analista profesional **inspecciona antes de filtrar**: `info()`, `shape` y `describe()` revelan tipos incorrectos, nulos y valores extremos antes de que contaminen un informe. Da **nombre a las máscaras**, porque cada una es una regla de negocio que alguien revisará. Comprueba el **tamaño del resultado** después de cada filtro: un informe con cero filas o con todas las filas suele indicar un error de tipo, como comparar una fecha con un texto mal escrito. Y para migrar código antiguo a pandas 3, sigue la recomendación del propio proyecto: pasar primero a la 2.3, eliminar todos los avisos y solo después actualizar. Cuando un archivo no cabe cómodamente en memoria, lee solo las columnas necesarias con `usecols` en lugar de cargarlo entero. Por último, mantiene el código de selección corto y legible, porque la próxima persona que lo mantenga necesitará entender cada regla de negocio de un vistazo.

## Checklist

- [ ] Inspeccioné los datos con `info()`, `shape` y `describe()` antes de filtrar.
- [ ] Combiné las condiciones con `&`, `|` y `~`, cada una entre paréntesis.
- [ ] Modifiqué valores con `loc` en una sola operación, sin asignaciones encadenadas.
- [ ] Di nombre a las máscaras que representan reglas de negocio.
- [ ] Usé operaciones vectorizadas en lugar de recorrer filas.
- [ ] Comprobé el número de filas y los valores extremos del resultado.

:::callout[Idea clave]{type="key"}
En pandas 3, cada selección es una copia: modifica con `loc` en una sola operación, filtra con máscaras con nombre y comprueba siempre el tamaño del resultado.
:::
