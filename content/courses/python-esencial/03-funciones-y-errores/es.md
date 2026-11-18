---
title: Funciones y manejo de errores
slug: funciones-y-errores
objective: Escribir una función que convierta datos de texto con try/except, descarte los inválidos y devuelva None cuando no haya datos.
minutes: 50
---

## Una función es una promesa

Una **función** recibe datos (parámetros), hace un trabajo y devuelve un resultado con `return`. Si llega al final sin `return`, devuelve `None`:

```python
def iva(precio, tasa=0.16):
    """Devuelve el impuesto de un precio."""
    return round(precio * tasa, 2)

iva(100)        # 16.0  (usa la tasa por defecto)
iva(100, 0.21)  # 21.0
```

Los **parámetros con valor por defecto** hacen la función cómoda en el caso común y flexible en los demás. La cadena entre triples comillas (*docstring*) documenta qué hace.

## Los datos reales vienen sucios

Un archivo exportado de una hoja de cálculo trae `"12.5"`, `" 7 "`, `""`, `"N/D"` o `"1,5"`. `float("12.5")` funciona; `float("N/D")` **lanza una excepción** `ValueError` y, si nadie la atrapa, detiene el programa.

```python
float(" 7 ")   # 7.0  (ignora los espacios de los extremos)
float("1,5")   # ValueError: Python usa punto decimal
float("")      # ValueError
```

## try / except: atrapar lo esperado

```python
def a_numero(texto):
    try:
        return float(texto)
    except ValueError:
        return None
```

- El bloque `try` contiene lo que puede fallar.
- `except ValueError` atrapa **solo** ese tipo de error. Nunca uses un `except:` sin tipo: escondería también errores de programación, como un nombre mal escrito.
- Existen también `else` (se ejecuta si no hubo error) y `finally` (se ejecuta siempre, útil para cerrar archivos).

Python favorece este estilo, llamado **EAFP** (*es más fácil pedir perdón que permiso*): intentar la operación y manejar el fallo, en lugar de comprobar de antemano todas las formas en que un texto podría no ser un número.

## Diseñar para el caso vacío

¿Cuál es el promedio de una lista sin ningún valor válido? No es `0`: es **desconocido**. Devolver `None` obliga a quien llama a decidir qué hacer, en lugar de esconder el problema con un cero que parece un dato real. Además, dividir entre una cantidad cero lanzaría `ZeroDivisionError`.

:::callout[Una función, una responsabilidad]{type="tip"}
Separa «convertir un valor» de «calcular el promedio». Funciones pequeñas son más fáciles de probar y de reutilizar.
:::

En la práctica calcularás un promedio robusto a partir de textos con valores inválidos mezclados.
