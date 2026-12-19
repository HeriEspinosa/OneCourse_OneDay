---
title: Embudos de activación y análisis de caída en SQL
slug: embudos-de-activacion-sql
objective: Calcular embudos de activación en PostgreSQL con tasas de conversión paso a paso y desde el inicio para localizar caídas.
minutes: 50
---

## Definir el momento de activación sin confundirlo con el registro

El **momento de activación** es el primer instante en que un usuario nuevo experimenta el valor central del producto dentro de una ventana acotada (por ejemplo, sus primeros 7 días). Registrarse o confirmar el correo solo demuestra intención; la activación ocurre cuando el usuario completa la acción que distingue a quienes retienen en el día 30 de quienes abandonan.

Separar **configuración** de **activación** evita falsas mejoras. Completar el perfil o elegir un avatar aumenta la fricción sin entregar valor; crear el primer proyecto y generar el primer informe sí demuestra que el producto resolvió un problema real. Un buen hito de activación cumple dos condiciones: es observable en la telemetría de eventos y muestra una correlación clara con la retención posterior.

- ✗ **Contar eventos brutos en vez de usuarios distintos:** si un usuario crea cinco proyectos, la etapa 2 supera el 100 % respecto al paso 1.
- ✗ **Ignorar el orden temporal:** acreditar a un usuario que disparó la etapa 3 por una migración previa antes de completar el registro distorsiona la conversión real.
- ✓ **Anclar en usuarios únicos y progresión cronológica:** exigir que cada etapa ocurra en una fecha igual o posterior a la primera fecha válida de la etapa previa.

## Embudo secuencial estricto frente a embudo abierto

| Enfoque | Cómo cuenta cada etapa | Cuándo usarlo | Riesgo principal |
|---|---|---|---|
| **Embudo secuencial estricto** | Solo incluye usuarios que completaron todas las etapas previas en orden cronológico (`fecha_k >= fecha_k-1`) | Onboarding, checkout y flujos guiados paso a paso | Exige definir bien la primera marca temporal válida por etapa |
| **Embudo abierto** | Cuenta por separado usuarios distintos que dispararon cada evento en el periodo | Explorar adopción general de funciones no lineales | Oculta rutas rotas y saltos anómalos entre pantallas |

Para diagnosticar dónde intervenir primero, calcula siempre **dos tasas** por etapa:

- **Conversión desde el inicio** (`usuarios_etapa / usuarios_paso_1`): indica qué proporción de la cohorte llega hasta ese hito.
- **Conversión respecto al paso anterior** (`usuarios_etapa / usuarios_etapa_anterior`): aísla la fricción exacta de esa transición.

Imagina 1 000 registros: 650 completan la configuración (65 % paso a paso), 260 crean su primer informe (40 % paso a paso, 26 % total) y 130 invitan a un compañero (50 % paso a paso, 13 % total). Aunque el número final más bajo sea 13 %, el mayor cuello de botella relativo ocurre entre la configuración y el primer informe (caída del 60 %).

## Patrón reproducible en PostgreSQL

En PostgreSQL conviene estructurar el embudo en **CTEs encadenadas**: la primera extrae la primera fecha (`MIN(fecha)`) de la etapa 1 por usuario; cada CTE siguiente hace `JOIN` contra los eventos de la etapa posterior filtrando `e.fecha >= paso_anterior.t` y vuelve a tomar `MIN(e.fecha)`. Luego consolidas los conteos con `UNION ALL` y aplicas funciones de ventana (`FIRST_VALUE` y `LAG`) para calcular ambas tasas.

```sql
WITH paso1 AS (
  SELECT usuario_id, MIN(fecha) AS t1
  FROM eventos
  WHERE evento = 'registro'
  GROUP BY usuario_id
),
paso2 AS (
  SELECT p1.usuario_id, MIN(e.fecha) AS t2
  FROM paso1 p1
  JOIN eventos e
    ON e.usuario_id = p1.usuario_id
   AND e.evento = 'activacion'
   AND e.fecha >= p1.t1
  GROUP BY p1.usuario_id
)
SELECT
  (SELECT COUNT(*) FROM paso1) AS paso1_usuarios,
  (SELECT COUNT(*) FROM paso2) AS paso2_usuarios;
```

Cuida tres detalles técnicos de PostgreSQL: multiplica por `100.0` (no por `100`) para evitar división entera, protege cada denominador con `NULLIF(denominador, 0)` envuelto en `COALESCE(..., 0)` cuando una etapa queda en cero, y ordena explícitamente por el índice numérico de etapa.

:::callout[Cuidado con eventos repetidos y división por cero]{type="warning"}
En producción es habitual que un usuario dispare dos veces el mismo evento o que una cohorte nueva tenga cero usuarios en la última etapa. Usar `MIN(fecha)` por usuario y `NULLIF` garantiza tasas exactas sin romper el tablero.
:::
