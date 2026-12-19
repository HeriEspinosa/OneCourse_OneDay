---
title: Priorización con RICE, Coste de Retraso y WSJF
slug: priorizacion-rice-y-coste-de-retraso
objective: Priorizar iniciativas calculando puntuaciones RICE y WSJF a partir del Coste de Retraso y detectar sesgos de falsa precisión.
minutes: 50
---

## RICE: equilibrar alcance, impacto, confianza y esfuerzo

Cuando compiten decenas de iniciativas por la capacidad de un equipo, priorizar por intuición o por el volumen de voz del último stakeholder destruye el foco. **RICE** (popularizado por Intercom) ordena opciones dentro de un mismo objetivo combinando cuatro variables en una fórmula única:

`RICE = (Reach × Impact × Confidence) / Effort`

- **Reach (Alcance):** número real de usuarios o eventos afectados en una ventana fija (por ejemplo, por trimestre), extraído de analítica.
- **Impact (Impacto):** efecto esperado por usuario sobre la métrica objetivo. La escala estándar usa `3` (masivo), `2` (alto), `1` (medio), `0,5` (bajo) y `0,25` (mínimo).
- **Confidence (Confianza):** respaldo de la evidencia expresado como proporción (`1,0` alta con datos sólidos, `0,8` media, `0,5` baja). Una iniciativa por debajo de `0,5` requiere descubrimiento antes de entrar a desarrollo.
- **Effort (Esfuerzo):** trabajo total de producto, diseño e ingeniería en una unidad homogénea (habitualmente personas-mes).

Ejemplo práctico: la iniciativa A llega a 2 000 usuarios/trimestre, impacto `2`, confianza `80 %` (`0,8`) y esfuerzo `4` personas-mes → `(2000 × 2 × 0,8) / 4 = 800`. La iniciativa B llega a 600 usuarios, impacto `3`, confianza `50 %` (`0,5`) y esfuerzo `1` → `900`. Aunque B puntúa más alto por su bajo esfuerzo, su confianza de `0,5` alerta de que falta validación antes de programar.

## Coste de Retraso (CoD) y WSJF

RICE no captura explícitamente la **urgencia temporal**. Don Reinertsen introdujo el **Coste de Retraso** (*Cost of Delay*, CoD): cuánto valor económico pierdes por cada semana que retrasas una entrega (por ejemplo, ingresos perdidos, multas regulatorias o fuga de clientes). Para maximizar el valor económico acumulado, la regla óptima consiste en secuenciar por **CD3** (*Cost of Delay Divided by Duration*):

`CD3 = Coste de Retraso (USD/semana) / Duración (semanas)`

Cuando estimar dinero exacto es inviable, muchos equipos usan la versión relativa conocida como **WSJF** (*Weighted Shortest Job First*):

`WSJF = (Valor de negocio + Criticidad temporal + Reducción de riesgo o habilitación) / Tamaño del trabajo`

| Marco | Mejor caso de uso | Captura urgencia | Riesgo principal |
|---|---|---|---|
| **RICE** | Comparar mejoras de producto con telemetría de usuarios | No de forma directa | Inflar `Impact` o `Confidence` sin evidencia |
| **CD3 / WSJF** | Secuenciar colas con plazos, dependencia económica o habilitadores | Sí (CoD y criticidad temporal) | Subestimar duración o mezclar escalas inconsistentes |

## Cuándo NO fiarse ciegamente de una fórmula

Una puntuación de priorización es una herramienta para **hacer explícitos los supuestos**, nunca un piloto automático. Hay cuatro situaciones donde obedecer el ranking a ciegas conduce a malas decisiones:

- ✗ **Falsa precisión y manipulación:** subir `Impact` de `1` a `2` duplica la puntuación sin aportar evidencia nueva.
- ✗ **Trampa de las *quick wins*:** dividir por esfuerzos diminutos (`0,25`) dispara mejoras cosméticas por encima de apuestas estratégicas que transforman el negocio.
- ✗ **Trabajo habilitador y deuda crítica:** mejoras de seguridad, rendimiento o plataforma tienen poco alcance visible inmediato, pero desbloquean el resto del roadmap.
- ✓ **Criterio profesional:** filtra primero por estrategia y reserva capacidad explícita para salud técnica y descubrimiento; aplica RICE o WSJF solo entre opciones comparables.

:::callout[Si dos notas quedan a menos del 15 %, no afines decimales]{type="warning"}
Una diferencia mínima entre dos puntuaciones está dentro del margen de error de las estimaciones. En lugar de discutir si un impacto es `1,5` o `2`, diseña un experimento breve para elevar la confianza o reducir la incertidumbre de duración.
:::
