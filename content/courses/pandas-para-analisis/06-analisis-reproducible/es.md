---
title: Análisis reproducible
slug: analisis-reproducible
objective: Estructurar un análisis con pandas reproducible, con entorno fijado, funciones probadas, validación de datos y supuestos documentados.
minutes: 50
---

## Situación real

Paula, analista de una cadena de supermercados, presentó en marzo un análisis de abandono de la tarjeta de fidelización que convenció a la dirección: el 18 % de los clientes dejaba de comprar tras una subida de precios. En junio le piden repetirlo con los datos nuevos. El cuaderno no funciona: las celdas se ejecutaron en un orden que nadie recuerda, una variable intermedia ya no existe, la actualización a pandas 3 cambió el tipo de una columna y el archivo de clientes ahora tiene una columna renombrada. Cuando por fin obtiene un número, es un 11 %. Nadie sabe si el abandono bajó o si el análisis de marzo estaba mal. La dirección había decidido una campaña de 200 000 € con aquella cifra.

## El concepto

Un análisis es **reproducible** cuando otra persona, o tú dentro de seis meses, puede obtener el mismo resultado con los mismos datos y ejecutar el proceso con datos nuevos sin depender de la memoria de nadie. Se apoya en cinco prácticas:

**1. Entorno fijado.** Las versiones de Python y de las librerías se declaran en un archivo (`pyproject.toml` con un archivo de bloqueo, o `requirements.txt` con versiones exactas como `pandas==3.1.1`). Gestores como **uv** crean el mismo entorno en cualquier máquina.

**2. Estructura de proyecto.**

```text
analisis-abandono/
├── data/raw/          # datos originales, nunca se modifican
├── data/processed/    # salidas intermedias regenerables
├── src/limpieza.py    # funciones reutilizables
├── tests/             # pruebas de esas funciones
├── notebooks/         # exploración y gráficos
└── README.md          # cómo ejecutarlo y qué supone
```

**3. Funciones probadas.** La lógica importante (limpieza, definición de «abandono», cálculos) vive en funciones con nombre, no en celdas sueltas, y tiene pruebas con `pytest` sobre casos pequeños conocidos.

**4. Validación de los datos de entrada.** Antes de analizar, el código comprueba lo que supone: columnas esperadas, tipos, rangos, claves únicas. Si algo cambia, falla con un mensaje claro en lugar de producir un número distinto en silencio. Puede hacerse con `assert` o con librerías como **pandera**.

```python
def validar_clientes(df: pd.DataFrame) -> pd.DataFrame:
    esperadas = {"cliente_id", "fecha_alta", "ultima_compra", "segmento"}
    faltan = esperadas - set(df.columns)
    assert not faltan, f"Faltan columnas: {faltan}"
    assert df["cliente_id"].is_unique, "Hay clientes duplicados"
    assert (df["ultima_compra"] >= df["fecha_alta"]).all(), "Fechas incoherentes"
    return df
```

**5. Supuestos y control de versiones.** El código va a un repositorio Git (sin datos personales ni credenciales). Las decisiones de negocio, como «abandono = 90 días sin comprar», quedan escritas junto al resultado.

**Cuadernos, sí, pero con disciplina:** antes de compartir un cuaderno, reinicia el kernel y ejecuta todas las celdas de arriba abajo. Si falla, no es reproducible.

## Ejemplo trabajado

Paula reconstruye el análisis:

1. **Fija el entorno:** `uv init` y `uv add pandas==3.1.1 pyarrow pytest`. El archivo de bloqueo va al repositorio.
2. **Escribe la definición como función** y la prueba:

```python
def es_abandono(ultima_compra: pd.Series, fecha_corte: pd.Timestamp, dias: int = 90) -> pd.Series:
    return (fecha_corte - ultima_compra).dt.days > dias

def test_es_abandono():
    corte = pd.Timestamp("2026-06-30")
    compras = pd.to_datetime(pd.Series(["2026-06-01", "2026-03-01", "2026-04-01"]))
    assert es_abandono(compras, corte).tolist() == [False, True, False]
```

3. **Valida la entrada:** `validar_clientes` detecta enseguida la columna renombrada (`ult_compra` en lugar de `ultima_compra`).
4. **Descubre la causa:** al reproducir marzo con la función probada, el resultado es un 12 %, no un 18 %. El cuaderno original usaba 60 días en una celda y 90 en otra.
5. **Documenta:** el README explica cómo ejecutar el análisis con un solo comando, la definición de abandono y la fecha de corte.

Paula comunica a la dirección que el abandono de marzo era del 12 % y el de junio, del 11 %, explica el error y propone revisar el tamaño de la campaña.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Ejecutar celdas fuera de orden | Resultados que nadie puede repetir | Reiniciar y ejecutar todo antes de compartir |
| No fijar versiones | Una actualización cambia los resultados | Archivo de bloqueo con versiones exactas |
| Lógica de negocio repartida en celdas | Definiciones contradictorias | Funciones con nombre y pruebas |
| Suponer la estructura de los datos | Números distintos sin ningún error visible | Validar columnas, tipos y claves al cargar |
| Subir datos personales al repositorio | Riesgo legal y de seguridad | Excluir `data/` con `.gitignore` |
| Comunicar una cifra sin sus supuestos | Decisiones sobre definiciones que nadie conoce | Documentar definiciones y fecha de corte |

## Criterio profesional

Un análisis que influye en decisiones caras debe poder auditarse. Un profesional distingue la **exploración**, donde el cuaderno desordenado es útil, de la **entrega**, que exige código ordenado, probado y versionado. Invierte en reproducibilidad en proporción al impacto: un gráfico rápido para una reunión no necesita pruebas, pero un análisis que decide una campaña de 200 000 € sí. Cuando encuentra un error en un análisis ya presentado, lo comunica pronto y con la cifra corregida, porque la confianza en los datos vale más que el orgullo. Y escribe el README pensando en la persona que lo heredará sin poder preguntarle nada.

## Checklist

- [ ] Fijé las versiones del entorno en un archivo de bloqueo.
- [ ] Separé datos originales, datos procesados, código y cuadernos.
- [ ] Moví la lógica de negocio a funciones con pruebas.
- [ ] Validé columnas, tipos, rangos y claves al cargar los datos.
- [ ] Reinicié y ejecuté todo de arriba abajo antes de compartir.
- [ ] Excluí los datos personales y las credenciales del repositorio.
- [ ] Documenté los supuestos, las definiciones y cómo ejecutar el análisis.

:::callout[Idea clave]{type="key"}
Un análisis reproducible fija su entorno, valida lo que supone de los datos, guarda la lógica en funciones probadas y documenta sus definiciones: así cualquiera puede repetirlo y confiar en él.
:::
