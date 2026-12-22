---
title: Métricas de regresión y previsión
slug: metricas-de-regresion-y-prevision
objective: Calcular MAE, RMSE, sesgo, MAPE y WAPE de un modelo de regresión y elegir la métrica según el coste del error.
minutes: 55
---

## Situación real

Una cadena de supermercados prevé cada día las ventas de cada producto en cada tienda para decidir los pedidos. El equipo de datos presenta un modelo nuevo con un «MAPE del 9 %», pero los responsables de compras se quejan de roturas de stock los fines de semana y de fruta tirada los lunes. Además, el informe excluye sin avisar los productos que algunos días no venden nada. Te piden revisar cómo se mide el modelo antes de desplegarlo en 300 tiendas.

## El concepto

En regresión, cada predicción tiene un **error** `e = predicción − real`. Las métricas resumen esos errores de formas distintas:

| Métrica | Fórmula | Qué dice | Cuidado con |
|---|---|---|---|
| **MAE** | media de `|e|` | Error típico en las mismas unidades | Trata igual errores grandes y pequeños |
| **RMSE** | raíz de la media de `e²` | Penaliza más los errores grandes | Muy sensible a valores atípicos |
| **Sesgo** | media de `e` | Si el modelo sobreestima (+) o infraestima (−) de forma sistemática | Errores opuestos se compensan |
| **MAPE** | media de `|e| ÷ |real|` × 100 | Error relativo en porcentaje | No se define si el real es 0 y castiga los volúmenes pequeños |
| **WAPE** | `Σ|e| ÷ Σ|real|` × 100 | Error relativo ponderado por volumen | Oculta productos pequeños con mucho error |

Cuatro ideas para usarlas bien:

- **MAE y RMSE juntos.** Si el RMSE es mucho mayor que el MAE, hay algunos errores muy grandes que conviene investigar.
- **El sesgo importa aunque el MAE sea bajo.** Un modelo que infraestima siempre un poco provoca roturas de stock constantes.
- **El MAPE es engañoso con ceros y volúmenes bajos.** Con ventas reales de 1 unidad, predecir 2 es un 100 % de error. Si hay ceros, hay que excluirlos y decirlo, o usar WAPE.
- **Compara con una previsión ingenua**, como «lo mismo que el mismo día de la semana pasada». Si el modelo no la supera, no aporta valor.

Cuando el coste es **asimétrico**, por ejemplo cuando una rotura de stock cuesta más que el desperdicio, se puede entrenar para un cuantil en lugar de para la media. Así se obtiene, por ejemplo, la previsión que cubre la demanda el 80 % de los días.

## Ejemplo trabajado

**Paso 1. Datos.** Ventas reales de un producto durante cinco días: `[3, 7, 0, 12, 5]`. Previsión del modelo: `[2,5, 8, 1, 10, 5]`. Errores: `[−0,5, 1, 1, −2, 0]`.

**Paso 2. Métricas absolutas.** MAE = (0,5 + 1 + 1 + 2 + 0) / 5 = **0,9** unidades. RMSE = √((0,25 + 1 + 1 + 4 + 0) / 5) = √1,25 ≈ **1,118**. Sesgo = −0,5 / 5 = **−0,1**: infraestima ligeramente.

**Paso 3. Métricas relativas.** El MAPE no puede usar el día con venta 0. Con los otros cuatro días da (0,5/3 + 1/7 + 2/12 + 0/5) / 4 × 100 ≈ **11,9 %**, y hay que indicar que excluye **1 día**. El WAPE = 4,5 / 27 × 100 ≈ **16,67 %** incluye todos los días.

**Paso 4. Línea base.** La previsión ingenua `[5, 5, 2, 8, 4]` tiene un MAE de **2,2**. El modelo reduce el error típico a menos de la mitad.

**Paso 5. Valores atípicos.** En otro producto con ventas de 100 diarias, tres días se prevén casi perfectos y uno se predice 120. MAE = 5,5, pero RMSE ≈ 10,0: casi el doble. Ese día era festivo y el modelo no lo sabía, así que se añade el calendario de festivos como variable.

**Paso 6. Informe para compras.** WAPE por familia de producto, sesgo por día de la semana para explicar las roturas de los fines de semana y comparación con la previsión ingenua.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| MAPE con días de venta 0 | Divisiones entre cero o exclusiones silenciosas | Excluir y contar los ceros, o usar WAPE |
| Mirar solo el MAE | Roturas de stock con un error medio bajo | Añadir el sesgo, por segmento y día |
| Ignorar el RMSE | Errores puntuales enormes pasan desapercibidos | Comparar RMSE con MAE e investigar los atípicos |
| No comparar con una previsión ingenua | Un modelo complejo que no mejora lo trivial | Siempre reportar la línea base |
| Una sola métrica global para todo el catálogo | Productos clave con errores graves escondidos | Métricas por familia, tienda y horizonte |
| Optimizar la media cuando el coste es asimétrico | Siempre falta stock o siempre sobra | Previsión por cuantiles según el coste |

## Criterio profesional

- **Elige la métrica por el coste.** Si los errores grandes son desproporcionadamente caros, mira el RMSE. Si importa el error típico, el MAE. Si se agregan muchos productos, el WAPE.
- **Siempre en las unidades del negocio.** «Fallamos en 0,9 unidades al día» se entiende mejor que cualquier sigla.
- **Valida en el tiempo.** En previsión se entrena con el pasado y se evalúa con el futuro, nunca mezclando fechas.
- **Sé transparente con las exclusiones.** Cualquier filtro, como los ceros o los productos nuevos, debe aparecer en el informe.

## Checklist

- [ ] Calculo MAE, RMSE y sesgo en las unidades del negocio.
- [ ] Trato explícitamente los valores reales iguales a cero.
- [ ] Uso WAPE para resultados agregados por volumen.
- [ ] Comparo con una previsión ingenua.
- [ ] Desgloso las métricas por segmento, día y horizonte.
- [ ] Elegí la métrica principal según el coste real del error.

:::callout[Idea clave]{type="key"}
Ninguna métrica de regresión lo cuenta todo. El MAE da el error típico, el RMSE delata los errores grandes, el sesgo revela si siempre te quedas corto o te pasas, y el WAPE resiste los ceros donde el MAPE se rompe. Elige según el coste del error y compara siempre con la línea base.
:::
