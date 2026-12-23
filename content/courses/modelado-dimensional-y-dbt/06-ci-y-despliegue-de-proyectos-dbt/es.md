---
title: CI y despliegue de proyectos dbt
slug: ci-y-despliegue-de-proyectos-dbt
objective: Diseñar la CI y el despliegue de un proyecto dbt con entornos separados, ejecución por estado, publicación auditada y cambios versionados.
minutes: 50
---

## Situación real

Teo dirige la plataforma de datos de un banco digital con 600 modelos de dbt. Cada *pull request* ejecutaba el proyecto entero en un esquema de pruebas: 70 minutos y un coste de *warehouse* que ya superaba al de producción. Para ahorrar, el equipo empezó a fusionar «cambios pequeños» sin CI. Uno de ellos renombró una columna de `fct_movimientos` y, a la mañana siguiente, el panel de riesgo que revisaba el consejo estaba vacío.

El problema tenía dos caras. Probar todo en cada cambio era demasiado caro, y no probar era demasiado arriesgado. Además, producción se construía directamente sobre las tablas que leían los paneles, así que cualquier fallo a mitad de ejecución dejaba datos a medias a la vista de todos.

## El concepto

### Entornos separados

Un proyecto dbt profesional tiene al menos tres entornos con esquemas distintos: **desarrollo** (uno por persona), **CI** (uno por *pull request*, efímero) y **producción**. `ref()` resuelve cada modelo al esquema del entorno, así que el mismo código se ejecuta en los tres sin cambios. Nadie construye en producción desde su portátil.

### CI por estado: solo lo que cambió

dbt guarda en `manifest.json` una foto del proyecto. Comparando el manifiesto del *pull request* con el de producción, la CI puede ejecutar solo los modelos modificados y sus dependientes, y leer el resto directamente de producción:

```bash
dbt build --select state:modified+ --defer --state ./prod-artifacts
```

- **`state:modified+`** selecciona los modelos cambiados y todo lo que depende de ellos.
- **`--defer`** hace que las referencias a modelos no seleccionados apunten a producción en lugar de reconstruirlos.
- **`dbt clone`** copia objetos de producción al esquema de CI sin recalcularlos, cuando el *warehouse* lo permite.

En septiembre de 2026 alcanzó la disponibilidad general **dbt State**, que lleva esta idea a la orquestación: comprueba los metadatos del *warehouse* y el SQL de cada modelo, y decide en cada ejecución si construye, omite, clona o difiere cada nodo.

### Publicar solo lo que pasó las pruebas

Construir directamente sobre las tablas que leen los paneles expone datos a medias si algo falla. El patrón **escribir, auditar y publicar** (*write-audit-publish*) construye primero en un esquema intermedio, ejecuta las pruebas y solo entonces publica, por ejemplo intercambiando esquemas o vistas. Con `dbt build`, una prueba crítica que falla detiene a los hijos; con publicación auditada, además, los consumidores nunca ven la versión rota.

### Cambios incompatibles con versiones

Renombrar o borrar una columna de un modelo público rompe a sus consumidores. Con **versiones de modelo**, se publica `v2` junto a `v1`, se marca `v1` con una fecha de retirada (`deprecation_date`) y se avisa a los consumidores, que migran a su ritmo antes de esa fecha. Los contratos hacen que la CI detecte el cambio incompatible antes de fusionar.

### Frescura y alertas

`dbt source freshness` comprueba que las fuentes se han cargado a tiempo. Una tabla perfecta construida sobre datos de hace tres días es un error silencioso: la frescura convierte ese retraso en una alerta con responsable.

## Ejemplo trabajado

Teo empezó por la CI. Guardó los artefactos de cada ejecución de producción y cambió el paso de CI por `dbt build --select state:modified+ --defer`. Un *pull request* típico pasó de 70 minutos a 6 y de 600 modelos a una media de 14. La regla nueva fue sencilla: ningún cambio se fusiona sin CI, porque la CI ya era barata.

Después declaró públicos y con contrato los doce modelos que alimentaban paneles regulatorios. Cuando un analista volvió a renombrar una columna de `fct_movimientos`, la CI falló con un error de contrato. La solución fue publicar `fct_movimientos` v2, mantener la v1 durante 60 días con fecha de retirada y avisar al equipo de riesgo.

Por último, cambió producción a escribir, auditar y publicar: los modelos se construyen en un esquema temporal, `dbt build` ejecuta las pruebas y un paso final intercambia las vistas públicas. Un mes después, una prueba de unicidad falló a las 5:40 por una carga duplicada del sistema de tarjetas; los paneles siguieron mostrando los datos del día anterior y el equipo lo resolvió antes de que nadie abriera el panel.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Ejecutar el proyecto entero en cada *pull request* | CI lenta y cara que el equipo evita | `state:modified+` con `--defer` |
| Fusionar sin CI los cambios «pequeños» | Cambios incompatibles en producción | CI obligatoria y barata |
| Construir sobre las tablas que leen los paneles | Datos a medias visibles si algo falla | Escribir, auditar y publicar |
| Renombrar columnas de modelos públicos | Paneles y consumidores rotos | Versiones con fecha de retirada |
| No comprobar la frescura de las fuentes | Datos antiguos presentados como actuales | `dbt source freshness` con alertas |

## Criterio profesional

Una CI que el equipo considera cara acaba saltándose. Haz que probar sea barato y entonces podrás exigirlo siempre. La ejecución por estado no es una optimización opcional en proyectos grandes: es lo que hace posible probar cada cambio.

Protege a los consumidores como si fueran clientes de una API: contratos, versiones, fechas de retirada y publicación solo de lo que ha pasado las pruebas. El mejor incidente de datos es el que se resuelve antes de que nadie abra el panel.

## Checklist

- [ ] Desarrollo, CI y producción usan esquemas separados.
- [ ] La CI ejecuta solo lo modificado y sus dependientes, con `--defer`.
- [ ] Guardo los artefactos de producción para comparar el estado.
- [ ] Producción construye, prueba y después publica.
- [ ] Los modelos públicos tienen contrato y versiones.
- [ ] Las fuentes críticas tienen comprobación de frescura.
- [ ] Ningún cambio se fusiona sin CI.

:::callout[Idea clave]{type="key"}
Probar solo lo que cambia hace la CI barata y, por tanto, obligatoria. Publicar solo lo que pasó las pruebas y versionar los cambios incompatibles protege a los consumidores: los errores se quedan en la CI o en un esquema intermedio, no en el panel del consejo.
:::
