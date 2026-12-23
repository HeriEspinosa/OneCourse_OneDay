---
title: Documentación y pruebas del sistema de diseño
slug: documentacion-y-pruebas-del-sistema
objective: Documentar componentes con ejemplos vivos y pautas de uso, y automatizar pruebas visuales, de interacción y de accesibilidad del sistema.
minutes: 50
---

## Situación real

El equipo del sistema de diseño de Acme publica una versión nueva del selector de fechas. Tres días después, tres aplicaciones tienen problemas: el calendario se sale de la pantalla en móvil, la navegación con teclado dejó de funcionar y, en el modo oscuro, los días deshabilitados son invisibles. Ninguna prueba lo detectó. Además, la documentación es una página con capturas antiguas, y los equipos usan el componente de formas que el sistema nunca previó. Rubén, ingeniero del sistema, quiere que cada cambio se pruebe y se documente solo.

## El concepto

**Documentación viva.** La documentación de un sistema de diseño no es un PDF ni capturas estáticas: son **ejemplos ejecutables** del componente real. Herramientas como Storybook organizan cada componente en ***stories***, una por estado relevante: variantes, tamaños, cargando, error, deshabilitado, texto largo y cada tema. La página de cada componente combina:

- **Ejemplos vivos** y su código.
- **La API:** propiedades, variantes y slots, generada desde el propio código.
- **Pautas de uso:** cuándo usarlo y cuándo no, con ejemplos de lo que sí y lo que no.
- **Notas de accesibilidad:** comportamiento con teclado, nombres accesibles y anuncios.
- **Registro de cambios** y estado (estable, experimental u obsoleto).

**Cuatro capas de pruebas.** Cada una detecta un tipo distinto de fallo:

| Capa | Qué detecta | Ejemplo |
|---|---|---|
| Unitarias | Errores de lógica | El cálculo de días deshabilitados del calendario |
| Interacción | Comportamiento con ratón y teclado | Las flechas mueven el foco entre días; Escape cierra |
| Regresión visual | Cambios de aspecto no deseados | Capturas por story, tema y tamaño de pantalla comparadas con las aprobadas |
| Accesibilidad automatizada | Fallos detectables por reglas | Contraste, nombres accesibles, roles ARIA incorrectos |

Las ***stories*** sirven a la vez de documentación y de casos de prueba: la misma story que muestra el estado de error se usa para la captura visual y para la comprobación de accesibilidad.

**Los límites de la automatización.** Los comprobadores automáticos de accesibilidad solo detectan una parte de los problemas. No pueden juzgar si un texto alternativo tiene sentido ni si el orden de lectura es lógico. Por eso se combinan con revisiones manuales con teclado y lector de pantalla antes de cada versión importante.

**La regresión visual bien hecha.** Las capturas se comparan en cada *pull request*. Para que no generen ruido, conviene:

- **Estabilizar los datos:** fechas fijas y contenido sin aleatoriedad.
- **Desactivar las animaciones** durante la captura.
- **Revisar las diferencias a conciencia:** aprobar un cambio visual es una decisión, no un trámite.

**Todo en la integración continua.** Cada *pull request* del sistema ejecuta las cuatro capas y publica una vista previa de la documentación. Un fallo bloquea la fusión.

## Ejemplo trabajado

Rubén monta el sistema de pruebas a partir del incidente del calendario.

1. **Stories.** Escribe stories del selector de fechas para cada estado: abierto, cerrado, con días deshabilitados, con un rango, con texto largo en otros idiomas, en móvil y en ambos temas. En total, 18.
2. **Interacción.** Una prueba simula el teclado: Tab hasta el campo, Intro para abrir, flechas para moverse y Escape para cerrar. Habría detectado el fallo de teclado.
3. **Regresión visual.** Captura cada story en claro y oscuro y en dos anchos de pantalla. La comparación habría mostrado los días deshabilitados invisibles en el modo oscuro.
4. **Accesibilidad.** Cada story pasa una comprobación automática de reglas, que detecta además dos botones de mes sin nombre accesible.
5. **Documentación.** La página del componente muestra los ejemplos vivos, la API generada, cuándo usar un selector de fechas y cuándo un campo de texto simple, y las notas de teclado.

En el primer trimestre, las pruebas detectan 14 regresiones antes de publicar, y las preguntas de los equipos sobre cómo usar los componentes bajan a la mitad.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Documentación con capturas estáticas | Queda obsoleta | Ejemplos vivos del componente real |
| Documentar solo la API | No dice cuándo usarlo | Pautas de uso con ejemplos |
| Solo pruebas unitarias | No ven aspecto ni teclado | Cuatro capas de pruebas |
| Capturas sin estabilizar | Falsos positivos constantes | Datos fijos y sin animaciones |
| Aprobar diferencias visuales sin mirar | Las regresiones pasan | Revisión consciente |
| Confiar solo en la accesibilidad automática | Detecta una parte | Añadir revisión manual |

## Criterio profesional

Quien mantiene un sistema de diseño con criterio documenta con ejemplos vivos que no pueden quedar obsoletos, junto con la API, las pautas de uso y las notas de accesibilidad. Usa las mismas stories como casos de prueba de interacción, regresión visual y accesibilidad, y lo ejecuta todo en la integración continua. Conoce los límites de la automatización y los cubre con revisiones manuales antes de cada versión importante.

## Checklist

- [ ] Cada componente tiene stories para todos sus estados.
- [ ] Hay stories para cada tema y texto largo.
- [ ] La documentación incluye API, pautas y accesibilidad.
- [ ] Hay pruebas de interacción con teclado.
- [ ] Hay regresión visual por tema y tamaño de pantalla.
- [ ] Las capturas usan datos estables y sin animación.
- [ ] Hay comprobación automática de accesibilidad.
- [ ] Las versiones importantes tienen revisión manual.

:::callout[Idea clave]{type="key"}
Cada story es a la vez documentación y prueba: ejemplos vivos con pautas de uso, más pruebas de interacción, regresión visual y accesibilidad en cada pull request, completadas con revisión manual.
:::
