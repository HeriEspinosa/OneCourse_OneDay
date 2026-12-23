---
title: Memos de decisión y escritura asíncrona
slug: memos-de-decision-y-asincronia
objective: Redactar memos de decisión de 1 a 6 páginas con opciones comparadas, trade-offs, riesgos y responsables para operar en asíncrono.
minutes: 50
---

## Situación real

Tomás lidera ingeniería en Pagalia, una *fintech* con equipos en Madrid, Bogotá y Ciudad de México. Hay que decidir si cambiar de proveedor de pagos. Llevan seis semanas de reuniones: cada una empieza con 20 diapositivas, alguien pregunta por un dato que no está, se acuerda «estudiarlo más» y se convoca otra reunión que no cuadra con tres zonas horarias. Nadie sabe quién decide. Mientras tanto, el proveedor actual sube su comisión un 0,3 % y el coste acumulado del retraso ya supera los 40 000 €.

## El concepto

**Prosa frente a diapositivas.** Las viñetas sueltas permiten esconder saltos lógicos tras frases telegráficas y una exposición oral improvisada. La escritura narrativa —popularizada por los memos de 1 y 6 páginas de Amazon y habitual en ingeniería con RFC (*Request for Comments*) y ADR (*Architecture Decision Records*)— obliga a escribir oraciones completas: cada causa, supuesto y coste queda a la vista antes de ocupar el tiempo del comité. Además, un documento funciona en asíncrono: cada persona lo lee y comenta en su zona horaria.

**Extensión según el riesgo.** Las decisiones reversibles («puertas de doble sentido») merecen un memo de una página y una decisión rápida. Las costosas o difíciles de revertir («puertas de un solo sentido») merecen hasta seis páginas, con los anexos aparte.

**Anatomía de un memo de decisión.**

| Bloque | Qué resuelve | Fallo frecuente |
|---|---|---|
| Cabecera | Decisión exacta, fecha límite y roles: **una sola persona que decide**, autor, consultados e informados | Nadie con la última palabra |
| Contexto y objetivo | Hechos verificados, métrica afectada y coste de no actuar | Historial largo sin coste de la inacción |
| Opciones y *trade-offs* | Comparativa honesta que incluye **no hacer nada** | Opciones de paja para forzar la elegida |
| Recomendación y plan | Opción elegida, por qué gana, presupuesto, hitos y responsable | «Proponemos analizarlo» sin dueño ni fechas |
| Riesgos y mitigaciones | Modos de fallo, señal temprana y plan de vuelta atrás | Riesgos minimizados o sin mitigación |
| Preguntas abiertas y anexos | Dudas concretas y datos de detalle fuera del cuerpo | Hojas de cálculo pegadas en el texto |

**Marcos de roles.** Esquemas como **DACI** (*Driver, Approver, Contributors, Informed*) o **RAPID** separan a quienes aportan de quien decide. La consulta es amplia; la decisión, de una persona nombrada en la cabecera.

**Sin palabras comadreja.** «Mejorar significativamente», «casi todos los clientes» o «muy pronto» crean un acuerdo aparente que estalla en la ejecución. Se sustituyen por cifras, rangos, línea base y fechas.

**El ciclo asíncrono.** El memo se comparte 24–48 horas antes con comentarios en los márgenes, o se dedican los primeros 10–15 minutos de la reunión a **leer en silencio**. La reunión se usa solo para los desacuerdos reales y termina con una decisión registrada.

## Ejemplo trabajado

Tomás cambia el método. Escribe un memo de cuatro páginas, porque migrar el proveedor de pagos es una puerta de un solo sentido:

- **Cabecera:** «Decisión: elegir proveedor de pagos para 2027. Decide: directora financiera. Fecha límite: 15 de marzo. Consultados: ingeniería, riesgos, atención al cliente».
- **Contexto:** la comisión actual subirá del 1,4 % al 1,7 %, unos 380 000 € más al año con el volumen previsto.
- **Opciones:** quedarse y negociar; migrar al proveedor A; migrar al proveedor B. Cada una con coste, plazo, riesgo y lo que se sacrifica.
- **Recomendación:** proveedor A. Ahorra 290 000 € al año, pero obliga a rehacer la conciliación (10 semanas) y pierde un método de pago local en Colombia hasta el segundo trimestre.
- **Riesgos:** caída de la tasa de autorización durante la migración; mitigación con migración por país y vuelta atrás en 24 horas si baja más de un punto.
- **Preguntas abiertas:** dos, concretas, para riesgos y para atención al cliente.

Lo comparte un martes. Hasta el jueves recibe 31 comentarios; resuelve 26 por escrito. La reunión del viernes dura 25 minutos, se dedica a los cinco desacuerdos restantes y la directora financiera decide en la sala. La decisión queda registrada en el propio documento.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Enviar el memo diez minutos antes y resumirlo en voz alta | Nadie llega preparado | Compartirlo 24–48 h antes o leer en silencio al inicio |
| Comparar la opción preferida con dos inviables | Destruye la confianza en el análisis | Opciones reales, incluida no hacer nada |
| No nombrar a quien decide | Debate perpetuo | Una persona en la cabecera |
| Seis páginas para una decisión reversible | Lentitud innecesaria | Una página y decidir rápido |
| Ocultar lo que se sacrifica | La sorpresa llega en la ejecución | Escribir el *trade-off* de forma explícita |
| Usar adjetivos en lugar de cifras | Acuerdos aparentes | Línea base, objetivo y fecha |

## Criterio profesional

Quien escribe bien un memo no busca convencer a cualquier precio, sino permitir que otra persona decida bien sin estar en la sala. Ajusta la extensión a la reversibilidad, presenta las opciones con honestidad y escribe lo que la recomendación sacrifica, porque esa franqueza es lo que da credibilidad al resto. Nombra a una sola persona que decide antes de circular el documento. Usa los comentarios escritos para resolver lo resoluble y reserva la reunión para los desacuerdos reales. Y deja la decisión registrada en el mismo documento, para que dentro de un año alguien entienda por qué se eligió así.

## Checklist

- [ ] La cabecera indica la decisión, la fecha límite y una sola persona que decide.
- [ ] La extensión corresponde a la reversibilidad de la decisión.
- [ ] El contexto incluye el coste de no actuar.
- [ ] Hay opciones reales, incluida no hacer nada, con sus *trade-offs*.
- [ ] La recomendación tiene presupuesto, hitos y responsable.
- [ ] Cada riesgo tiene una señal temprana y una mitigación.
- [ ] No hay palabras comadreja: todo se expresa con cifras y fechas.
- [ ] El memo se comparte antes y la decisión queda registrada en él.

:::callout[Idea clave]{type="key"}
Un buen memo de decisión permite decidir sin depender de quien presenta. Nombra a una sola persona que decide, compara opciones reales con sus *trade-offs*, ajusta la extensión a la reversibilidad y reserva la reunión para los desacuerdos.
:::
