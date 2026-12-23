---
title: Capa semántica y métricas gobernadas
slug: capa-semantica-y-metricas
objective: Definir métricas una sola vez en una capa semántica con entidades, dimensiones y medidas para que BI y agentes de IA calculen las mismas cifras.
minutes: 50
---

## Situación real

Irene es responsable de *analytics* en un *marketplace* de artesanía. En la reunión trimestral, cuatro equipos presentaron cuatro cifras de «ingresos»: marketing incluía los pedidos cancelados, finanzas restaba las comisiones de pago, operaciones contaba solo los pedidos enviados y el panel de dirección usaba el IVA incluido. Ninguna cifra era falsa; cada una respondía a una definición distinta escrita en una herramienta distinta.

Para empeorarlo, la empresa acababa de conectar un asistente de IA a la base de datos para responder preguntas en lenguaje natural. El asistente generaba su propio SQL y daba una quinta cifra. Irene tenía que conseguir que «ingresos» significara lo mismo en todas partes, también para la IA.

## El concepto

### Qué es una capa semántica

Una **capa semántica** define las métricas de negocio **una sola vez**, como código versionado junto a los modelos, y las expone a todas las herramientas que las consumen: paneles de BI, hojas de cálculo, APIs y agentes de IA. Quien pide «ingresos netos por canal en marzo» no escribe SQL; la capa genera la consulta correcta a partir de la definición.

En el ecosistema dbt, esa capa es la **dbt Semantic Layer**, impulsada por **MetricFlow**. dbt Labs publicó MetricFlow con licencia **Apache 2.0** en octubre de 2025 y lo propuso como implementación de referencia de **Open Semantic Interchange (OSI)**, una iniciativa para que distintas plataformas compartan definiciones de métricas.

### Los bloques de construcción

Un **modelo semántico** describe un modelo de dbt (normalmente un *mart*) con tres tipos de elementos:

| Elemento | Qué es | Ejemplo |
|---|---|---|
| **Entidades** | Claves que permiten unir modelos semánticos | `pedido` (primaria), `cliente` (foránea) |
| **Dimensiones** | Atributos por los que se agrupa o filtra | `fecha_pedido` (temporal), `canal` (categórica) |
| **Medidas** | Agregaciones sobre columnas | `SUM(importe_neto)`, `COUNT(pedido_id)` |

Sobre las medidas se definen **métricas** de varios tipos: **simples** (una medida), **de razón** (una métrica entre otra), **acumuladas** (suma en una ventana temporal), **derivadas** (expresiones sobre otras métricas) y **de conversión** (proporción de entidades que pasan de un evento a otro).

```yaml
semantic_models:
  - name: pedidos
    model: ref('fct_pedidos')
    defaults:
      agg_time_dimension: fecha_pedido
    entities:
      - { name: pedido, type: primary, expr: pedido_id }
      - { name: cliente, type: foreign, expr: cliente_id }
    dimensions:
      - name: fecha_pedido
        type: time
        type_params: { time_granularity: day }
      - { name: canal, type: categorical }
    measures:
      - { name: importe_neto, agg: sum, expr: importe_neto }
      - { name: pedidos, agg: count, expr: pedido_id }

metrics:
  - name: ingresos_netos
    type: simple
    type_params: { measure: importe_neto }
  - name: numero_pedidos
    type: simple
    type_params: { measure: pedidos }
  - name: ticket_medio
    type: ratio
    type_params: { numerator: ingresos_netos, denominator: numero_pedidos }
```

La sintaxis YAML ha evolucionado entre versiones de dbt; lo que importa es el modelo mental: entidades para unir, dimensiones para cortar y medidas para agregar.

### Por qué las razones se definen como razones

Una métrica de razón se calcula sumando numerador y denominador al grano pedido y dividiendo al final. Si cada herramienta promedia tickets medios ya calculados, cada una obtiene un resultado distinto según cómo agrupe. Definida en la capa semántica, la razón es correcta por construcción en cualquier corte.

## Ejemplo trabajado

Irene reunió a los cuatro equipos y escribió las definiciones en una tabla antes de tocar YAML. Acordaron tres métricas distintas, con nombres distintos: `ventas_brutas` (pedidos confirmados, IVA incluido), `ingresos_netos` (sin IVA, sin cancelados ni devoluciones) e `ingresos_tras_comisiones` (ingresos netos menos comisiones de pago). El conflicto no era técnico: eran tres preguntas legítimas con el mismo nombre.

Modeló `fct_pedidos` como modelo semántico y definió las tres métricas, más `ticket_medio` como razón y `clientes_recurrentes` como métrica de conversión entre primera y segunda compra. Cada métrica llevaba descripción y responsable.

El panel de dirección y la hoja de cálculo de finanzas pasaron a leer de la capa semántica. El asistente de IA dejó de generar SQL libre y empezó a consultar las métricas por nombre: cuando le preguntaron por los «ingresos de marzo», respondió con `ingresos_netos` y citó la definición. En la siguiente reunión trimestral hubo una cifra por métrica, y las diferencias entre ellas se explicaban solas.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Definir la misma métrica en cada herramienta de BI | Cifras distintas con el mismo nombre | Una definición en la capa semántica |
| Forzar una única métrica cuando hay varias preguntas | Discusiones que no se resuelven | Varias métricas con nombres y descripciones claras |
| Promediar razones ya calculadas | Resultados que cambian según el corte | Métricas de razón calculadas en la capa |
| Dejar que la IA genere SQL libre sobre las tablas | Respuestas plausibles pero inconsistentes | Que consulte métricas gobernadas por nombre |
| Métricas sin responsable ni descripción | Nadie sabe qué incluyen | Descripción, responsable y revisión en *pull request* |

## Criterio profesional

Las métricas son acuerdos de negocio antes que código. Resuelve primero la definición con los equipos implicados; después escríbela una vez y haz que todas las herramientas la usen. Si dos equipos necesitan cifras distintas, dales dos métricas con nombres distintos en lugar de obligar a uno a ceder.

Trata las métricas como una API: cambios revisados, descripciones claras y avisos antes de modificar una definición que otros usan. Con agentes de IA consultando datos, una capa semántica gobernada es la diferencia entre respuestas fiables y respuestas que solo suenan bien.

## Checklist

- [ ] Cada métrica clave tiene una única definición versionada.
- [ ] Los modelos semánticos declaran entidades, dimensiones y medidas.
- [ ] Las razones se definen como métricas de razón.
- [ ] Cada métrica tiene descripción y responsable.
- [ ] BI, hojas de cálculo y agentes de IA consultan la capa semántica.
- [ ] Los cambios de definición se revisan y se comunican.

:::callout[Idea clave]{type="key"}
Una capa semántica escribe cada métrica una vez y la sirve igual a paneles, hojas de cálculo y agentes de IA. Entidades para unir, dimensiones para cortar y medidas para agregar: así «ingresos» significa lo mismo para todo el mundo.
:::
