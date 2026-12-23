---
title: Planificar y moderar pruebas de usabilidad
slug: pruebas-de-usabilidad
objective: Planificar pruebas de usabilidad moderadas y no moderadas con tareas realistas, moderar sin sesgar y elegir participantes y métricas.
minutes: 50
---

## Situación real

Cestia va a lanzar «Repetir pedido», una función para volver a comprar lo de la semana anterior en dos toques. Inés, la diseñadora, organizó una prueba rápida con compañeros de la oficina. Las tareas decían «pulsa en Mis pedidos y después en Repetir». Durante las sesiones, cuando alguien dudaba, ella señalaba la pantalla y explicaba. Todos completaron las tareas y la conclusión fue «funciona perfecto». Tras el lanzamiento, solo el 8 % de los clientes la usa. Inés quiere pruebas que predigan lo que pasará de verdad.

## El concepto

**Empezar por la pregunta.** Una prueba de usabilidad observa a personas reales intentando hacer tareas reales con un diseño. Antes de reclutar, se escribe qué se quiere aprender: por ejemplo, «¿encuentran y entienden la opción de repetir pedido sin ayuda?».

**Participantes.** Deben parecerse a los usuarios reales. Los compañeros de trabajo conocen el producto y el vocabulario interno. Un cuestionario de selección filtra por comportamiento, como haber comprado online en el último mes. Jakob Nielsen mostró en el año 2000 que cinco participantes por perfil suelen encontrar la mayoría de los problemas en una ronda, siempre que se hagan varias rondas iterativas. Para medir con precisión cifras como la tasa de éxito, hacen falta muestras mucho mayores.

**Tareas realistas.** Una tarea describe un objetivo y un contexto, no los pasos:

- Mal: «Pulsa en Mis pedidos y después en Repetir».
- Bien: «Quieres hacer la misma compra que la semana pasada para recibirla el sábado. Hazlo como lo harías en casa».

La tarea no debe usar las palabras de la interfaz, porque eso indica dónde pulsar.

**Pensar en voz alta y moderar sin sesgar.** Se pide al participante que diga lo que piensa mientras trabaja. Quien modera:

- **No ayuda ni explica.** Si le preguntan, devuelve la pregunta: «¿Qué crees que pasaría?».
- **Tolera el silencio:** las dudas son datos.
- **No valida:** evita «muy bien» o «perfecto».
- **Pregunta por lo observado** al final de la tarea: «Antes de pulsar, dudaste. ¿Qué buscabas?».

**Moderada o no moderada.**

| Tipo | Ventajas | Limitaciones | Cuándo usarla |
|---|---|---|---|
| Moderada (presencial o remota) | Permite profundizar y entender el porqué | Más cara y lenta | Conceptos nuevos y flujos complejos |
| No moderada (plataforma remota) | Rápida, barata, más participantes | Sin preguntas de seguimiento, más ruido | Tareas claras y comparación de versiones |

**Métricas.** Además de lo cualitativo, conviene medir:

- **Éxito en la tarea:** si la completa sin ayuda.
- **Tiempo en la tarea.**
- **Errores.**
- **Facilidad percibida** tras cada tarea, con la pregunta única de facilidad (*Single Ease Question*, de 1 a 7).
- **Usabilidad percibida global** al final, con el cuestionario SUS.

**Preparación.**

- **Sesión piloto** para detectar tareas confusas.
- **Consentimiento** para grabar.
- **Observadores** del equipo que toman notas en una plantilla común.
- **Puesta en común** breve al terminar cada día.

## Ejemplo trabajado

Inés repite la prueba de «Repetir pedido» con otro planteamiento.

1. **Pregunta.** ¿Encuentran y entienden «Repetir pedido» sin ayuda, y confían en lo que se va a cobrar?
2. **Participantes.** Seis clientes que compraron al menos dos veces en el último mes, reclutados con un cuestionario. Ninguno trabaja en Cestia.
3. **Tareas.** «Quieres la misma compra que la semana pasada, pero sin el pescado, para el sábado». Ninguna tarea menciona «Mis pedidos» ni «Repetir».
4. **Moderación.** Cuando un participante pregunta «¿esto se añade al carrito o compra directamente?», Inés responde «¿qué esperarías tú?». La respuesta revela el problema: temen que el pedido se cobre sin revisarlo.
5. **Métricas.** Solo 2 de 6 completan la tarea sin ayuda. La facilidad media percibida es de 3,2 sobre 7. Cuatro personas buscan la función en el carrito, no en «Mis pedidos».
6. **Ronda dos.** Se añade «Repetir un pedido anterior» en el carrito vacío y se aclara «Se añadirá al carrito para que lo revises». Cinco nuevos participantes: 5 de 5 completan la tarea, con una facilidad media de 6,1.

Tras el nuevo lanzamiento, el uso sube del 8 % al 27 % de los clientes recurrentes.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Probar con compañeros de trabajo | Conocen el producto | Participantes como los usuarios reales |
| Tareas con los pasos o las etiquetas | Se indica dónde pulsar | Objetivo y contexto, sin palabras de la interfaz |
| Ayudar o explicar durante la tarea | Oculta los problemas | Devolver la pregunta y tolerar el silencio |
| Validar con «muy bien» | Sesga el comportamiento | Mantener la neutralidad |
| Una sola ronda grande | Se gasta todo antes de corregir | Varias rondas pequeñas |
| Solo opiniones al final | Se pierde el comportamiento | Medir éxito, tiempo y facilidad |

## Criterio profesional

Quien investiga con criterio empieza por una pregunta clara, recluta a personas parecidas a los usuarios reales y escribe tareas con objetivo y contexto, sin dar pistas. Modera con neutralidad, deja que las dudas aparezcan y pregunta por lo observado. Elige entre pruebas moderadas y no moderadas según lo que necesita aprender, combina observación con métricas e itera en rondas pequeñas.

## Checklist

- [ ] Está escrita la pregunta de la prueba.
- [ ] Los participantes se parecen a los usuarios reales.
- [ ] Hay un cuestionario de selección.
- [ ] Las tareas describen objetivo y contexto.
- [ ] Las tareas no usan las palabras de la interfaz.
- [ ] Se ha hecho una sesión piloto.
- [ ] Se miden éxito, tiempo y facilidad percibida.
- [ ] Se planifican varias rondas pequeñas.

:::callout[Idea clave]{type="key"}
Prueba con personas como tus usuarios, tareas con objetivo y contexto y una moderación neutral. Cinco participantes por ronda bastan para encontrar los problemas principales si iteras.
:::
