---
title: Crítica de diseño estructurada y especificación de casos borde
slug: critica-de-diseno-y-casos-borde
objective: Conducir críticas de diseño basadas en objetivos y documentar especificaciones con casos borde de texto, errores, permisos y latencia.
minutes: 45
---

## Crítica de diseño frente a revisión de gustos

Una crítica de diseño no es una votación de preferencias ni una lluvia de ideas improvisada: es una inspección estructurada para comprobar si una propuesta cumple un objetivo de usuario y de negocio dentro de restricciones reales. Cuando faltan reglas claras, gana la opinión de quien habla más fuerte y el diseño se fragmenta en soluciones contradictorias.

Una sesión eficaz de 30 minutos separa tres roles explícitos:

- **Presentador:** enmarca en dos minutos el problema, el usuario objetivo, la métrica o restricción principal, la fase de fidelidad y las preguntas concretas donde necesita ayuda.
- **Críticos:** hacen primero preguntas aclaratorias y luego señalan riesgos ligados a objetivos, heurísticas, accesibilidad o evidencia —no gustos personales ni rediseños en vivo.
- **Facilitador:** protege el tiempo, aparca ideas fuera de alcance y reconduce cualquier comentario prescriptivo hacia el problema subyacente.

## Cómo formular crítica accionable

Evaluar el problema antes de recetar una solución evita conversaciones defensivas y preserva la responsabilidad del diseñador:

- ✗ **Opinión prescriptiva:** «Ese botón verde no me gusta; yo lo cambiaría por un menú desplegable arriba a la derecha.»
- ✓ **Crítica basada en objetivo y evidencia:** «El objetivo es que el usuario confirme el reembolso sin errores, pero la acción destructiva comparte peso visual con el botón primario; ¿cómo evitamos clics accidentales en pantallas de 360 px?»

Ajusta también el nivel de crítica a la etapa: en un *wireframe* se cuestionan flujo, jerarquía y comprensión; antes del *handoff* se auditan contraste WCAG 2.2 AA, orden de foco de teclado (2.4.11), roles semánticos de tokens (W3C DTCG) y cobertura de casos borde.

## Casos borde obligatorios antes del *handoff*

Diseñar solo el camino feliz traslada decisiones de UX a ingeniería en medio del sprint, generando retrabajo y comportamientos incoherentes. Toda especificación lista para desarrollo debe documentar cinco dimensiones:

| Dimensión | Qué falla en producción | Qué especificar explícitamente |
|---|---|---|
| **Textos largos e i18n** | Nombres de 60+ caracteres o traducciones al alemán/español (~30 % más extensas) rompen botones y tablas | Regla de truncamiento (`ellipsis` + *tooltip* accesible), salto de línea permitido y límites de caracteres |
| **Estados de datos** | Pantallas en blanco al primer uso, búsquedas sin resultados o listas de 10 000 filas | Estado vacío accionable (primer uso vs sin coincidencias), vista de un solo ítem y paginación o virtualización |
| **Errores y recuperación** | Mensajes genéricos («Error 500») que borran el formulario completo | Validación en línea con causa y corrección, fallo de red o conflicto concurrente (409) preservando lo escrito |
| **Permisos y roles** | Botones rotos para lectores, sesiones expiradas que pierden el avance o límites de plan | Cuándo ocultar frente a deshabilitar con motivo visible, reautenticación con retorno al flujo y avisos de cuota |
| **Carga lenta y latencia** | Saltos bruscos de diseño (CLS > 0,1) y dobles cobros por clics repetidos | *Skeletons* con altura reservada, botón bloqueado con estado de envío (idempotencia visual) y degradación parcial |

:::callout[Checklist de cierre antes de marcar «Listo para desarrollo»]{type="warning"}
Anexa las reglas de casos borde, tabla de microcopy y criterios de aceptación en el mismo lienzo que ingeniería inspecciona (por ejemplo, Figma Dev Mode), nunca dispersos en hilos de chat. Antes de pasar a desarrollo, revisa en 10 minutos con un ingeniero y producto las cinco dimensiones de la tabla más la navegación por teclado.
:::
