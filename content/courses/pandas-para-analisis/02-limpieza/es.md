---
title: Limpieza de datos
slug: limpieza-de-datos
objective: Limpiar un conjunto de datos tratando valores ausentes, tipos incorrectos, textos inconsistentes y duplicados en un orden reproducible.
minutes: 50
---

## Situación real

Iván, analista de una tienda online de material deportivo, presenta el cierre mensual: 1,84 millones de euros de ventas. Finanzas, con el mismo periodo, obtiene 1,61 millones. Tras una tarde de revisión aparecen las causas: el sistema exportó dos veces el día 14, de modo que hay pedidos repetidos; algunos importes llegaron como texto con comas de miles («1,200.75») y la suma los trató de forma inconsistente; y la región aparece escrita de seis maneras distintas (« norte », «NORTE», «Norte»…), así que el informe por región reparte las ventas en grupos que no existen. Nadie se equivocó en la suma: se equivocaron al no limpiar antes de sumar.

## El concepto

Los datos reales llegan sucios, y la limpieza suele ocupar la mayor parte del tiempo de un análisis. Las herramientas básicas de pandas son:

| Problema | pandas |
|---|---|
| Detectar ausentes | `df.isna().sum()` cuenta los nulos por columna |
| Eliminar o rellenar ausentes | `dropna(subset=["importe"])` · `fillna({"region": "Unknown"})` |
| Texto a número | `pd.to_numeric(col, errors="coerce")`: lo que no se puede convertir queda como `NaN` |
| Texto a fecha | `pd.to_datetime(col, format="%Y-%m-%d", errors="coerce")` |
| Normalizar texto | `col.str.strip().str.title()` |
| Duplicados | `df.drop_duplicates(subset=["order_id"], keep="first")` |
| Valores fuera de rango | `df[df["importe"].between(0, 50_000)]` |

**La limpieza es una receta.** Cada paso depende del anterior y debe poder repetirse con los datos de mañana. Por eso se escribe como una cadena de métodos que parte del archivo original y nunca lo modifica:

```python
limpio = (
    crudo
    .assign(importe=lambda d: pd.to_numeric(
        d["importe"].astype("str").str.strip().str.replace(",", ""), errors="coerce"))
    .dropna(subset=["importe"])
    .drop_duplicates(subset=["order_id"], keep="first")
    .assign(region=lambda d: d["region"].str.strip().str.title()
            .replace("", pd.NA).fillna("Unknown"))
)
```

**El orden importa.** Si quitas duplicados **antes** de descartar los importes inválidos, puedes quedarte con la copia mala de un pedido y tirar la buena. Por eso primero se descartan las filas inutilizables y después se deduplica.

**Ausente no siempre significa cero.** Un importe vacío puede ser una venta gratuita, un error de exportación o un dato aún no disponible. Rellenarlo con cero cambia los totales y las medias; descartarlo cambia el número de pedidos. La decisión es de negocio, no técnica, y debe quedar escrita.

**En pandas 3**, las columnas de texto son de tipo `str` y sus ausentes son siempre `NaN`. Además, `inplace=True` está en retirada: reasigna el resultado en lugar de modificar en el sitio.

## Ejemplo trabajado

Iván reescribe su limpieza como receta y **cuenta lo que hace cada paso**:

```python
crudo = pd.read_csv("ventas_marzo.csv", dtype={"importe": "str"})
print(len(crudo))                               # 52 310 filas

paso1 = crudo.assign(importe=lambda d: pd.to_numeric(
    d["importe"].str.strip().str.replace(",", ""), errors="coerce"))
print(paso1["importe"].isna().sum())            # 214 importes inválidos

paso2 = paso1.dropna(subset=["importe"])
paso3 = paso2.drop_duplicates(subset=["order_id"], keep="first")
print(len(paso2) - len(paso3))                  # 3 870 duplicados del día 14

limpio = paso3.assign(region=lambda d: d["region"].str.strip().str.title()
                      .replace("", pd.NA).fillna("Unknown"))
print(limpio["region"].value_counts())          # 4 regiones + Unknown (37 filas)
print(round(limpio["importe"].sum(), 2))        # 1 612 480.35
```

El total ahora coincide con el de finanzas. Iván entrega el informe con una nota: «Se descartaron 214 filas con importe ilegible y 3870 pedidos duplicados por una doble exportación; 37 ventas no tienen región». Leer el importe como texto con `dtype={"importe": "str"}` evita que pandas adivine tipos distintos según el archivo.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Limpiar a mano en Excel y guardar encima | El proceso no se puede repetir ni revisar | Una receta en código que parte del original |
| Deduplicar antes de descartar inválidos | Se conserva la copia mala de un pedido | Primero `dropna`, después `drop_duplicates` |
| `fillna(0)` en todos los importes | Totales y medias distorsionados | Decidir con negocio qué significa ausente |
| `drop_duplicates()` sin `subset` | Solo elimina filas idénticas en todo | Deduplicar por la clave de negocio |
| Descartar filas sin contarlas | Se pierde información sin que nadie lo sepa | Registrar cuántas filas elimina cada paso |
| `errors="ignore"` al convertir | La columna sigue siendo texto | `errors="coerce"` y revisar los `NaN` |

## Criterio profesional

Un buen analista trata la limpieza como parte del resultado, no como un trámite. **Nunca sobrescribe el original**: la limpieza es código que se vuelve a ejecutar cada mes. **Cuenta lo que descarta**: si de 10 000 filas se eliminan 3000, eso es un hallazgo que hay que contar, no un detalle. **Decide con el negocio** qué significa un valor ausente y lo deja por escrito. Y **valida con una referencia externa**: comparar el total limpio con la cifra de finanzas o del sistema de origen es la prueba más barata y más eficaz de que la receta funciona. Si una regla de limpieza se repite en varios informes, conviértela en una función con pruebas para que todos los equipos limpien igual. Por último, mantiene un breve registro de limpieza con la fecha, las filas eliminadas y el motivo, porque meses después es la única forma de explicar por qué dos informes no coinciden.

## Checklist

- [ ] Revisé ausentes, tipos y valores distintos de cada columna antes de limpiar.
- [ ] Escribí la limpieza como una receta que parte del archivo original.
- [ ] Descarté las filas inutilizables antes de deduplicar.
- [ ] Dedupliqué por la clave de negocio y no por la fila completa.
- [ ] Acordé con negocio qué significa cada valor ausente.
- [ ] Conté las filas que elimina cada paso y lo comuniqué.
- [ ] Comparé el total limpio con una referencia externa.

En la práctica escribirás esta misma receta en Python puro: así ves exactamente qué hace cada paso de pandas.

:::callout[Idea clave]{type="key"}
La limpieza es una receta reproducible: descarta lo inutilizable, deduplica por la clave de negocio, cuenta lo que eliminas y valida el total con una referencia externa.
:::
