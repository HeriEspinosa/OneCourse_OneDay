---
title: Diccionarios para agrupar datos
slug: diccionarios
objective: Agrupar y totalizar registros por clave con un diccionario, filtrando los que no cumplen una condición.
minutes: 50
---

## Un diccionario asocia claves con valores

Un **diccionario** (`dict`) guarda pares *clave → valor*. Buscar por clave es inmediato, sin recorrer nada:

```python
precios = {"cafe": 2.5, "te": 1.8}
precios["cafe"]          # 2.5
precios["jugo"] = 3.0    # añade una clave
"te" in precios          # True
precios.get("agua", 0)   # 0: valor por defecto si la clave no existe
```

Pedir una clave que no existe con corchetes (`precios["agua"]`) lanza `KeyError`. Con `.get(clave, defecto)` obtienes un valor seguro.

## Registros: listas de diccionarios

Los datos que llegan de una API, un CSV o una base de datos suelen verse así:

```python
pedidos = [
    {"customer": "Ana", "total": 100, "status": "paid"},
    {"customer": "Luis", "total": 50.5, "status": "paid"},
    {"customer": "Ana", "total": 20.25, "status": "cancelled"},
]
```

Cada diccionario es una fila y cada clave una columna. Se accede con `pedido["total"]`.

## El patrón de acumular por clave

Para obtener el total por cliente se recorre la lista una vez y se va sumando en un diccionario:

```python
totales = {}
for p in pedidos:
    if p["status"] != "paid":
        continue
    cliente = p["customer"]
    totales[cliente] = totales.get(cliente, 0) + p["total"]
```

`totales.get(cliente, 0)` devuelve lo acumulado o `0` la primera vez. Es el equivalente en Python de `GROUP BY` con `SUM` en SQL. La biblioteca estándar ofrece atajos para lo mismo: `collections.defaultdict(float)` y `collections.Counter` para contar.

## ¿Lista o diccionario?

Usa una **lista** cuando importa el orden y vas a recorrer todos los elementos. Usa un **diccionario** cuando necesitas encontrar algo por su identificador: un cliente por su correo, un producto por su código. Las claves deben ser inmutables (textos, números o tuplas) y únicas: asignar dos veces la misma clave reemplaza el valor anterior, no lo suma.

## Recorrer un diccionario

```python
for cliente, total in totales.items():
    print(cliente, total)
```

`.keys()`, `.values()` e `.items()` devuelven vistas para recorrer claves, valores o pares.

:::callout[Cuidado con los decimales]{type="warning"}
Los números `float` son binarios: `0.1 + 0.2` da `0.30000000000000004`. Para mostrar importes redondea con `round(valor, 2)`. Para contabilidad real, donde cada centavo cuenta, usa `decimal.Decimal` o trabaja en centavos enteros.
:::

En la práctica totalizarás pedidos pagados por cliente; los cancelados y pendientes no deben sumar.
