---
title: Planificación de UX Research y control de sesgos
slug: planificacion-y-sesgos
objective: Planificar un estudio de UX Research eligiendo el método adecuado, preguntas falsables y controles contra sesgos.
minutes: 45
---

## Investigación generativa frente a evaluativa

Investigar sin definir qué decisión cambiará según el resultado produce informes que nadie lee. Antes de reclutar participantes, separa en qué fase está el equipo:

- **Investigación generativa (exploratoria):** se ejecuta cuando aún no está claro qué problema resolver ni cómo trabajan hoy las personas. Emplea entrevistas en profundidad, observación contextual y estudios de diario para detectar fricciones reales y oportunidades antes de diseñar pantallas.
- **Investigación evaluativa:** se aplica cuando ya existe un concepto, una taxonomía o un prototipo interactivo (por ejemplo, en Figma) o un producto en producción. Su propósito es comprobar si los usuarios completan tareas críticas sin errores ni ambigüedad, mediante pruebas de usabilidad, *tree testing* o experimentos cuantitativos.

Mezclar ambas fases en una misma sesión suele fallar: si enseñas tu prototipo al inicio de una entrevista exploratoria, contaminas el relato del usuario y pierdes la oportunidad de conocer su flujo real.

## El mapa actitudinal frente a conductual

El marco de Christian Rohrer (Nielsen Norman Group) clasifica los métodos de UX Research en dos ejes: **actitudinal frente a conductual** (lo que la gente dice frente a lo que hace) y **cualitativo frente a cuantitativo** (por qué ocurre frente a cuánto ocurre).

| Eje principal | Cualitativo (por qué / cómo corregir) | Cuantitativo (cuántos / cuánto) |
|---|---|---|
| **Actitudinal** (lo que dicen) | Entrevistas en profundidad, grupos focales, estudios de diario | Encuestas estructuradas, NPS, *card sorting* a escala |
| **Conductual** (lo que hacen) | Pruebas de usabilidad moderadas, observación en campo | Analítica de embudos, pruebas A/B, *tree testing*, *usability benchmarks* |

La regla operativa es estricta: las personas son malas prediciendo su comportamiento futuro y tienden a racionalizar sus decisiones pasadas. Usa métodos actitudinales para explorar motivación y lenguaje, pero valida siempre la facilidad de uso con **evidencia conductual**.

## Preguntas falsables y reclutamiento por comportamiento

Una **pregunta de investigación** define qué necesita averiguar el equipo para decidir; no es la pregunta literal que leerás al participante. Debe ser concreta y **falsable** (capaz de refutar la hipótesis del equipo):

- ✗ **Pregunta vaga o sesgada:** «¿Les gustaría a los clientes tener un panel inteligente de gastos?»
- ✓ **Pregunta falsable:** «¿Cómo detectan hoy los equipos financieros los cargos duplicados antes del cierre mensual y en qué paso se producen más errores?»

Al reclutar, redacta un **screener** (cuestionario filtro breve) basado en comportamientos recientes y contexto real («¿Cuántas facturas aprobaste en los últimos 30 días?»), nunca en preguntas de sí/no que delaten el perfil buscado ni solo en edad o género.

## Sesgos que invalidan un estudio

Tres sesgos frecuentes arruinan estudios incluso con presupuestos altos:

| Sesgo | Cómo aparece | Control práctico |
|---|---|---|
| **Confirmación** | Filtrar notas para rescatar solo frases que apoyan la idea del equipo | Redactar hipótesis y criterios de refutación antes de reclutar; registrar contraevidencia |
| **Cortesía** | El participante elogia el prototipo para no incomodar al diseñador | Separar autor y moderador, comparar dos alternativas y pedir tareas en vez de opiniones |
| **Muestreo** | Reclutar solo compañeros internos, voluntarios en redes o *power users* | Definir cuotas conductuales en el *screener* y excluir empleados o conocidos |

:::callout[Un plan de investigación cabe en una página]{type="key"}
Antes de agendar la primera sesión, acuerda por escrito cuatro elementos con producto e ingeniería: la decisión que informará el estudio, entre dos y cuatro preguntas falsables, el criterio conductual del *screener* y el método elegido. Si ninguna decisión cambiaría con los hallazgos, no ejecutes el estudio.
:::
