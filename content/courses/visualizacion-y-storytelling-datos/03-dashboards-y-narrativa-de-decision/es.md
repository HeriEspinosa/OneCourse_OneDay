---
title: Dashboards accionables y narrativa de decisión
slug: dashboards-y-narrativa-de-decision
objective: Rediseñar un dashboard directivo con métricas accionables, jerarquía visual y titulares orientados a hallazgos y decisiones.
minutes: 50
---

## Situación real

Cada lunes, el comité directivo de una empresa SaaS dedica 45 minutos a un dashboard de 22 gráficos. Abre con dos tarjetas enormes, «148 200 usuarios registrados» y «1,4 M de visitas», que siempre suben. Mientras tanto, el churn de ingresos de los clientes Enterprise lleva un trimestre creciendo y aparece en el gráfico número 17, debajo del pliegue. Finanzas y Customer Success además calculan el churn de forma distinta, así que cuando alguien lo menciona la reunión se convierte en una discusión sobre qué número es el bueno. La COO te pide un tablero que lleve a decisiones.

## El concepto

**Métricas vanidosas frente a accionables.** Una métrica vanidosa (registros acumulados, visitas, descargas) casi siempre sube y no indica qué hacer. Una métrica **accionable** está normalizada (tasa, ratio, por cliente), se compara con una referencia (objetivo, periodo anterior) y está conectada con una palanca que alguien controla: MRR neto frente al objetivo, retención a 30 días, conversión cualificada, churn de ingresos. Un acumulado nunca baja si los valores son positivos, así que esconde los cambios de ritmo.

**Una definición por métrica.** Cada KPI necesita una definición escrita, una fuente y una fecha de corte visibles. El churn por ingresos y el churn por número de cuentas responden preguntas distintas: si los clientes que se van son los grandes, el primero se dispara y el segundo apenas se mueve. Elegir uno como principal y explicar la diferencia evita discutir números en lugar de decidir.

**Jerarquía en pirámide invertida.** Un dashboard ejecutivo se lee de arriba abajo y de lo general a lo particular:

1. **Fila superior:** 3–5 KPIs con valor, referencia y tendencia breve. Responde «¿vamos bien?».
2. **Zona central:** el diagnóstico de lo que se ha desviado, con el gráfico que muestra la causa principal. Responde «¿por qué?».
3. **Detalle bajo demanda:** tablas por cuenta, filtros y desgloses, en otra pestaña o al hacer clic. Responde «¿dónde exactamente?».

Las personas escanean una pantalla siguiendo un patrón en F o en Z: lo más importante va arriba a la izquierda. Todo lo que no ayuda a decidir sale de la vista principal.

**Del dato a la decisión.** Un dashboard cuenta una historia mínima: qué ha pasado, por qué y qué proponemos. Los títulos de cada sección son **titulares de hallazgo** («El churn Enterprise casi se duplicó: el 62 % son cuentas con onboarding de más de 30 días»), no etiquetas («Churn Q4»). Las líneas de objetivo y las anotaciones dan el contexto donde se necesita. La reunión termina con una recomendación con responsable, plazo y métrica de seguimiento.

**Accesible para quien lo usa.** El estado de cada KPI no puede depender solo del color: icono más texto («En riesgo»), contraste suficiente y una vista que se lea en el dispositivo real de la audiencia, a menudo una tableta.

## Ejemplo trabajado

Rediseño del tablero del lunes en cinco pasos:

1. **Inventario:** se listan los 22 gráficos y, para cada uno, qué decisión apoya. Quince no apoyan ninguna: pasan al anexo o desaparecen.
2. **KPIs:** fila superior con MRR neto (96 % del objetivo), retención a 30 días (88 %, −2 p. p.), conversión cualificada (4,1 %) y churn de ingresos Enterprise (3,4 % frente a meta del 2 %), este último con estado «En riesgo».
3. **Definición:** el churn principal es el de ingresos; un subtítulo indica fuente, fecha de corte y que el churn por cuentas es del 1,1 % porque se van las cuentas más grandes.
4. **Diagnóstico:** barras horizontales ordenadas por motivo de baja, en gris salvo «onboarding de más de 30 días» (62 %) en color de acento. Titular de hallazgo y línea discontinua en la meta.
5. **Objeciones previstas:** en el anexo, el mismo trimestre de los tres años anteriores (1,7–1,9 %) para descartar estacionalidad, y la comparación por cohortes con el tamaño de cada grupo.

La recomendación final: dos especialistas de onboarding para bajar la puesta en marcha a menos de 14 días, objetivo de churn por debajo del 2 % en marzo y revisión semanal.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Corrección |
|---|---|---|
| Métricas vanidosas en la primera fila | El riesgo real queda fuera de la vista | KPIs normalizados con referencia |
| Un gráfico por cada departamento | Sobrecarga y ningún foco | Solo lo que apoya una decisión |
| Dos definiciones del mismo KPI | La reunión discute números | Una definición documentada en el gráfico |
| Títulos descriptivos («Churn Q4») | El comité adivina la conclusión | Titulares de hallazgo |
| Semáforos rojo-verde sin texto | Ilegibles con daltonismo | Icono, texto y paleta accesible |
| Cerrar con «hay que seguir analizando» | No hay decisión ni responsable | Acción, responsable, plazo y métrica |

## Criterio profesional

Diseña el dashboard a partir de las decisiones que la audiencia toma de forma recurrente, no de los datos disponibles. Si no puedes nombrar la decisión que apoya un gráfico, no va en la vista principal.

Prepara las objeciones previsibles: estacionalidad, tamaño de la muestra, definición de la métrica. Llevarlas resueltas en el anexo convierte una discusión en una confirmación. Explorar datos en directo delante del comité consume el tiempo de decisión.

Mide el éxito del tablero por las decisiones que provoca y el tiempo que ahorra, no por el número de gráficos. Revisa cada trimestre qué widgets nadie usa y retíralos: un dashboard que crece sin poda vuelve a ser el de 22 gráficos.

## Checklist

- Cada gráfico de la vista principal apoya una decisión concreta.
- La fila superior tiene 3–5 KPIs con referencia, variación y tendencia.
- Cada KPI tiene definición, fuente y fecha de corte visibles.
- El diagnóstico usa un gráfico honesto con la causa principal destacada.
- Los títulos son titulares de hallazgo, con objetivo y anotaciones.
- El estado no depende solo del color y la vista se lee en el dispositivo real.
- Las objeciones previsibles están respondidas en el anexo.
- La presentación termina con acción, responsable, plazo y métrica.

:::callout[Idea clave]{type="key"}
Un dashboard ejecutivo no muestra todo lo que sabes: muestra lo que hay que decidir. KPIs accionables arriba, diagnóstico honesto en el centro, detalle bajo demanda y un cierre con dueño y fecha.
:::
