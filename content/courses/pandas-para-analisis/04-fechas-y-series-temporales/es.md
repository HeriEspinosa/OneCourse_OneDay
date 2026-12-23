---
title: Fechas y series temporales
slug: fechas-y-series-temporales
objective: Convertir y agregar fechas con to_datetime, resample y rolling, rellenando los periodos vacíos para comparar meses sin errores.
minutes: 50
---

## Situación real

Nuria, analista de una cadena de gimnasios, prepara el gráfico de ingresos mensuales de un centro que cerró en agosto por obras. Agrupa las ventas por mes con `groupby` y calcula el crecimiento con `pct_change()`. El gráfico salta de julio a septiembre como si fueran meses seguidos, y el informe anuncia un «crecimiento del 4 % respecto al mes anterior» en septiembre, cuando en realidad compara con julio. Además, 300 cuotas tienen la fecha escrita como «15/09/2026», en un formato distinto al resto, y la conversión las dejó sin fecha, así que esos ingresos no aparecen en ningún mes. La dirección pregunta por qué el centro «creció» justo después de cerrar un mes.

## El concepto

**Convertir a fecha.** Una columna de fechas leída de un CSV es texto hasta que la conviertes:

```python
cuotas["fecha"] = pd.to_datetime(cuotas["fecha"], format="%Y-%m-%d", errors="coerce")
```

- Indica siempre el `format`: sin él, pandas tiene que adivinar si «03/04» es 3 de abril o 4 de marzo.
- `errors="coerce"` convierte lo ilegible en `NaT` (el «no es una fecha»), que puedes contar y revisar.
- En pandas 3, las fechas se guardan por defecto con **resolución de microsegundos** (`datetime64[us]`) en lugar de nanosegundos. Si conviertes fechas a enteros, los valores son 1000 veces menores que antes.

**El accesor `.dt`** extrae partes de la fecha: `.dt.year`, `.dt.month`, `.dt.day_name()`, `.dt.to_period("M")` (el mes como periodo) o `.dt.tz_convert("Europe/Madrid")` para zonas horarias.

**Agrupar en el tiempo con `resample`.** Con la fecha como índice, `resample` agrupa por periodos de calendario y, a diferencia de `groupby`, **incluye los periodos sin datos**:

```python
mensual = cuotas.set_index("fecha")["importe"].resample("ME").sum()
```

| Alias (pandas 3) | Periodo |
|---|---|
| `"D"` | Día |
| `"W"` | Semana (termina en domingo) |
| `"ME"` | Fin de mes |
| `"QE"` | Fin de trimestre |
| `"YE"` | Fin de año |

Los alias antiguos `"M"`, `"Q"` e `"Y"` se eliminaron en pandas 3. Con `sum()`, un mes sin ventas aparece con 0; con `mean()`, aparece como `NaN`.

**Ventanas y comparaciones:**

- `serie.rolling(3).mean()`: media móvil de 3 periodos, que suaviza el ruido.
- `serie.shift(1)`: el valor del periodo anterior, alineado con el actual.
- `serie.pct_change()`: variación respecto al periodo anterior en la serie, por lo que **necesita una serie sin huecos** para que «anterior» signifique «el mes anterior».
- `serie.shift(12)`: el mismo mes del año anterior, útil cuando hay estacionalidad.

## Ejemplo trabajado

Nuria rehace el análisis:

```python
cuotas = pd.read_csv("cuotas.csv", dtype={"fecha": "str"})
iso = pd.to_datetime(cuotas["fecha"], format="%Y-%m-%d", errors="coerce")
europeo = pd.to_datetime(cuotas["fecha"], format="%d/%m/%Y", errors="coerce")
print(iso.isna().sum())                             # 300 fechas en el otro formato
cuotas["fecha"] = iso.fillna(europeo)               # combina los dos formatos conocidos
print(cuotas["fecha"].isna().sum())                 # 0 fechas sin convertir

mensual = (cuotas.dropna(subset=["fecha"])
           .set_index("fecha")["importe"]
           .resample("ME").sum())                   # agosto aparece con 0

informe = pd.DataFrame({
    "ingresos": mensual,
    "media_3m": mensual.rolling(3).mean(),
    "vs_anio_anterior": mensual / mensual.shift(12) - 1,
})
```

Ahora agosto aparece con 0 €, el gráfico muestra el cierre y septiembre ya no «crece» respecto a julio. Para medir la recuperación, Nuria compara septiembre con septiembre del año anterior y añade una nota en el gráfico: «Centro cerrado por obras en agosto».

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Convertir fechas sin `format` | Días y meses intercambiados en silencio | `format="%Y-%m-%d"` o el formato real |
| Agrupar por mes con `groupby` | Los meses sin datos desaparecen | `resample("ME")` o rellenar el calendario |
| `pct_change()` sobre una serie con huecos | Se compara con un mes que no es el anterior | Rellenar los periodos antes de comparar |
| Usar `"M"` como alias de mes | Error en pandas 3 | `"ME"` (fin de mes) |
| Ignorar las zonas horarias | Ventas de medianoche asignadas al día equivocado | `tz_localize` y `tz_convert` |
| Comparar meses en un negocio estacional | Conclusiones engañosas (enero frente a diciembre) | Comparar con el mismo mes del año anterior |

## Criterio profesional

En series temporales, **el calendario es parte de los datos**. Un profesional construye la serie completa, con todos los periodos entre el primero y el último, antes de calcular variaciones, porque un periodo ausente y un periodo con cero significan cosas distintas y ambos deben verse. Indica siempre el formato de las fechas y cuenta los `NaT`. Elige la comparación según el negocio: mes contra mes para detectar cambios bruscos, año contra año cuando hay estacionalidad, media móvil para tendencias. Y anota en el gráfico los sucesos que explican los saltos, como cierres, campañas o cambios de precio, para que nadie saque conclusiones equivocadas. Si los datos vienen de varios países, guárdalos en UTC y convierte a la hora local solo al presentar.

## Checklist

- [ ] Convertí las fechas indicando el `format` y conté los `NaT`.
- [ ] Construí la serie con todos los periodos, también los vacíos.
- [ ] Usé los alias de pandas 3 (`ME`, `QE`, `YE`).
- [ ] Elegí la comparación adecuada: periodo anterior, año anterior o media móvil.
- [ ] Revisé las zonas horarias si hay datos de varios husos.
- [ ] Anoté en el gráfico los sucesos que explican los saltos.

En la práctica programarás en Python puro lo que hace `resample("ME").sum()`: agrupar por mes y rellenar con cero los meses vacíos.

:::callout[Idea clave]{type="key"}
Un mes sin datos no es un mes que no existe: construye el calendario completo con `resample` antes de comparar periodos y elige la comparación según la estacionalidad del negocio.
:::
