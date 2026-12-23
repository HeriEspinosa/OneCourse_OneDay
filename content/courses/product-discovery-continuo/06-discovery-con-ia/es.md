---
title: 'Discovery con IA: prototipos, síntesis y usuarios sintéticos'
slug: discovery-con-ia
objective: Evaluar dónde la IA acelera el discovery, como en prototipos y síntesis, y dónde lo pone en riesgo, como con los usuarios sintéticos.
minutes: 50
---

## Situación real

El trío de Facturia explora un asistente que redacte con IA los recordatorios de cobro. En una semana llegan tres propuestas. Alguien ha encargado una «encuesta» a 200 usuarios sintéticos generados por IA: el 85 % dice que lo usaría. Otra persona ha construido en una tarde un prototipo funcional con una herramienta de IA y quiere pasarlo a producción «porque ya funciona». Y el equipo empieza a pedir a un asistente que resuma las entrevistas para no tener que verlas. Marta, la product manager, ve que la IA puede acelerar mucho el discovery, pero también saltárselo.

## El concepto

La IA cambia el coste de varias actividades de discovery. La pregunta no es si usarla, sino **para qué** y con qué controles.

**Dónde acelera.**

- **Prototipos.** Las herramientas de prototipado con IA generan en horas interfaces que antes costaban días. Esto permite comparar varias soluciones con usuarios reales en lugar de apostar por una.
- **Síntesis.** Transcribir, etiquetar y proponer un primer borrador de la ficha de entrevista ahorra horas al trío.
- **Preparación.** Redactar guiones de entrevista, listar supuestos posibles o generar variantes de un mensaje para probar.

**Dónde pone en riesgo.**

- **Usuarios sintéticos.** Son perfiles generados por IA que «responden» como si fueran clientes. El Nielsen Norman Group los comparó con estudios reales: sus respuestas son superficiales, idealizan el comportamiento y repiten la respuesta más común, perdiendo la variedad de casos poco frecuentes. Pueden servir para preparar un guion, nunca como evidencia. El NN/g lo resume así: la investigación de usuarios necesita usuarios reales.
- **Prototipo que «ya funciona».** Que algo sea barato de construir no significa que alguien lo necesite. Un prototipo de alta fidelidad hecho con IA sigue siendo una prueba, no un producto: no está diseñado para la seguridad, el mantenimiento ni la escala.
- **Síntesis sin revisión.** Los resúmenes automáticos pueden inventar o deformar citas y suavizar los matices. Si el trío deja de asistir a las entrevistas y solo lee resúmenes, pierde el contacto directo que da sentido al hábito.
- **Privacidad.** Grabar y procesar entrevistas exige consentimiento. Los datos de clientes no deben llevarse a herramientas que la empresa no haya aprobado.

**Discovery de funcionalidades con IA.** Cuando la solución es en sí misma una función de IA, aparecen supuestos propios:

| Categoría | Supuesto típico |
|---|---|
| Deseabilidad | Los usuarios confían lo suficiente para usar el resultado |
| Usabilidad | Entienden cuándo revisar y cómo corregir |
| Factibilidad | El modelo acierta lo bastante en casos reales |
| Viabilidad | El coste por uso cabe en el precio |
| Ética | Los errores no causan daño y el usuario no delega en exceso |

Antes de entrenar o integrar un modelo, un **Mago de Oz** permite probar la deseabilidad con personas detrás. Para la factibilidad, se construye un **conjunto de evaluación** con casos reales y se mide la calidad del modelo antes de lanzarlo.

## Ejemplo trabajado

Marta ordena las tres propuestas.

1. **Usuarios sintéticos.** El 85 % sintético no cuenta como evidencia. Se usa solo para inspirar preguntas de entrevista.
2. **Prototipo con IA.** El prototipo de una tarde se prueba con seis usuarios reales. Aparece un supuesto no previsto: los usuarios quieren aprobar cada mensaje antes de enviarlo, porque temen el tono que pueda usar con sus clientes. El diseño cambia: borrador más aprobación, no envío automático.
3. **Mago de Oz.** Durante dos semanas, el equipo de soporte redacta los recordatorios «como si fueran de la IA». El 55 % se envía sin cambios, por encima del 50 % acordado.
4. **Síntesis revisada.** Un asistente transcribe las entrevistas y propone las fichas. Álex, el diseñador, compara las citas con las grabaciones: 2 de 18 estaban deformadas. Desde entonces, cada cita se verifica antes de pasar a la ficha, y una persona del trío asiste a cada entrevista.
5. **Factibilidad y coste.** Se construye un conjunto de 50 casos reales de facturas vencidas para evaluar los borradores del modelo. Además, se calcula el coste por recordatorio frente al precio del plan.

La IA ahorra semanas en prototipos y síntesis, pero las decisiones se apoyan en el comportamiento de clientes reales.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Usuarios sintéticos como evidencia | Respuestas superficiales e idealizadas | Usarlos solo para preparar |
| Pasar un prototipo de IA a producción | No está hecho para seguridad ni escala | Tratarlo como una prueba |
| Confiar en resúmenes sin revisar | Citas inventadas o deformadas | Verificar contra la fuente |
| Dejar de asistir a entrevistas | Se pierde el contacto directo | El trío sigue entrevistando |
| Subir datos a herramientas no aprobadas | Riesgo de privacidad | Consentimiento y herramientas aprobadas |
| Integrar un modelo sin evaluarlo | Errores en casos reales | Mago de Oz y conjunto de evaluación |

## Criterio profesional

Un buen trío usa la IA para abaratar lo que es caro, como prototipar y sintetizar, sin dejar de hablar con clientes reales. No acepta respuestas sintéticas como evidencia ni confunde un prototipo con un producto. Verifica lo que la IA resume, protege los datos de los clientes y, cuando la solución es de IA, prueba la confianza, la calidad y el coste antes de lanzarla.

## Checklist

- [ ] La IA se usa para prototipar y sintetizar, no para sustituir a clientes.
- [ ] Los usuarios sintéticos no cuentan como evidencia.
- [ ] Los prototipos con IA se tratan como pruebas.
- [ ] Las citas resumidas se verifican contra la fuente.
- [ ] El trío sigue asistiendo a las entrevistas.
- [ ] Hay consentimiento y herramientas aprobadas.
- [ ] Las funciones de IA se prueban con Mago de Oz.
- [ ] Hay un conjunto de evaluación con casos reales.

:::callout[Idea clave]{type="key"}
Usa la IA para que el discovery sea más rápido, no para saltártelo: prototipa y sintetiza con IA, pero decide con el comportamiento de clientes reales.
:::
