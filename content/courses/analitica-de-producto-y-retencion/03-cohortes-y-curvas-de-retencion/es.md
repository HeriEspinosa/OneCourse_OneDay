---
title: Cohortes y curvas de retención en SQL
slug: cohortes-y-curvas-de-retencion
objective: Construir matrices de retención por cohorte mensual en PostgreSQL y diagnosticar el aplanamiento de la curva de retención.
minutes: 50
---

## Por qué el promedio global oculta los problemas de retención

Un tablero que solo muestra usuarios activos mensuales (MAU) o una retención promedio global mezcla cuentas maduras con registros recién llegados. Si triplicas la inversión en campañas en octubre, el MAU sube durante dos meses aunque cada cohorte nueva abandone más rápido que la anterior. Este fenómeno —el **balde agujereado** disfrazado por adquisición— solo se descubre agrupando usuarios en **cohortes**.

Una **cohorte** agrupa usuarios que compartieron un evento inicial (registro o activación) dentro del mismo periodo calendario y los sigue por **periodos relativos** desde su entrada: **D1, D7 y D30** en productos de consumo o apps móviles de uso diario; **W1, W4 y W12** en herramientas de trabajo semanal; **M0, M1, M3 y M6** en SaaS B2B de frecuencia mensual.

## Cómo leer una matriz de cohortes y el aplanamiento de la curva

| Cohorte | Tamaño | M0 | M1 | M2 | M3 |
|---|---|---|---|---|---|
| **2026-01** | 400 | 100,0 % | 46,0 % | 34,0 % | 32,0 % |
| **2026-02** | 480 | 100,0 % | 49,0 % | 38,0 % | 37,0 % |
| **2026-03** | 520 | 100,0 % | 54,0 % | 43,0 % | — |

Una tabla de cohortes se interpreta en **tres direcciones**:

- **Horizontal (fila):** muestra la vida de una sola cohorte a medida que pasan los meses y revela si su curva logra estabilizarse.
- **Vertical (columna):** compara el mismo periodo relativo (`M1` o `D30`) entre cohortes antiguas y nuevas para comprobar si los cambios de producto realmente mejoraron la retención.
- **Diagonal:** agrupa un mismo mes calendario en distintas cohortes y delata incidencias globales, estacionalidad o caídas de servicio.

Al graficar una fila en el tiempo aparecen tres patrones diagnósticos: una **curva que se aplana** en paralelo al eje horizontal (por ejemplo, estable en 32–37 %) confirma encaje producto-mercado en un segmento retenido; una **curva que cae sin freno hacia cero** indica ausencia de hábito duradero; una **curva sonrisa** que baja y luego repunta revela ciclos estacionales o bucles efectivos de reactivación.

- ✗ **Sesgo de censura a la derecha:** incluir en el promedio de `M3` a cohortes registradas hace apenas cinco semanas infla el aparente abandono.
- ✗ **Contar eventos totales en lugar de usuarios distintos:** un solo usuario hiperactivo con treinta sesiones en `M1` no compensa a veinte usuarios que nunca regresaron.
- ✓ **Denominador fijo en el tamaño inicial de la cohorte:** dividir los usuarios distintos activos de cada periodo entre el total registrado en esa cohorte, incluidos quienes jamás tuvieron actividad posterior.

## Retención por cohorte mensual en PostgreSQL

Para calcular la matriz en PostgreSQL, separa primero el tamaño fijo de cada cohorte (`TO_CHAR(DATE_TRUNC('month', fecha_registro), 'YYYY-MM')`), une las actividades válidas (`a.fecha >= u.fecha_registro`) y calcula el desplazamiento en meses con aritmética exacta de año y mes para cruzar cambios de año sin sorpresas:

```sql
((EXTRACT(YEAR FROM a.fecha) - EXTRACT(YEAR FROM u.fecha_registro)) * 12
 + (EXTRACT(MONTH FROM a.fecha) - EXTRACT(MONTH FROM u.fecha_registro)))::int AS mes_offset
```

Agrupa por `(cohorte, mes_offset)` contando `COUNT(DISTINCT a.usuario_id)` y divide entre `tamano_cohorte` multiplicando por `100.0`.

:::callout[Primero aplana la curva, luego eleva su altura]{type="tip"}
Si tu curva sigue cayendo hacia cero entre `M3` y `M6`, optimizar anuncios o pantallas de bienvenida solo retrasa el abandono. Resuelve primero el valor recurrente hasta aplanar la cola; después, mejorar la activación elevará toda la curva.
:::
