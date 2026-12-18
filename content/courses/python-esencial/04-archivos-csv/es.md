---
title: Leer datos CSV
slug: leer-datos-csv
objective: Convertir filas CSV en totales por categoría con el módulo csv, descartando las filas inválidas sin detener el programa.
minutes: 45
---

## El formato que exporta todo el mundo

Excel, Google Sheets, tu CRM o tu banco exportan **CSV** (valores separados por comas): texto plano donde cada línea es una fila y cada coma separa columnas.

```text
producto,cantidad,precio
Café molido,2,149.50
"Taza, cerámica",1,89
```

La tentación es usar `linea.split(',')`. Falla en la tercera línea: el nombre `"Taza, cerámica"` tiene una coma **dentro** de las comillas y `split` lo partiría en dos. El módulo **`csv`** de la biblioteca estándar entiende esas reglas.

## Leer un archivo

```python
import csv

with open('ventas.csv', encoding='utf-8-sig', newline='') as archivo:
    for fila in csv.DictReader(archivo):
        print(fila['producto'], fila['cantidad'])
```

- `with` cierra el archivo aunque ocurra un error.
- `encoding='utf-8-sig'` lee bien los acentos y quita la marca invisible (BOM) que añade Excel al exportar.
- `newline=''` lo pide la documentación de `csv` para manejar bien los saltos de línea dentro de comillas.
- `csv.DictReader` usa la primera línea como encabezado y te da cada fila como diccionario. `csv.reader`, en cambio, te da listas.

`csv.reader` acepta **cualquier secuencia de líneas**, no solo archivos: `csv.reader(['Café,2,149.5'])` también funciona. Así puedes probar tu función sin crear archivos.

## Todo llega como texto

El CSV no tiene tipos: `'2'` y `'149.50'` son cadenas. Conviértelos tú, y protege la conversión, porque los datos reales traen sorpresas (`'dos'`, celdas vacías, filas incompletas):

```python
totales = {}
for fila in csv.reader(lineas):
    if len(fila) != 3:
        continue                      # fila incompleta: se descarta
    producto, cantidad, precio = fila
    try:
        ingreso = int(cantidad) * float(precio)
    except ValueError:
        continue                      # número inválido: se descarta
    nombre = producto.strip()
    totales[nombre] = totales.get(nombre, 0) + ingreso
```

:::callout[Descarta, pero cuenta]{type="tip"}
En un informe real, guarda cuántas filas descartaste y por qué. Un total que ignoró en silencio el 30 % de los datos es peor que un error visible.
:::

## Escribir el resultado

```python
with open('resumen.csv', 'w', encoding='utf-8', newline='') as salida:
    escritor = csv.writer(salida)
    escritor.writerow(['producto', 'ingresos'])
    for nombre, total in totales.items():
        escritor.writerow([nombre, round(total, 2)])
```

`csv.writer` añade las comillas cuando un valor contiene comas, así que el archivo vuelve a abrirse bien en Excel.

:::callout[Errores típicos]{type="warning"}
- Partir con `split(',')`: rompe los campos entre comillas.
- Olvidar `strip()`: `'Café '` y `'Café'` acaban como productos distintos.
- Sumar cadenas: `'2' + '3'` da `'23'`, no `5`.
:::

En la práctica calcularás los ingresos por producto de una exportación real, con filas sucias incluidas.
