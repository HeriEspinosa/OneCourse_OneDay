---
title: Leer datos CSV
slug: leer-datos-csv
objective: Convertir filas CSV en totales por categoría con el módulo csv, descartando las filas inválidas sin detener el programa.
minutes: 50
---

## Situación real

Una tostadora de café vende a cafeterías y exporta las ventas del mes desde su sistema de facturación en CSV. La gerente quiere los ingresos por producto para decidir qué orígenes comprar el próximo trimestre. El analista anterior usaba `split(',')` y el informe salió con productos partidos en dos («Huila» y « 1kg») y una fila con la cantidad escrita como «dos» que detuvo el script a mitad. Te toca hacerlo bien.

## El concepto

**CSV** (valores separados por comas) es texto plano: cada línea es una fila y cada coma separa columnas. Lo exportan Excel, Google Sheets, los CRM y los bancos.

```text
producto,cantidad,precio
Café molido,2,149.50
"Taza, cerámica",1,89
```

**No uses `split(',')`.** En la tercera línea, el nombre lleva una coma **dentro** de las comillas y `split` lo partiría en dos. El módulo **`csv`** de la biblioteca estándar conoce esas reglas.

**Leer un archivo:**

```python
import csv

with open("ventas.csv", encoding="utf-8-sig", newline="") as archivo:
    for fila in csv.DictReader(archivo):
        print(fila["producto"], fila["cantidad"])
```

- `with` cierra el archivo aunque ocurra un error.
- `encoding="utf-8-sig"` lee bien los acentos y quita la marca invisible (BOM) que añade Excel.
- `newline=""` lo pide la documentación de `csv` para manejar saltos de línea dentro de comillas.
- `csv.DictReader` usa la primera línea como encabezado y devuelve cada fila como diccionario; `csv.reader` devuelve listas.
- `csv.reader` acepta **cualquier secuencia de líneas**, no solo archivos. Así puedes probar tu función sin crear archivos.

**Todo llega como texto.** `'2'` y `'149.50'` son cadenas: conviértelas tú y protege la conversión, porque los datos reales traen celdas vacías, palabras y filas incompletas.

```python
totales = {}
for fila in csv.reader(lineas):
    if len(fila) != 3:
        continue                      # fila incompleta
    producto, cantidad, precio = fila
    try:
        ingreso = int(cantidad) * float(precio)
    except ValueError:
        continue                      # número inválido
    nombre = producto.strip()
    totales[nombre] = totales.get(nombre, 0) + ingreso
```

**Escribir el resultado:** `csv.writer` añade comillas cuando un valor contiene comas, así que el archivo vuelve a abrirse bien en Excel. Para archivos de cientos de megas, procesa fila a fila en lugar de cargar todo en memoria; para análisis más complejos, el siguiente paso es pandas.

**El CSV de cada país.** En España y gran parte de Latinoamérica, Excel exporta con **punto y coma** como separador y **coma decimal**, porque la coma ya se usa en los números. Léelo con `csv.reader(lineas, delimiter=";")` y convierte los importes con `float(texto.replace(".", "").replace(",", "."))`, después de comprobar que ese es el formato. Si no sabes qué separador trae un archivo, `csv.Sniffer().sniff(muestra)` lo intenta detectar, pero en un proceso automático es mejor acordar el formato con quien exporta. Para escribir filas a partir de diccionarios, `csv.DictWriter` recibe la lista de columnas y garantiza el orden del encabezado. Y cuando un archivo no es UTF-8, como las exportaciones antiguas en `latin-1`, abrirlo con la codificación equivocada no siempre falla: a veces produce letras corruptas que nadie detecta hasta el informe final.

## Ejemplo trabajado

**Paso 1. Las líneas.** `'Huila,2,149.50'`, `'"Huila, 1kg",1,320'`, `' Antigua ,3,110.25'`, `'Cusco,dos,99'`, `'Huila,2'` y `''`.

**Paso 2. Separar bien.** `csv.reader` respeta las comillas: `"Huila, 1kg"` queda como un solo producto, distinto de `Huila`.

**Paso 3. Descartar.** `'Cusco,dos,99'` falla al convertir la cantidad; `'Huila,2'` tiene 2 columnas; la línea vacía no tiene ninguna. Las tres se descartan y el programa sigue.

**Paso 4. Limpiar y acumular.** `' Antigua '` pasa a `'Antigua'`. Resultado: Huila 299, «Huila, 1kg» 320 y Antigua 330,75.

**Paso 5. Informar.** 3 de 6 filas descartadas es un dato tan importante como los totales: se lo indicas a la gerente para que revise la exportación.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Partir con `split(',')` | Productos partidos en dos | Usar el módulo `csv` |
| Olvidar `strip()` | `'Café '` y `'Café'` como productos distintos | Limpiar los nombres antes de agrupar |
| Sumar cadenas | `'2' + '3'` da `'23'` | Convertir con `int` y `float` |
| Una fila mala detiene todo | El informe se queda a medias | `try/except` por fila |
| Codificación incorrecta | Acentos rotos o una columna con `\ufeff` | `encoding="utf-8-sig"` |
| Descartar sin contar | Totales con datos perdidos en silencio | Contar las filas descartadas y el motivo |

## Criterio profesional

- **Biblioteca estándar antes que inventos.** El formato CSV tiene casos raros que `csv` ya resuelve.
- **Una fila mala no debe tumbar el proceso.** Se descarta, se cuenta y se informa.
- **Valida el esquema.** Número de columnas, tipos y valores permitidos se comprueban en la entrada.
- **Haz testeable la función.** Recibir líneas en lugar de una ruta permite probar sin archivos.

## Checklist

- [ ] Leo CSV con el módulo `csv`, nunca con `split`.
- [ ] Abro los archivos con `with`, la codificación correcta y `newline=""`.
- [ ] Convierto los textos a números dentro de `try/except`.
- [ ] Limpio los nombres antes de agrupar.
- [ ] Descarto las filas inválidas sin detener el programa.
- [ ] Informo de cuántas filas descarté.

:::callout[Idea clave]{type="key"}
Lee CSV con el módulo `csv`, que entiende comillas y comas internas, convierte cada campo dentro de `try/except` y descarta, contando, las filas inválidas. Un informe que ignora en silencio el 30 % de los datos es peor que un error visible.
:::
