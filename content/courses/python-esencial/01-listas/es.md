---
title: Listas y comprensiones
slug: listas-y-comprensiones
objective: Limpiar una lista de textos con una comprensión, métodos de cadena y un conjunto para eliminar duplicados.
minutes: 45
---

## La lista, la estructura de todos los días

Una **lista** guarda valores en orden y se puede modificar. Se escribe entre corchetes y cada elemento tiene una posición que empieza en `0`:

```python
correos = [" Ana@Mail.com", "luis@empresa.io", "ana@mail.com"]
correos[0]      # " Ana@Mail.com"
correos[-1]     # "ana@mail.com"  (los índices negativos cuentan desde el final)
len(correos)    # 3
correos[0:2]    # los dos primeros (el final no se incluye)
```

## Recorrer y transformar

El bucle `for` recorre los elementos directamente, sin índices:

```python
limpios = []
for correo in correos:
    limpios.append(correo.strip().lower())
```

`strip()` quita espacios al principio y al final y `lower()` pasa a minúsculas. Los textos en Python son **inmutables**: estos métodos devuelven un texto nuevo, no modifican el original.

## Comprensiones: el mismo bucle en una línea

Una **comprensión de lista** crea una lista nueva a partir de otra, con transformación y filtro opcionales:

```python
limpios = [c.strip().lower() for c in correos if "@" in c]
```

Se lee como una frase: «el correo limpio, **por cada** correo, **si** contiene una arroba». Es la forma idiomática de transformar datos en Python y suele ser más rápida que un bucle con `append`.

## Conjuntos para no repetir

Un **conjunto** (`set`) guarda valores sin duplicados y responde `x in conjunto` casi al instante, aunque tenga millones de elementos. Para quitar duplicados **conservando el orden** de aparición se combina con una lista:

```python
vistos = set()
unicos = []
for c in limpios:
    if c not in vistos:
        vistos.add(c)
        unicos.append(c)
```

Otra forma corta es `list(dict.fromkeys(limpios))`: desde Python 3.7 los diccionarios conservan el orden de inserción.

:::callout[Primero normaliza, después compara]{type="key"}
`"Ana@Mail.com "` y `"ana@mail.com"` son el mismo correo para una persona, pero no para Python. Limpia antes de buscar duplicados o contarás dos veces al mismo cliente.
:::

## Ordenar y buscar

```python
precios = [120, 45, 300, 80]
sorted(precios)                 # [45, 80, 120, 300] — lista NUEVA
precios.sort(reverse=True)      # ordena la MISMA lista, de mayor a menor
'ana@mail.com' in correos       # True/False: ¿está en la lista?

nombres = ['marta', 'Ana', 'luis']
sorted(nombres, key=str.lower)  # ['Ana', 'luis', 'marta'] sin importar mayúsculas

for posicion, nombre in enumerate(nombres, start=1):
    print(posicion, nombre)     # 1 marta, 2 Ana, 3 luis
```

`sorted()` devuelve una copia y deja intacta la original; `.sort()` modifica la lista y devuelve `None` (un error frecuente es escribir `lista = lista.sort()` y quedarse sin datos). El parámetro `key` recibe una función que dice **por qué** ordenar.

En la práctica limpiarás una lista de correos con espacios, mayúsculas, repetidos y valores inválidos.
