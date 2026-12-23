---
title: Rendimiento y datos grandes
slug: rendimiento-y-datos-grandes
objective: Diagnosticar y reducir el consumo de memoria y el tiempo de un análisis con tipos adecuados, Parquet, vectorización y la herramienta correcta.
minutes: 50
---

## Situación real

Diego, analista de una plataforma de reservas de viajes, recibe un CSV de 6 GB con 40 millones de búsquedas. Su portátil tiene 16 GB de memoria. Al cargarlo con `read_csv`, el proceso ocupa más de 14 GB y el sistema se bloquea. Cuando por fin consigue cargar una muestra, su script tarda 35 minutos porque clasifica cada búsqueda con `apply` y una función fila a fila. Su responsable propone comprar un servidor más grande. Diego sospecha que el problema no es la máquina, sino cómo está usando pandas.

## El concepto

**Mide antes de optimizar.** `df.info(memory_usage="deep")` y `df.memory_usage(deep=True)` muestran cuánta memoria ocupa cada columna. Un DataFrame en memoria suele ocupar bastante más que el archivo CSV, sobre todo por las columnas de texto.

**Lee solo lo que necesitas:**

```python
busquedas = pd.read_csv(
    "busquedas.csv",
    usecols=["fecha", "origen", "destino", "dispositivo", "precio"],
    dtype={"origen": "category", "destino": "category", "dispositivo": "category",
           "precio": "float32"},
    parse_dates=["fecha"],
)
```

**Elige los tipos adecuados:**

| Tipo | Cuándo usarlo | Efecto |
|---|---|---|
| `category` | Texto con pocos valores distintos (país, dispositivo) | Guarda cada valor una vez y códigos enteros |
| `int32`, `float32` | Números que caben en menos precisión | La mitad de memoria que los de 64 bits |
| `str` respaldado por PyArrow | Texto libre (pandas 3 lo usa si PyArrow está instalado) | Menos memoria y operaciones de texto más rápidas |
| `bool` | Indicadores sí/no | Un byte por valor |

**Formatos de archivo.** **Parquet** es un formato por columnas, comprimido y con tipos: se lee mucho más rápido que un CSV, ocupa menos y permite cargar solo algunas columnas (`pd.read_parquet("x.parquet", columns=[...])`). Para datos que se analizan muchas veces, convertir el CSV a Parquet una vez compensa enseguida.

**Novedad de pandas 3.1:** `read_csv` lee en paralelo los archivos locales sin comprimir de 5 MB o más, con un número de hilos que controla la opción `mode.max_threads`.

**Vectoriza:** las operaciones sobre columnas enteras se ejecutan en código compilado.

| Lento | Rápido |
|---|---|
| `df.apply(lambda f: ..., axis=1)` | Aritmética de columnas: `df["a"] * df["b"]` |
| `if` dentro de `apply` | `np.where(cond, a, b)` o `np.select(condiciones, valores)` |
| Bucles con `iterrows()` | `groupby`, `merge`, `map` con un diccionario |

**Por partes y otras herramientas.** Con `read_csv(..., chunksize=1_000_000)` se procesa un archivo enorme en bloques y se acumulan los resultados. Cuando los datos no caben en memoria o el análisis se repite a diario sobre decenas de gigabytes, motores como **DuckDB** (SQL sobre archivos Parquet) o **Polars** (DataFrames con ejecución diferida y multihilo) suelen ser mejor opción que forzar pandas.

## Ejemplo trabajado

Diego mide primero con una muestra de un millón de filas:

```python
muestra = pd.read_csv("busquedas.csv", nrows=1_000_000)
muestra.memory_usage(deep=True).sum() / 1e6     # 412 MB → unos 16 GB para 40 millones
```

Luego aplica tres cambios:

1. **`usecols` y `dtype`:** de 14 columnas carga 5, con tres categóricas y el precio en `float32`. La muestra baja a 38 MB, así que los 40 millones caben en unos 1,5 GB.
2. **Parquet:** convierte el CSV una sola vez. El archivo pasa de 6 GB a 900 MB y la carga, de 3 minutos a 8 segundos.
3. **Vectorizar la clasificación:**

```python
# Antes: 35 minutos
busquedas["tramo"] = busquedas.apply(lambda f: "alto" if f["precio"] > 300 else "bajo", axis=1)
# Después: menos de 1 segundo
busquedas["tramo"] = np.where(busquedas["precio"] > 300, "alto", "bajo")
```

El análisis completo pasa de no poder ejecutarse a terminar en menos de un minuto en el mismo portátil, sin comprar ningún servidor.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Optimizar sin medir | Se trabaja en lo que no es el cuello de botella | `memory_usage(deep=True)` y medir tiempos |
| Cargar todas las columnas «por si acaso» | Memoria agotada | `usecols` con las columnas necesarias |
| `apply(axis=1)` para cálculos simples | Scripts cientos de veces más lentos | Operaciones vectorizadas y `np.where` |
| `category` en columnas con millones de valores distintos | Más memoria, no menos | `category` solo con pocos valores distintos |
| Repetir la lectura del CSV cada día | Minutos perdidos en cada ejecución | Convertir a Parquet una vez |
| Comprar máquinas antes de revisar el código | Coste innecesario | Tipos, formato y vectorización primero |

## Criterio profesional

El rendimiento se diagnostica, no se adivina. Un profesional **mide** la memoria y el tiempo, identifica el paso más lento y lo ataca primero, porque optimizar el resto rara vez se nota. Prefiere los cambios simples y de gran efecto (columnas, tipos, Parquet, vectorización) antes que soluciones complejas. Comprueba que la optimización **no cambia el resultado**: `float32` tiene menos precisión y puede alterar sumas grandes, así que se reserva para columnas donde esa precisión basta. Y sabe cuándo pandas deja de ser la herramienta adecuada: si los datos superan la memoria de forma habitual, DuckDB o Polars resuelven el problema mejor que cualquier truco. Durante la exploración, trabajar con una muestra representativa suele bastar: acelera cada iteración y la ejecución completa se reserva para el resultado final. Cambie lo que cambie, deja un comentario que explica el motivo, para que nadie deshaga una optimización por accidente.

## Checklist

- [ ] Medí la memoria por columna y el tiempo de cada paso.
- [ ] Cargué solo las columnas necesarias con `usecols`.
- [ ] Asigné tipos adecuados: `category`, enteros y decimales más pequeños.
- [ ] Convertí los datos que se reutilizan a Parquet.
- [ ] Sustituí `apply` y los bucles por operaciones vectorizadas.
- [ ] Comprobé que los resultados no cambian tras optimizar.
- [ ] Valoré DuckDB o Polars si los datos no caben en memoria.

:::callout[Idea clave]{type="key"}
Mide primero: carga solo las columnas necesarias, usa tipos adecuados y Parquet, vectoriza, y cambia de herramienta cuando los datos no caben en memoria.
:::
