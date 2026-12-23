---
title: Funciones y manejo de errores
slug: funciones-y-errores
objective: Escribir una función que convierta datos de texto con try/except, descarte los inválidos y devuelva None cuando no haya datos.
minutes: 50
---

## Situación real

Un laboratorio exporta cada noche las lecturas de temperatura de sus sensores desde una hoja de cálculo. El script que calcula la media diaria se cae varias veces al mes: un técnico escribió `"N/D"` en una celda, otro usó coma decimal (`"1,5"`) y un sensor desconectado dejó celdas vacías. Cuando falla, nadie recibe el informe hasta el día siguiente. Te piden que el cálculo no se detenga por un dato malo, pero sin inventar resultados.

## El concepto

**Una función es una promesa.** Recibe datos (parámetros), hace un trabajo y devuelve un resultado con `return`. Si llega al final sin `return`, devuelve `None`:

```python
def iva(precio: float, tasa: float = 0.16) -> float:
    """Devuelve el impuesto de un precio."""
    return round(precio * tasa, 2)

iva(100)        # 16.0 (usa la tasa por defecto)
iva(100, 0.21)  # 21.0
```

Los **parámetros con valor por defecto** cubren el caso común. Las **anotaciones de tipo** (`: float`, `-> float`) no cambian la ejecución, pero documentan el contrato y permiten a los editores y comprobadores detectar errores. El *docstring* explica qué hace la función.

**Los datos reales vienen sucios.** `float("12.5")` funciona y `float(" 7 ")` también, porque ignora los espacios de los extremos. Pero `float("N/D")`, `float("1,5")` y `float("")` lanzan una **excepción** `ValueError`. Si nadie la atrapa, el programa se detiene.

**try / except: atrapar lo esperado.**

```python
def a_numero(texto: str) -> float | None:
    try:
        return float(texto)
    except ValueError:
        return None
```

- `try` contiene lo que puede fallar.
- `except ValueError` atrapa **solo** ese tipo de error. Un `except:` sin tipo escondería también errores de programación, como un nombre mal escrito.
- `else` se ejecuta si no hubo error y `finally`, siempre: es útil para liberar recursos.
- `raise` lanza una excepción propia cuando quien llama debe enterarse del problema.

Python favorece el estilo **EAFP** («es más fácil pedir perdón que permiso»): intentar la operación y manejar el fallo, en lugar de comprobar de antemano todas las formas en que un texto podría no ser un número.

**Diseñar para el caso vacío.** El promedio de una lista sin valores válidos no es `0`: es **desconocido**. Devolver `None` obliga a quien llama a decidir qué hacer, en lugar de esconder el problema con un cero que parece un dato real. Además, dividir entre cero lanzaría `ZeroDivisionError`.

**¿Devolver None o lanzar una excepción?** Devuelve `None` cuando «no hay resultado» es una respuesta legítima y esperada, como el promedio de una lista vacía. Lanza una excepción cuando quien llama ha cometido un error que debe corregir, como pasar un número donde se esperaba una lista, o cuando continuar produciría datos corruptos. Al lanzarla, incluye un mensaje que ayude a resolverla: `raise ValueError(f"tasa fuera de rango: {tasa}")` ahorra horas de depuración frente a un error genérico. Para errores propios de tu dominio puedes definir tus excepciones, como `class LecturaInvalida(ValueError)`, y así quien llama puede atrapar solo esas. Si atrapas una excepción para añadir contexto, vuelve a lanzarla con `raise NuevoError(...) from error`: se conserva la cadena completa y el registro muestra el origen real del problema.

## Ejemplo trabajado

**Paso 1. Los datos.** `["21.5", " 22 ", "N/D", "", "1,5", "23"]`.

**Paso 2. Convertir uno a uno.** `21.5`, `22.0` y `23.0` se convierten bien. `"N/D"`, `""` y `"1,5"` lanzan `ValueError`, que se atrapa: el valor se descarta y el bucle continúa.

**Paso 3. Calcular.** Hay 3 valores válidos: (21,5 + 22 + 23) / 3 = **22,17**.

**Paso 4. El caso vacío.** Si ese día todas las celdas fueran `"N/D"`, la función devolvería `None`, y el informe diría «sin lecturas válidas» en lugar de una media de 0 °C, que alarmaría a todo el laboratorio.

**Paso 5. Informar.** Además de la media, conviene registrar cuántos valores se descartaron: 3 de 6 es una señal de que algo falla en la captura.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `except:` o `except Exception:` para todo | Errores de programación que pasan desapercibidos | Atrapar solo el tipo esperado, como `ValueError` |
| Devolver 0 cuando no hay datos | Medias de 0 que parecen reales | Devolver `None` y decidir fuera qué mostrar |
| Atrapar y no registrar nada | Datos perdidos en silencio | Contar o registrar los valores descartados |
| Un bloque `try` enorme | No sabes qué línea falló | Envolver solo la operación que puede fallar |
| Funciones que hacen de todo | Imposibles de probar por partes | Separar «convertir» de «calcular» |
| Parámetros por defecto mutables (`def f(x=[])`) | Datos que se acumulan entre llamadas | Usar `None` como defecto y crear la lista dentro |

## Criterio profesional

- **Falla de forma explícita o controlada, nunca en silencio.** Descartar está bien si se cuenta y se documenta.
- **Una función, una responsabilidad.** Las funciones pequeñas son más fáciles de probar y de reutilizar.
- **Distingue datos inválidos de errores del programa.** Los primeros se manejan; los segundos deben verse.
- **Anota los tipos de las funciones públicas.** Es documentación que las herramientas pueden comprobar.

## Checklist

- [ ] Mis funciones tienen un nombre claro, docstring y tipos.
- [ ] Atrapo solo las excepciones que espero.
- [ ] El bloque `try` envuelve solo la operación que puede fallar.
- [ ] Devuelvo `None` cuando el resultado es desconocido.
- [ ] Cuento o registro los datos descartados.
- [ ] No uso valores por defecto mutables.

:::callout[Idea clave]{type="key"}
Una función robusta atrapa solo los errores que espera, descarta los datos inválidos sin detener el programa y devuelve `None` cuando el resultado es desconocido, en lugar de inventar un cero.
:::
