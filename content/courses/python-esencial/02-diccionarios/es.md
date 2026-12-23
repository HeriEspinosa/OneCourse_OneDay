---
title: Diccionarios para agrupar datos
slug: diccionarios
objective: Agrupar y totalizar registros por clave con un diccionario, filtrando los que no cumplen una condición.
minutes: 50
---

## Situación real

Una tienda en línea exporta cada día sus pedidos desde la API de la pasarela de pago: miles de registros con cliente, importe y estado. El equipo comercial quiere saber cuánto ha pagado cada cliente en el mes para preparar descuentos de fidelidad, pero el informe actual suma también los pedidos cancelados y pendientes, y los totales no cuadran con la contabilidad. Te piden calcularlo bien en Python.

## El concepto

**Un diccionario asocia claves con valores.** Buscar por clave es inmediato, sin recorrer nada:

```python
precios = {"cafe": 2.5, "te": 1.8}
precios["cafe"]          # 2.5
precios["jugo"] = 3.0    # añade una clave
"te" in precios          # True
precios.get("agua", 0)   # 0: valor por defecto si la clave no existe
```

Pedir con corchetes una clave que no existe lanza `KeyError`. Con `.get(clave, defecto)` obtienes un valor seguro. Las claves deben ser **inmutables** (textos, números, tuplas) y **únicas**: asignar dos veces la misma clave reemplaza el valor, no lo suma.

**Registros: listas de diccionarios.** Lo que llega de una API, un CSV o una base de datos suele verse así:

```python
pedidos = [
    {"customer": "Ana", "total": 100, "status": "paid"},
    {"customer": "Luis", "total": 50.5, "status": "paid"},
    {"customer": "Ana", "total": 20.25, "status": "cancelled"},
]
```

Cada diccionario es una fila y cada clave, una columna.

**El patrón de acumular por clave** recorre la lista una vez y va sumando:

```python
totales = {}
for p in pedidos:
    if p["status"] != "paid":
        continue
    cliente = p["customer"]
    totales[cliente] = totales.get(cliente, 0) + p["total"]
```

Es el equivalente de `GROUP BY` con `SUM` en SQL. La biblioteca estándar ofrece atajos: `collections.defaultdict(float)` crea el valor inicial solo, y `collections.Counter` cuenta apariciones.

**Recorrer:** `.items()` da pares clave-valor, `.keys()` las claves y `.values()` los valores. Una **comprensión de diccionario** transforma todos los valores de una vez: `{k: round(v, 2) for k, v in totales.items()}`.

**Los decimales binarios.** Los `float` no representan exactamente muchos decimales: `0.1 + 0.2` da `0.30000000000000004`. Para mostrar importes, redondea con `round(valor, 2)` **al final**, no en cada suma. Para contabilidad exacta, usa `decimal.Decimal` o trabaja en céntimos enteros.

**Patrones que verás a menudo.** Para contar apariciones, `Counter(estados)` devuelve cuántas veces aparece cada estado, y `.most_common(3)` los tres más frecuentes. Para ordenar un diccionario por sus valores, ordena sus pares: `sorted(totales.items(), key=lambda par: par[1], reverse=True)` da los clientes de mayor a menor gasto. Los **diccionarios anidados** representan datos jerárquicos, como `{"Ana": {"pedidos": 3, "total": 120.25}}`, pero cada nivel añade un posible `KeyError`: accede con `.get()` en cadena o valida la estructura al recibirla. Para combinar dos diccionarios, el operador `|` crea uno nuevo en el que los valores del segundo reemplazan a los del primero. Y si vas a buscar muchas veces por un campo, construye primero un índice: `por_correo = {c["email"]: c for c in clientes}` convierte cada búsqueda en una consulta inmediata.

## Ejemplo trabajado

**Paso 1. Los datos.** Cuatro pedidos: Ana 100 (pagado), Luis 50,5 (pagado), Ana 20,25 (pagado) y Luis 999 (cancelado).

**Paso 2. Filtrar.** Se descarta el pedido cancelado de Luis: no es ingreso.

**Paso 3. Acumular.** Ana: 0 + 100 = 100 y después 100 + 20,25 = 120,25. Luis: 0 + 50,5 = 50,5.

**Paso 4. Redondear al final.** `{"Ana": 120.25, "Luis": 50.5}`.

**Paso 5. Contrastar.** El informe antiguo daba 1 049,5 € a Luis porque sumaba el cancelado. Con el filtro, los totales cuadran con contabilidad.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `totales[cliente] += total` sin valor inicial | `KeyError` con el primer pedido de cada cliente | `totales.get(cliente, 0)` o `defaultdict` |
| Sumar todos los estados | Totales que no cuadran con contabilidad | Filtrar por el estado correcto antes de acumular |
| Redondear en cada suma | Diferencias de céntimos en totales grandes | Redondear solo al presentar |
| Usar listas como claves | `TypeError: unhashable type` | Usar tuplas o textos |
| Buscar en una lista lo que debería ser un diccionario | Bucles anidados lentos | Indexar por identificador en un diccionario |
| Nombres de clave mal escritos | `KeyError` en producción | Constantes o validación del registro |

## Criterio profesional

- **Diccionario cuando buscas por identificador.** Un cliente por su correo o un producto por su código.
- **Filtra antes de agregar.** Decide qué registros cuentan y documenta la regla.
- **El dinero merece precisión.** Para mostrar basta `round`; para facturar, usa `Decimal` o enteros en céntimos.
- **Elige nombres de clave estables y explícitos.** `"total_eur"` dice la unidad; `"t"` obliga a adivinar. En informes compartidos, los nombres de las claves acaban siendo columnas que otras personas leen y conviene acordarlos con ellas.
- **Valida la forma de los datos externos.** Una API puede cambiar un nombre de campo y romper silenciosamente el informe.

## Checklist

- [ ] Uso `.get()` o `defaultdict` para acumular sin `KeyError`.
- [ ] Filtro los registros antes de sumar.
- [ ] Redondeo solo al presentar el resultado.
- [ ] Sé cuándo usar `Decimal` en lugar de `float`.
- [ ] Recorro diccionarios con `.items()`.
- [ ] Elijo diccionario o lista según cómo voy a buscar los datos.

:::callout[Idea clave]{type="key"}
Un diccionario es la herramienta para agrupar y buscar por clave: recorre los registros una vez, filtra los que no cuentan, acumula con `.get(clave, 0)` y redondea solo al final.
:::
