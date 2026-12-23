---
title: Crítica de diseño, entrega a desarrollo y QA visual
slug: critica-entrega-y-qa-visual
objective: Dirigir críticas de diseño centradas en objetivos, preparar entregas con estados y anotaciones, y revisar la implementación antes de publicar.
minutes: 50
---

## Situación real

Elisa es diseñadora sénior en Bancoya, una app de banca. El rediseño de la pantalla de transferencias pasa por una revisión en la que cada asistente opina: «a mí me gusta más en verde», «yo pondría el botón arriba», «quitaría el icono». Elisa sale con 23 cambios contradictorios y sin saber cuáles importan. Después, entrega a desarrollo un enlace a Figma con la pantalla ideal y nada más. Lo implementado llega dos semanas más tarde: sin estados de error, con espacios distintos, un color de botón que no está en el sistema y un orden de foco que salta del importe al pie de página. Nadie lo revisó antes de publicarlo.

## El concepto

**Crítica de diseño estructurada.** Una crítica útil evalúa el diseño frente a sus **objetivos**, no frente a gustos personales. Funciona con reglas claras:

1. **Contexto primero:** quien presenta explica el problema, el usuario, el objetivo y en qué fase está el diseño (exploración o detalle).
2. **Foco pedido:** qué tipo de comentarios se buscan («flujo y jerarquía, no color»).
3. **Comentarios ligados al objetivo:** «Si el objetivo es evitar transferencias equivocadas, el nombre del destinatario debería verse más que el importe», no «no me gusta».
4. **Preguntas antes que soluciones:** «¿Qué pasa si el usuario no tiene contactos guardados?».
5. **Cierre con decisiones:** quien diseña recoge, prioriza y decide; no se vota cada comentario.

**Entrega a desarrollo (*handoff*).** Una pantalla no es una especificación. Una entrega completa incluye:

| Elemento | Contenido |
|---|---|
| Estados | Ideal, vacío, carga, parcial, error, deshabilitado y foco de cada componente |
| Comportamiento | Qué ocurre al pulsar, validar, cargar o fallar; animaciones y tiempos |
| Adaptación | Comportamiento en móvil, tableta y escritorio; textos largos y traducciones |
| Tokens y componentes | Uso de los componentes y variables del sistema de diseño, sin valores sueltos |
| Accesibilidad | Orden de foco, nombres accesibles, roles, textos alternativos y anuncios |
| Contenido | Textos definitivos, mensajes de error y casos límite |

Herramientas como el modo de desarrollo de Figma muestran medidas y variables, pero no sustituyen las **anotaciones** sobre comportamiento y accesibilidad ni una conversación de revisión con desarrollo antes de empezar.

**QA visual antes de publicar.** Quien diseña revisa la implementación en un entorno de pruebas, con datos reales, en varios tamaños de pantalla y con teclado y lector de pantalla. Los problemas se registran con captura, ubicación, comportamiento esperado y **gravedad**:

- **Bloqueante:** impide completar la tarea o incumple accesibilidad básica.
- **Importante:** confunde o se aparta del sistema de forma visible.
- **Menor:** detalles que pueden ir a una siguiente iteración.

## Ejemplo trabajado

Elisa cambia el proceso para la siguiente entrega:

1. **Crítica.** Abre la sesión con el objetivo («reducir las transferencias a destinatarios equivocados, hoy un 0,8 %») y pide comentarios sobre flujo y jerarquía. Los comentarios de gusto se anotan aparte. Sale con 6 cambios priorizados, no 23.
2. **Entrega.** Prepara la pantalla con sus siete estados, anotaciones de comportamiento, versión móvil y de escritorio, todos los textos y una capa de accesibilidad: orden de foco (destinatario, importe, concepto, botón), nombres de los botones de icono y anuncio del resultado de la transferencia.
3. **Revisión con desarrollo.** Media hora con las dos personas que lo implementarán: aclaran dudas y detectan que el estado de «destinatario bloqueado» no estaba diseñado.
4. **QA visual.** Antes de publicar, Elisa revisa en pruebas y registra 11 problemas: 2 bloqueantes (el error no se anuncia al lector de pantalla; el foco salta al pie de página), 5 importantes y 4 menores. Los bloqueantes se corrigen antes de salir.

Tras el lanzamiento, las transferencias a destinatarios equivocados bajan al 0,3 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Críticas sin objetivo ni foco | Todo se convierte en opinión | Contexto, objetivo y tipo de comentarios pedidos |
| Votar cada comentario | Se diseña por comité | Quien diseña prioriza y decide |
| Entregar solo la pantalla ideal | Desarrollo improvisa los estados | Estados, comportamiento y casos límite |
| Valores sueltos fuera del sistema | Inconsistencias en producción | Componentes y tokens del sistema |
| Olvidar la accesibilidad en la entrega | Orden de foco y nombres incorrectos | Capa de anotaciones de accesibilidad |
| No revisar antes de publicar | Los errores llegan a los usuarios | QA visual con gravedades |

## Criterio profesional

Quien diseña con criterio trata la crítica, la entrega y la revisión como parte del diseño, no como trámites. Pide comentarios ligados a objetivos y decide con responsabilidad qué cambiar. Entrega especificaciones completas —estados, comportamiento, adaptación, contenido y accesibilidad— y las revisa con desarrollo antes de que empiece. Y comprueba la implementación con datos reales, varios dispositivos y tecnologías de apoyo, priorizando por gravedad. Lo que llega al usuario es lo que está en producción, no lo que estaba en Figma.

## Checklist

- [ ] Cada crítica empieza con contexto, objetivo y el tipo de comentarios que busco.
- [ ] Los comentarios se vinculan al objetivo y quien diseña decide qué cambiar.
- [ ] La entrega incluye todos los estados de cada componente.
- [ ] Hay anotaciones de comportamiento, adaptación y contenido.
- [ ] Hay una capa de accesibilidad: orden de foco, nombres, roles y anuncios.
- [ ] Se usan solo componentes y tokens del sistema.
- [ ] Reviso la implementación antes de publicar y clasifico los problemas por gravedad.

:::callout[Idea clave]{type="key"}
El diseño no termina en Figma. Dirige críticas centradas en objetivos, entrega especificaciones con estados, comportamiento y accesibilidad, y revisa la implementación antes de publicar para que el usuario reciba lo que diseñaste.
:::
