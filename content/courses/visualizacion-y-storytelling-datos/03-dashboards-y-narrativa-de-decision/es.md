---
title: Dashboards accionables y narrativa de decisión
slug: dashboards-y-narrativa-de-decision
objective: Rediseñar un dashboard directivo con métricas accionables, jerarquía visual y titulares orientados a hallazgos y decisiones.
minutes: 50
---

## Métricas vanidosas frente a métricas accionables

Un dashboard directivo no es un almacén de gráficas: es un **instrumento de decisión** ligado a una cadencia concreta (operativa diaria, táctica semanal o ejecutiva mensual) y a responsables claros. Cuando se llena de **métricas vanidosas** —cifras acumuladas o brutas que siempre suben o halagan sin señalar qué cambiar— el equipo discute opiniones en lugar de ejecutar acciones.

Una **métrica accionable** está normalizada (tasa, razón o cohorte), se compara contra una referencia explícita (objetivo, periodo anterior o presupuesto) y conecta con una palanca que el equipo controla:

| Métrica vanidosa | Por qué engaña | Métrica accionable equivalente | Decisión que habilita |
|---|---|---|---|
| Usuarios registrados acumulados | Siempre crece aunque nadie vuelva | Retención a 30 días por cohorte | Ajustar *onboarding* o propuesta de valor |
| Visitas totales al sitio web | Mezcla tráfico no cualificado y *bots* | Conversión cualificada por canal | Reasignar presupuesto de adquisición |
| Tickets cerrados este mes | Sube simplemente si entran más fallos | Mediana de resolución y tasa de reapertura | Corregir causa raíz o reforzar soporte |
| Ingresos brutos sin referencia | Sin meta ni tendencia no revela salud | MRR neto frente a objetivo y *churn* de ingresos | Activar retención en cuentas en riesgo |

## Arquitectura en pirámide: del estado a la causa

Organiza la pantalla siguiendo una **pirámide invertida** alineada con la lectura natural de arriba hacia abajo y de izquierda a derecha:

1. **Nivel 1 — Resumen ejecutivo (fila superior):** entre **3 y 5 tarjetas KPI** como máximo. Cada tarjeta muestra cuatro elementos mínimos: cifra actual, referencia (objetivo o mes previo), desviación porcentual y una microtendencia (*sparkline*).
2. **Nivel 2 — Diagnóstico (bloque central):** **2 o 3 gráficos** enfocados que explican *por qué* se movió el indicador principal (desglose por segmento, canal o etapa del embudo).
3. **Nivel 3 — Detalle bajo demanda (nivel inferior o enlace):** tabla filtrable para explorar cuentas o registros individuales solo cuando alguien necesita investigar un caso puntual.

Respeta la regla de **una pantalla, una audiencia, una cadencia**: mezclar latencia de servidores en tiempo real con margen trimestral destruye la utilidad del tablero para ambos públicos.

## Titulares de hallazgo y narrativa de decisión

Al presentar un dashboard o un informe ejecutivo, sustituye los títulos descriptivos por **titulares orientados a hallazgos** y guía la conversación con la secuencia **Contexto → Hallazgo → Implicación → Acción recomendada**:

- ✗ **Título pasivo:** «*Churn* de clientes Enterprise — Q4 2026». Obliga a la dirección a descifrar qué mirar y por qué importa.
- ✓ **Titular de hallazgo:** «El *churn* Enterprise se duplicó al 3,4 % en Q4; el 62 % proviene de cuentas con *onboarding* superior a 30 días».
- ✗ **Cierre abierto:** presentar 18 gráficos sin umbrales y preguntar «¿qué opinan?».
- ✓ **Cierre accionable:** cuantificar el impacto y proponer una medida con dueño y fecha («Asignar 2 especialistas para bajar el *onboarding* a < 14 días y devolver el *churn* por debajo del 2 % antes de marzo»).

:::callout[La prueba del «¿y qué hacemos el lunes?»]{type="key"}
Antes de incluir cualquier KPI o gráfico en un dashboard directivo, escribe qué decisión concreta dispara si entra en alerta roja y quién la ejecuta. Si nadie puede nombrar una palanca ni un responsable, elimina ese bloque.
:::
