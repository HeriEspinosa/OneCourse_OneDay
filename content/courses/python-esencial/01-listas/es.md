---
title: Listas y comprensiones
slug: listas-y-comprensiones
objective: Limpiar una lista de textos con una comprensión, métodos de cadena y un conjunto para eliminar duplicados.
minutes: 50
---

## Situación real

Marketing va a enviar una campaña a los clientes que se registraron en una feria. La lista sale de tres formularios distintos: hay correos con espacios al final, en mayúsculas, repetidos y alguno que en realidad es un teléfono. El último envío rebotó un 12 % y varios clientes recibieron el mismo correo dos veces. Te piden un script que deje la lista limpia antes de cargarla en la herramienta de envíos.

## El concepto

**La lista** guarda valores en orden y se puede modificar. Cada elemento tiene una posición que empieza en `0`:

```python
correos = [" Ana@Mail.com", "luis@empresa.io", "ana@mail.com"]
correos[0]      # " Ana@Mail.com"
correos[-1]     # "ana@mail.com" (los índices negativos cuentan desde el final)
len(correos)    # 3
correos[0:2]    # los dos primeros (el final no se incluye)
```

**Los textos son inmutables.** `strip()` quita espacios de los extremos y `lower()` pasa a minúsculas, pero ambos devuelven un texto **nuevo**: el original no cambia.

**Las comprensiones** crean una lista nueva a partir de otra, con una transformación y un filtro opcional:

```python
limpios = [c.strip().lower() for c in correos if "@" in c]
```

Se lee como una frase: «el correo limpio, **por cada** correo, **si** contiene una arroba». Es la forma idiomática de transformar datos en Python y suele ser más rápida que un bucle con `append`.

**Los conjuntos** (`set`) guardan valores sin duplicados y responden a `x in conjunto` casi al instante, aunque tengan millones de elementos. En una lista, en cambio, `in` recorre todos los elementos. Para quitar duplicados **conservando el orden** se combinan los dos:

```python
vistos = set()
unicos = []
for c in limpios:
    if c not in vistos:
        vistos.add(c)
        unicos.append(c)
```

Otra forma corta es `list(dict.fromkeys(limpios))`, porque los diccionarios conservan el orden de inserción.

**Ordenar:** `sorted(lista)` devuelve una copia ordenada; `lista.sort()` ordena la misma lista y devuelve `None`. El parámetro `key` dice por qué ordenar: `sorted(nombres, key=str.lower)` ignora mayúsculas.

**Más herramientas del día a día.** Las **tuplas** (`("Ana", 32)`) son como listas inmutables: úsalas para registros que no deben cambiar o como claves de diccionario. El **desempaquetado** asigna varios valores a la vez (`nombre, edad = persona`) y hace el código más legible que acceder por índice. Las funciones `any()` y `all()` responden si algún elemento o todos cumplen una condición sin escribir el bucle: `any("@" not in c for c in correos)` dice si queda algún valor inválido. Cuando los datos son enormes, una **expresión generadora** (la comprensión entre paréntesis en lugar de corchetes) produce los valores de uno en uno sin crear la lista completa en memoria, lo que permite procesar millones de líneas con un consumo mínimo. Por último, recuerda que `copia = lista` no copia nada: ambos nombres apuntan a la misma lista. Para copiarla de verdad usa `lista.copy()` o `lista[:]`.

## Ejemplo trabajado

**Paso 1. Los datos.** `[" Ana@Mail.com", "luis@empresa.io", "ana@mail.com ", "5512345678", "", "LUIS@empresa.io"]`.

**Paso 2. Normalizar.** Con `strip().lower()` quedan `"ana@mail.com"`, `"luis@empresa.io"`, `"ana@mail.com"`, `"5512345678"`, `""` y `"luis@empresa.io"`.

**Paso 3. Filtrar.** Solo los que contienen `@`: desaparecen el teléfono y el texto vacío.

**Paso 4. Quitar duplicados en orden.** El conjunto `vistos` deja pasar la primera aparición de cada correo: `["ana@mail.com", "luis@empresa.io"]`.

**Paso 5. Comprobar.** De 6 entradas quedan 2 correos únicos. Informar de cuántas se descartaron ayuda a marketing a revisar los formularios que generan basura.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Comparar antes de normalizar | El mismo cliente aparece dos veces | `strip().lower()` antes de buscar duplicados |
| `lista = lista.sort()` | La variable pasa a valer `None` | Usar `sorted(lista)` o `lista.sort()` sin asignar |
| `set(lista)` para quitar duplicados | El orden cambia en cada ejecución | Conjunto de vistos más lista, o `dict.fromkeys` |
| Buscar con `in` en una lista enorme | Scripts que tardan minutos | Convertir la lista de búsqueda en un conjunto |
| Modificar una lista mientras se recorre | Elementos que se saltan sin aviso | Construir una lista nueva con una comprensión |
| Comprensiones ilegibles | Tres niveles de `for` e `if` en una línea | Volver a un bucle normal con nombres claros |

## Criterio profesional

- **Normaliza en la entrada.** Cuanto antes limpies los datos, menos errores se propagan.
- **No mutes lo que recibes.** Una función que devuelve una lista nueva es más fácil de probar y no sorprende a quien la llama.
- **Elige la estructura por la operación.** Lista para orden y recorrido; conjunto para pertenencia y unicidad.
- **La legibilidad manda.** Una comprensión es ideal para transformar y filtrar; si necesitas comentarios para entenderla, usa un bucle.

## Checklist

- [ ] Normalizo los textos antes de compararlos.
- [ ] Uso comprensiones para transformar y filtrar.
- [ ] Elimino duplicados conservando el orden cuando importa.
- [ ] Uso un conjunto para comprobar pertenencia en datos grandes.
- [ ] Mis funciones devuelven datos nuevos y no modifican la entrada.
- [ ] Sé cuándo `sorted` devuelve una copia y cuándo `.sort()` modifica la lista.

:::callout[Idea clave]{type="key"}
Primero normaliza y después compara: `"Ana@Mail.com "` y `"ana@mail.com"` son el mismo cliente para una persona, pero no para Python. Comprensiones para transformar y filtrar, y conjuntos para quitar duplicados y buscar rápido.
:::
