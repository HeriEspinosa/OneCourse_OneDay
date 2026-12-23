---
title: Fechas, horas y zonas horarias
slug: fechas-horas-y-zonas-horarias
objective: Calcular duraciones entre fechas ISO 8601 con datetime y zonas horarias, y detectar las entregas que incumplen un plazo.
minutes: 55
---

## Situación real

Una empresa de paquetería opera en México, Colombia y España y promete entregar en menos de 24 horas. Atención al cliente recibe quejas de retrasos, pero el informe interno dice que el 98 % de los envíos cumple. Al revisarlo descubres que resta las horas «tal cual», sin tener en cuenta que un pedido se creó a las 8:00 en Bogotá y se entregó a las 15:00 en Madrid. Además, algunos registros traen fechas como `01/03/2026` y el informe las ignora sin avisar. Te piden calcular el cumplimiento real.

## El concepto

**`datetime` representa un instante.** El módulo `datetime` de la biblioteca estándar tiene `date` (día), `time` (hora), `datetime` (día y hora) y `timedelta` (duración):

```python
from datetime import datetime, timedelta, timezone

pedido = datetime.fromisoformat("2026-03-01T08:00:00-05:00")
entrega = datetime.fromisoformat("2026-03-02T15:00:00+01:00")
duracion = entrega - pedido            # timedelta
horas = duracion.total_seconds() / 3600   # 25.0
```

**ISO 8601 es el formato de intercambio.** `AAAA-MM-DDTHH:MM:SS` con el desfase respecto a UTC al final (`-05:00`, `+01:00` o `Z` para UTC). `datetime.fromisoformat` lo entiende, y desde Python 3.11 también acepta la `Z`. Un texto como `01/03/2026` es ambiguo: ¿1 de marzo o 3 de enero? Si debes leerlo, usa `datetime.strptime(texto, "%d/%m/%Y")` con el formato explícito.

**Fechas conscientes e ingenuas.** Una fecha **consciente** (*aware*) lleva zona horaria; una **ingenua** (*naive*) no. Restar dos conscientes da la duración real aunque estén en zonas distintas. Restar una consciente y una ingenua lanza `TypeError`, y restar dos ingenuas de zonas distintas da un resultado **equivocado sin avisar**.

**Reglas prácticas:**

- Guarda y calcula en **UTC**: `datetime.now(timezone.utc)`, nunca `datetime.now()` sin zona.
- Convierte a la hora local solo para mostrar: `momento.astimezone(ZoneInfo("America/Bogota"))`, con el módulo `zoneinfo`.
- Usa zonas con nombre (`Europe/Madrid`) en lugar de desfases fijos cuando haya horario de verano: el desfase cambia según la fecha.
- `timedelta(hours=24)` suma duraciones exactas; para «el mismo día del mes que viene» hace falta lógica de calendario.

**Datos inválidos.** `fromisoformat` lanza `ValueError` con textos que no son ISO y `TypeError` con `None`. Como en cualquier entrada externa, se atrapan, se cuentan y se informan.

**Presentar y guardar fechas.** Para mostrar una fecha a una persona, conviértela a su zona y dale formato con `strftime`: `momento.strftime("%d/%m/%Y %H:%M")` da `02/03/2026 09:00`. Para guardarla o enviarla a otro sistema, usa `momento.isoformat()`, que conserva el desfase y se vuelve a leer sin ambigüedad. Las bases de datos tienen tipos específicos, como `timestamptz` en PostgreSQL, que almacenan el instante en UTC. El **horario de verano** crea dos trampas: en primavera hay una hora local que no existe y en otoño una que ocurre dos veces. Con zonas con nombre de `zoneinfo`, Python resuelve el desfase correcto para cada fecha. Por último, para medir cuánto tarda tu propio código no uses `datetime.now()`: el reloj del sistema puede ajustarse en mitad de la medición. Usa `time.monotonic()` o `time.perf_counter()`.

## Ejemplo trabajado

**Paso 1. Pedido B1.** Creado `2026-03-01T08:00:00-05:00`, que son las 13:00 UTC. Entregado `2026-03-02T15:00:00+01:00`, que son las 14:00 UTC del día siguiente. Duración: **25 horas**. Incumple el plazo de 24 horas, aunque restando las horas locales parecería que tardó 31.

**Paso 2. Pedido B2.** Creado `2026-03-01T10:00:00Z` y entregado `2026-03-01T22:30:00Z`: **12,5 horas**. Cumple.

**Paso 3. Media.** (25 + 12,5) / 2 = **18,75 horas**.

**Paso 4. Registros problemáticos.** `"2026-03-01 10:00"` no tiene zona: se marca como **inválido**, porque no sabemos en qué país se creó. `"01/03/2026"` no es ISO: también inválido. Un pedido sin fecha de entrega se cuenta como **pendiente**, no como retraso. Uno entregado «antes» de crearse es un error de datos.

**Paso 5. Informe.** Entregas fuera de plazo, pendientes e inválidos por separado. El cumplimiento real resulta ser del 91 %, no del 98 %.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Restar horas locales de zonas distintas | Duraciones con varias horas de error | Fechas conscientes de zona o todo en UTC |
| `datetime.now()` sin zona | Resultados distintos según el servidor | `datetime.now(timezone.utc)` |
| Mezclar fechas conscientes e ingenuas | `TypeError` al restar | Exigir zona en la entrada |
| Adivinar el formato `01/03/2026` | Días y meses intercambiados | ISO 8601 o `strptime` con formato explícito |
| Desfase fijo en lugar de zona con nombre | Errores de una hora tras el cambio de horario | `ZoneInfo("Europe/Madrid")` |
| Contar pendientes como retrasos | Cumplimiento infravalorado | Clasificar pendientes aparte |

## Criterio profesional

- **UTC dentro, hora local fuera.** Almacena y calcula en UTC; convierte solo al mostrar.
- **ISO 8601 en todas las integraciones.** Exige el desfase en las APIs y los ficheros que intercambias.
- **Las fechas inválidas son información.** Cuéntalas: suelen revelar un sistema que exporta mal.
- **Prueba con casos de frontera.** Cambios de horario, fin de mes, años bisiestos y zonas con desfases de media hora.

## Checklist

- [ ] Leo fechas ISO 8601 con `datetime.fromisoformat`.
- [ ] Exijo zona horaria o desfase en las fechas de entrada.
- [ ] Calculo duraciones con `timedelta.total_seconds()`.
- [ ] Guardo y calculo en UTC y convierto solo para mostrar.
- [ ] Uso `zoneinfo` para zonas con horario de verano.
- [ ] Separo inválidos y pendientes de los incumplimientos.

:::callout[Idea clave]{type="key"}
Una fecha sin zona horaria no es un instante. Trabaja con fechas conscientes en UTC, lee ISO 8601 con `fromisoformat`, calcula duraciones con `timedelta` y cuenta aparte las fechas inválidas en lugar de ignorarlas.
:::
