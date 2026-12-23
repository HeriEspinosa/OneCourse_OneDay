---
title: Product Backlog y refinamiento
slug: product-backlog-y-refinamiento
objective: Ordenar y refinar el Product Backlog con elementos pequeños, valiosos y con criterios de aceptación claros, listos para un sprint.
minutes: 50
---

## Situación real

El Product Backlog de una aplicación de gestión para gimnasios tiene 340 elementos. Algunos llevan dos años ahí, muchos son frases como «mejorar los informes» y el primero de la lista, «rediseñar la app de socios», es tan grande que ocuparía tres meses. En cada Sprint Planning, el equipo pasa horas intentando entender qué significa cada elemento, y la mitad del sprint se va en preguntar al Product Owner detalles que nadie había aclarado. Al final, los sprints terminan con trabajo a medias y el Objetivo del Producto se ha perdido de vista.

## El concepto

El **Product Backlog** es la lista emergente y ordenada de lo que se necesita para mejorar el producto. Es la única fuente de trabajo del Scrum Team y su compromiso es el **Objetivo del Producto**.

**Ordenar, no solo priorizar.** El Product Owner ordena los elementos teniendo en cuenta el valor, el riesgo, las dependencias, el aprendizaje que aportan y el costo. Lo de arriba está más detallado y listo; lo de abajo puede ser solo una idea.

**Refinamiento.** Es la actividad continua de dividir y definir mejor los elementos para que sean más pequeños y precisos: se añade descripción, orden y tamaño. No es un evento oficial de Scrum; los Developers que harán el trabajo son responsables de dimensionarlo, y el Product Owner puede influir ayudándoles a entender las opciones. Muchos equipos le dedican algo de tiempo cada semana.

**Prácticas habituales que no son parte de Scrum**, pero encajan bien:

- **Historias de usuario:** «Como [tipo de usuario], quiero [acción] para [beneficio]». Ayudan a centrar el elemento en quien lo usa y en para qué.
- **Criterios de aceptación:** condiciones verificables que definen cuándo el elemento hace lo que debe, como «si el pago falla, el socio ve un mensaje con el motivo y puede reintentarlo».
- **INVEST:** un elemento listo suele ser Independiente, Negociable, Valioso, Estimable, pequeño (*Small*) y verificable (*Testable*).
- **División vertical:** cada parte aporta valor de punta a punta (interfaz, lógica y datos), en lugar de dividir por capas técnicas.
- **Estimación relativa**, como los puntos de historia: es opcional y sirve para conversar sobre el tamaño, no para medir personas.

**Mantener el Product Backlog sano** implica eliminar lo que ya no aporta. Un elemento que lleva un año sin subir probablemente no se va a hacer.

## Ejemplo trabajado

La Product Owner y los Developers dedican dos sesiones de refinamiento a ordenar el Product Backlog:

1. **Objetivo del Producto:** «Que los socios gestionen sus clases y pagos desde la app sin llamar a recepción». Todo elemento se evalúa frente a ese objetivo.
2. **Limpieza:** archivan 190 elementos que llevan más de un año sin moverse y no contribuyen al objetivo. Si vuelven a ser importantes, volverán a aparecer.
3. **División vertical** de «rediseñar la app de socios»:
   - Ver el horario de clases del día.
   - Reservar una plaza en una clase.
   - Cancelar una reserva hasta dos horas antes.
   - Pagar la cuota mensual con tarjeta guardada.
4. **Criterios de aceptación** para «reservar una plaza»: si la clase está llena, el socio puede apuntarse a la lista de espera; la reserva aparece en «Mis clases»; recepción ve la reserva en tiempo real.
5. **Orden:** primero «ver horario» y «reservar», porque son la causa de la mitad de las llamadas a recepción.

En el siguiente Sprint Planning, el equipo entiende los elementos en minutos y termina el sprint con dos funcionalidades completas en manos de los socios.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Un Product Backlog de cientos de elementos sin revisar | Nadie sabe qué importa y se pierde tiempo | Archivar lo que no contribuye al Objetivo del Producto |
| Elementos enormes en la parte alta | No caben en un sprint y quedan a medias | Dividirlos en partes pequeñas y valiosas |
| División por capas técnicas | Ninguna parte aporta valor por sí sola | Dividir en rebanadas verticales de punta a punta |
| Elementos sin criterios de aceptación | Se descubre lo que faltaba al final del sprint | Definir criterios verificables en el refinamiento |
| Usar puntos de historia para comparar personas o equipos | Se infla la estimación y se pierde su utilidad | Usar la estimación solo para conversar y planificar |
| Refinar todo con el mismo detalle | Se desperdicia esfuerzo en lo que quizá nunca se haga | Detallar solo lo que está cerca de entrar en un sprint |

## Criterio profesional

Una Product Owner con criterio trata el Product Backlog como un instrumento vivo para alcanzar el Objetivo del Producto, no como un archivo de peticiones. Ordena por valor, riesgo y aprendizaje, y se atreve a eliminar lo que no aporta. Refina con los Developers de forma continua, de modo que lo que está arriba sea pequeño, claro y verificable. Prefiere dividir en partes que los usuarios puedan usar pronto, para aprender antes. Y mantiene el Product Backlog transparente para las partes interesadas, de modo que cualquiera pueda ver qué viene después y por qué.

## Checklist

- [ ] El Product Backlog está ordenado respecto a un Objetivo del Producto conocido.
- [ ] Los elementos de arriba son pequeños, claros y caben en un sprint.
- [ ] Cada elemento cercano tiene criterios de aceptación verificables.
- [ ] Dividimos el trabajo en partes verticales que aportan valor de punta a punta.
- [ ] Refinamos de forma continua con los Developers que harán el trabajo.
- [ ] Eliminamos o archivamos con regularidad lo que no contribuye al objetivo.
- [ ] La estimación sirve para conversar y planificar, no para medir personas.

:::callout[Idea clave]{type="key"}
Un buen Product Backlog es corto en la parte alta, está ordenado hacia el Objetivo del Producto y tiene elementos pequeños, verticales y con criterios de aceptación claros. Refina de forma continua y elimina lo que no aporta.
:::
