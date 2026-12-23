---
title: Elegir la fidelidad del prototipo según la incertidumbre
slug: elegir-la-fidelidad
objective: Seleccionar la fidelidad de prototipo adecuada para reducir incertidumbre de flujo, comprensión, estética o interacción compleja.
minutes: 50
---

## Situación real

Inés es diseñadora de producto en Cestia, un supermercado online. Debe rediseñar el paso en que el cliente elige la franja de entrega y decide qué hacer si falta un producto. La última vez, el equipo pasó tres semanas puliendo en Figma 40 pantallas de alta fidelidad. En la primera prueba con usuarios se vio que el orden de los pasos no tenía sentido: los clientes querían saber las franjas disponibles antes de llenar el carrito. Nadie quiso tirar tanto trabajo y se lanzó con parches. Inés quiere elegir mejor cuánto invertir en cada prototipo.

## El concepto

**Prototipar para responder una pregunta.** Un prototipo no es un borrador bonito de la versión final: es un **experimento barato** para comprobar una hipótesis antes de invertir semanas de ingeniería. Demasiada fidelidad al principio provoca dos fallos:

- **Coste hundido:** el equipo defiende un diseño defectuoso porque tardó días en pulirlo.
- **Feedback desviado:** usuarios y stakeholders comentan colores y bordes cuando el orden de los pasos ni siquiera funciona.

Demasiada poca fidelidad también falla: un boceto en papel nunca revelará si el contraste falla en un móvil o si un filtro es torpe con la latencia real.

**Matriz de incertidumbre frente a fidelidad.** Primero se identifica la incertidumbre más arriesgada; después se elige el nivel mínimo que da evidencia fiable:

| Incertidumbre principal | Artefacto | Qué valida bien | Qué no valida |
|---|---|---|---|
| Flujo y modelo mental | Boceto en papel o pizarra (15–45 min) | Orden de pasos, pasos sobrantes, expectativas | Legibilidad, estética, ergonomía táctil |
| Comprensión y jerarquía | Wireframe de fidelidad baja o media (2–6 h) | Etiquetas, agrupación, densidad | Confianza visual, contraste, microestados |
| Estética, accesibilidad y tareas guiadas | Prototipo navegable en una herramienta de diseño (0,5–2 días) | Contraste, tamaño de objetivos táctiles, flujos lineales | Texto libre, búsquedas reales, latencia |
| Interacción compleja y datos reales | Prototipo en código (0,5–3 días) | Teclado, arrastrar, filtros combinados, respuesta real | Explorar cinco conceptos distintos en una hora |

**Dos ejes de fidelidad.** Muchos equipos los confunden:

- **Fidelidad visual:** cuánto se parece al acabado final.
- **Fidelidad funcional y de datos:** cuánto se comporta como el producto real, con datos reales.

Un prototipo con tipografía final y sombras perfectas tiene alta fidelidad visual, pero baja fidelidad funcional si solo permite pulsar un botón con datos inventados. Una pantalla sin estilo, en código, conectada a 3.000 productos reales, tiene baja fidelidad visual y alta fidelidad funcional. Se elige cada eje por separado, según la pregunta.

**Contenido real desde el principio.** Los textos de relleno y los datos ideales esconden problemas. Desde baja fidelidad conviene usar nombres largos, precios con decimales, productos agotados y mensajes de error. El acabado visual sube solo cuando la estructura ha sobrevivido a las primeras pruebas.

**Todo prototipo es desechable.** También el de código. Se escribe para aprender, no para producción: no tiene la seguridad, las pruebas ni la arquitectura necesarias.

**La regla de la fidelidad mínima viable.** Antes de abrir cualquier herramienta, escribe en una línea qué riesgo quieres eliminar y qué resultado te haría descartar la propuesta.

## Ejemplo trabajado

Inés separa las incertidumbres del rediseño.

1. **Flujo.** ¿Se elige la franja antes o después de llenar el carrito? Inés dibuja dos versiones en papel y las prueba en una tarde con cinco clientes. Cuatro prefieren ver primero las franjas: les preocupa llenar el carrito y no tener entrega mañana. Coste: dos horas.
2. **Comprensión.** ¿Entienden las opciones de sustitución («sustituir por similar», «no sustituir», «llamarme»)? Un wireframe con textos reales revela que «similar» genera desconfianza: el equipo prueba «sustituir por el mismo producto de otra marca» y la comprensión sube de 3 a 5 de 5 participantes.
3. **Confianza y accesibilidad.** Para el resumen final, con precios y franjas, se hace un prototipo navegable con el estilo de la marca. Se comprueba el contraste de los precios tachados y el tamaño de los botones en un móvil de 360 px.
4. **Interacción compleja.** El selector de franjas depende de la disponibilidad en tiempo real y se actualiza al cambiar la dirección. Un prototipo en código con datos de un día real muestra que, con 300 ms de latencia, los clientes pulsan dos veces. Se añade un estado de carga y se bloquea el doble envío.

En una semana, el equipo responde cuatro preguntas distintas con cuatro artefactos distintos, y nada de alta fidelidad se pule antes de que el flujo funcione.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Alta fidelidad desde el primer día | Coste hundido y feedback sobre detalles | Empezar por el riesgo de flujo |
| Papel para validar confianza visual | Falsos negativos | Subir la fidelidad visual cuando toque |
| Textos de relleno y datos ideales | Los problemas aparecen en producción | Contenido realista desde el principio |
| Simular interacciones complejas con pantallas estáticas | No revela latencia ni combinaciones | Prototipo en código |
| Confundir fidelidad visual y funcional | Se prueba el eje equivocado | Elegir cada eje según la pregunta |
| Llevar el prototipo a producción | Deuda y fallos | Tratarlo como desechable |

## Criterio profesional

Quien prototipa con criterio empieza por la pregunta, no por la herramienta. Identifica la incertidumbre más arriesgada, elige el artefacto más barato que la responda con comportamiento real y separa la fidelidad visual de la funcional. Usa contenido realista desde el principio, sube el acabado solo cuando la estructura funciona y tira el prototipo cuando ya ha cumplido su función.

## Checklist

- [ ] Está escrita la pregunta que responde el prototipo.
- [ ] Está escrito qué resultado haría descartar la propuesta.
- [ ] La incertidumbre principal está identificada.
- [ ] La fidelidad visual y la funcional se eligen por separado.
- [ ] Se usan textos y datos realistas.
- [ ] El flujo se valida antes que el acabado.
- [ ] Las interacciones complejas se prueban en código.
- [ ] El prototipo no pasa a producción.

:::callout[Idea clave]{type="key"}
Elige la fidelidad mínima que responda tu pregunta con comportamiento real: papel para el flujo, wireframes para la comprensión, prototipos navegables para la confianza visual y código para la interacción compleja.
:::
