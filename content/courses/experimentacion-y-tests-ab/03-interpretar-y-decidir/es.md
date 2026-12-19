---
title: Interpretar resultados y decidir bajo presión
slug: interpretar-y-decidir
objective: Auditar resultados contradictorios de tests A/B y justificar decisiones de lanzamiento, iteración o descarte ante presión comercial.
minutes: 50
---

## Protocolo de auditoría en cuatro compuertas

Antes de celebrar un titular en verde («+4 % en clics»), audita el experimento en un orden estricto. Si falla una compuerta temprana, las siguientes no tienen validez causal:

1. **Integridad de asignación y telemetría**: comprueba el SRM (`p < 0,001`), la paridad de eventos por dispositivo/navegador y que no existan experimentos superpuestos en conflicto. Si hay SRM, **detén la lectura**: el resultado no es fiable.
2. **Métricas barrera (*guardrails*)**: revisa cancelaciones, reembolsos, latencia p95, errores y tickets. Un deterioro real en una barrera veta el lanzamiento aunque suba un indicador superficial.
3. **Métrica principal (OEC) e intervalo de confianza**: evalúa el tamaño del efecto junto a su IC del 95 %, no solo `p < 0,05`. Verifica si el rango plausible justifica el coste operativo (relevancia práctica).
4. **Estabilidad temporal y segmentos**: confirma ciclos semanales completos, evolución de usuarios nuevos frente a recurrentes (efecto novedad) y descarta hallazgos aislados por comparaciones múltiples.

## Matriz de decisión: lanzar, iterar o descartar

Traduce el diagnóstico técnico en una acción inequívoca antes de entrar al comité:

| Diagnóstico de la auditoría | Decisión correcta | Siguiente paso concreto |
|---|---|---|
| **SRM o telemetría rota** | **Invalidar** | Depurar la causa raíz por plataforma, validar asignación con test A/A y relanzar |
| **OEC ≥ MDE y barreras intactas** | **Lanzar (Ship)** | Despliegue gradual con monitoreo de métricas barrera y *holdout* si el riesgo es alto |
| **Clics suben, OEC plana o barrera empeora** | **No lanzar / Iterar** | Corregir el incentivo engañoso (ley de Goodhart) y rediseñar la hipótesis |
| **OEC neutra (IC cruza 0 y descarta MDE)** | **Descartar (No ship)** | Documentar el aprendizaje y liberar al equipo para una hipótesis de mayor impacto |
| **OEC positiva pero IC muy ancho** | **Sin conclusión** | No declarar ganador; rediseñar para mayor efecto o aceptar el coste de oportunidad |

## Defender la decisión frente a la presión comercial

Cuando un equipo comercial presiona por cerrar el trimestre con un «+4 % en clics», responder con jerga aislada genera fricción y derrota la conversación:

- **✗ Argumento débil**: «El chi-cuadrado da 78,4 y no cumple los supuestos de inferencia».
- **✓ Argumento ejecutivo**: «El +4 % en clics está distorsionado porque perdimos 2 800 usuarios de Android por un fallo técnico en la variante; además, las cancelaciones subieron +18 %, lo que destruiría margen recurrente. Si corregimos el error y aclaramos el texto del botón en 5 días, repetimos el test limpio».

Combina siempre tres elementos: **riesgo cuantificado en dinero o clientes**, **explicación llana del fallo de datos** y **un plan acotado con fecha** para volver a probar.

:::callout[Bloquear un mal lanzamiento crea valor real]{type="key"}
En organizaciones con alta madurez experimental, entre el 65 % y el 90 % de las ideas no superan al control. El éxito de un programa A/B no es «aprobar todo», sino impedir que un +4 % ilusorio en clics dispare cancelaciones y erosione la confianza del cliente.
:::
