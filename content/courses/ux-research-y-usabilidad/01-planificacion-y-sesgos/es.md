---
title: Planificación de UX Research y control de sesgos
slug: planificacion-y-sesgos
objective: Planificar un estudio de UX Research eligiendo el método adecuado, preguntas falsables y controles contra sesgos.
minutes: 50
---

## Situación real

Aprobia vende un software para que las empresas aprueben facturas de proveedores. Hugo, el product manager, pide a Noelia, investigadora UX, «unas entrevistas para validar el nuevo panel de gastos». Lleva tres meses diseñándolo y está convencido de que funciona. El trimestre anterior hubo un estudio parecido: doce entrevistas con clientes elegidos por el equipo comercial, un informe de 40 páginas lleno de frases como «me encantaría tener algo así» y ninguna decisión tomada. Noelia sabe que, si repite ese planteamiento, obtendrá el mismo resultado: un estudio caro que solo confirma lo que el equipo ya creía.

## El concepto

**Empieza por la decisión.** Un estudio de investigación sirve para tomar una decisión mejor. Si ningún resultado posible cambiaría lo que el equipo va a hacer, el estudio sobra. Por eso el plan empieza con una frase: «Con este estudio decidiremos si…».

**Investigación generativa frente a evaluativa.**

- **La generativa (exploratoria)** se usa cuando aún no está claro qué problema resolver ni cómo trabajan hoy las personas. Emplea entrevistas en profundidad, observación en contexto y estudios de diario.
- **La evaluativa** se usa cuando ya existe un concepto, una navegación o un prototipo. Comprueba si las personas completan tareas críticas mediante pruebas de usabilidad, *tree testing* o experimentos.

Mezclar ambas en una sesión suele fallar: si enseñas el prototipo al principio de una entrevista exploratoria, contaminas el relato del participante.

**El mapa de métodos.** El marco de Christian Rohrer, publicado por Nielsen Norman Group, ordena los métodos en dos ejes: **actitudinal frente a conductual** (lo que la gente dice frente a lo que hace) y **cualitativo frente a cuantitativo** (por qué ocurre frente a cuánto ocurre).

| Eje | Cualitativo | Cuantitativo |
|---|---|---|
| Actitudinal (lo que dicen) | Entrevistas, estudios de diario | Encuestas, *card sorting* a escala |
| Conductual (lo que hacen) | Pruebas de usabilidad moderadas, observación | Analítica, pruebas A/B, *tree testing*, *benchmarks* |

Las personas predicen mal su comportamiento futuro y racionalizan el pasado. Usa los métodos actitudinales para entender motivación y lenguaje, pero valida la facilidad de uso con evidencia conductual.

**Preguntas falsables.** Una pregunta de investigación define qué necesita saber el equipo; no es la pregunta que se lee al participante. Debe poder refutar la hipótesis del equipo:

- **Vaga o sesgada:** «¿Les gustaría a los clientes un panel inteligente de gastos?».
- **Falsable:** «¿Cómo detectan hoy los equipos financieros los cargos duplicados antes del cierre mensual y en qué paso se producen más errores?».

**Reclutar por comportamiento.** El *screener* (cuestionario de filtro) pregunta por conductas recientes y contexto real («¿Cuántas facturas aprobaste en los últimos 30 días?»), no por opiniones ni solo por edad o cargo. Las preguntas de sí o no que delatan el perfil buscado invitan a mentir para entrar en el estudio.

**Tres sesgos que invalidan un estudio.**

| Sesgo | Cómo aparece | Control práctico |
|---|---|---|
| Confirmación | Rescatar solo las frases que apoyan la idea del equipo | Escribir la hipótesis y el criterio de refutación antes de reclutar |
| Cortesía | El participante elogia el prototipo para no incomodar | Separar autor y moderador, comparar alternativas, pedir tareas y no opiniones |
| Muestreo | Reclutar solo compañeros, voluntarios o usuarios expertos | Cuotas conductuales en el *screener* y excluir empleados y conocidos |

## Ejemplo trabajado

Noelia convierte el encargo de Hugo en un plan de una página.

1. **Decisión.** «Decidiremos si el panel de gastos entra en la hoja de ruta del próximo trimestre o si invertimos en reducir el tiempo de cierre mensual de otra forma».
2. **Hipótesis y refutación.** Hipótesis: los responsables financieros pierden más de dos horas por cierre buscando cargos duplicados. Se refuta si menos de la mitad de los participantes describe ese problema en su último cierre.
3. **Preguntas de investigación.** Cómo detectan hoy los duplicados; en qué paso se pierden más tiempo; qué herramientas usan fuera de Aprobia.
4. **Método.** Primero generativo: 6 entrevistas sobre el último cierre real. Después, solo si la hipótesis sobrevive, una prueba de usabilidad del panel.
5. **Reclutamiento.** Personas que hayan cerrado al menos un mes en los últimos 60 días y aprobado más de 50 facturas, de tres tamaños de empresa distintos. Se excluyen clientes elegidos por comercial.
6. **Controles.** Hugo observa, pero no modera; las notas registran también la contraevidencia.

Resultado: 4 de 6 participantes no buscan duplicados en el cierre, porque el banco ya los marca. Su mayor pérdida de tiempo está en perseguir aprobaciones pendientes. El equipo aparca el panel y se centra en los recordatorios de aprobación, que reducen el cierre en un día y medio.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Investigar sin una decisión | Informes que nadie usa | Empezar por «decidiremos si…» |
| Preguntas de validación sesgadas | Solo confirman | Preguntas falsables con criterio de refutación |
| Enseñar el prototipo en una entrevista exploratoria | Contamina el relato | Separar fases generativa y evaluativa |
| Fiarse de lo que la gente dice que hará | Predicen mal | Validar con evidencia conductual |
| Reclutar a quien comercial elige | Sesgo de muestreo | *Screener* por comportamiento |
| El autor modera su propio diseño | Sesgo de cortesía | Separar autor y moderador |

## Criterio profesional

Quien investiga con criterio no acepta un encargo de «validar» sin traducirlo antes a una decisión y a preguntas falsables. Elige el método según la fase del producto y según si necesita saber qué dicen o qué hacen las personas. Recluta por comportamiento, controla los sesgos desde el plan y acepta que un buen estudio puede demostrar que la idea favorita del equipo no era la prioridad.

## Checklist

- [ ] El plan nombra la decisión que informará.
- [ ] Hay una hipótesis con criterio de refutación.
- [ ] Las preguntas de investigación son falsables.
- [ ] El método encaja con la fase (generativa o evaluativa).
- [ ] La usabilidad se valida con evidencia conductual.
- [ ] El *screener* filtra por comportamiento reciente.
- [ ] El autor del diseño no modera.
- [ ] Se registra también la contraevidencia.

:::callout[Idea clave]{type="key"}
Un plan de investigación cabe en una página: la decisión, una hipótesis con criterio de refutación, preguntas falsables, el método y el criterio de reclutamiento. Si ningún resultado cambiaría la decisión, no hagas el estudio.
:::
