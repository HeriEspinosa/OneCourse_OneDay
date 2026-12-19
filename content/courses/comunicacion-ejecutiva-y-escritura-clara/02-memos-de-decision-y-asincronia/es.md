---
title: Memos de decisión y escritura asíncrona
slug: memos-de-decision-y-asincronia
objective: Redactar memos de decisión de 1 a 6 páginas con opciones comparadas, trade-offs, riesgos y responsables para operar en asíncrono.
minutes: 45
---

## Por qué la prosa supera a las diapositivas en decisiones complejas

Las presentaciones con viñetas sueltas permiten esconder saltos lógicos tras frases telegráficas y una exposición oral improvisada. Cuando el equipo trabaja distribuido en varias zonas horarias, ese formato multiplica reuniones improductivas porque nadie puede evaluar el fondo sin escuchar al presentador.

La escritura narrativa estructurada —popularizada por los memos de 1 y 6 páginas de Amazon y consolidada en ingeniería mediante **RFC** (*Request for Comments*) y **ADR** (*Architecture Decision Records*)— obliga a escribir oraciones completas. Cada vínculo causal, supuesto y coste queda expuesto antes de que alguien ocupe treinta minutos del calendario del comité.

La extensión depende del riesgo y la reversibilidad: aplica **memos de 1 página** a decisiones reversibles (*puertas de doble sentido*) y reserva los **memos de hasta 6 páginas** (con anexos técnicos aparte) para inversiones costosas o decisiones difícilmente reversibles (*puertas de un solo sentido*).

## Anatomía de un memo de decisión efectivo

Un memo que realmente desbloquea una decisión —en lugar de generar una cadena infinita de correos— incluye seis bloques obligatorios:

| Bloque | Qué resuelve | Longitud orientativa | Fallo frecuente que evitar |
|---|---|---|---|
| **Cabecera de decisión** | Decisión exacta, fecha límite y roles (**Decisor único**, Autor, Consultados) | 4–6 líneas | Dejar la decisión sin un único responsable final |
| **Contexto y objetivo** | Hechos verificados, métrica afectada y qué ocurre si no actuamos | 1–2 párrafos | Copiar historial antiguo sin explicar el coste de inacción |
| **Opciones y trade-offs** | Comparativa equilibrada incluyendo siempre **no hacer nada** (*status quo*) | Tabla + 1–2 págs. | Inventar alternativas absurdas (*hombres de paja*) |
| **Recomendación y plan** | Opción elegida, por qué gana, presupuesto, hitos y dueño de ejecución | 0,5–1 página | Cerrar con «proponemos analizarlo» sin propietario ni fechas |
| **Riesgos y mitigaciones** | Principales modos de fallo, señal temprana y plan de reversión (*rollback*) | Tabla breve | Minimizar riesgos o listarlos sin mitigación asignada |
| **Preguntas abiertas y anexos** | Dudas concretas para el comité y datos crudos fuera del cuerpo principal | Anexo separado | Saturar el texto principal con hojas de cálculo extensas |

### Claridad sin palabras comadreja

Elimina adverbios vagos («mejorar significativamente», «casi todos los clientes», «muy pronto») y sustitúyelos por cifras, rangos, línea base y fechas exactas. Las **palabras comadreja** generan un acuerdo aparente en la lectura que estalla semanas después en la ejecución.

## Cómo ejecutar el ciclo asíncrono sin fricción

Un buen documento fracasa si no lo acompaña un protocolo de lectura y decisión claro:

- ✗ **Envío de último minuto:** mandar el memo diez minutos antes de la llamada y dedicar media hora a resumirlo en voz alta.
- ✓ **Revisión asíncrona o lectura en silencio:** circular el memo 24–48 horas antes pidiendo comentarios por escrito en márgenes, o dedicar los primeros **10–15 minutos** de la reunión a **lectura silenciosa** antes de debatir únicamente los desacuerdos reales.
- ✗ **Opciones falsas:** comparar tu herramienta preferida contra dos opciones inviables para forzar el visto bueno.
- ✓ **Trade-offs honestos:** explicar explícitamente qué sacrificas con la opción recomendada (por ejemplo, menor personalización a cambio de reducir el tiempo de salida de 16 a 6 semanas).

:::callout[Regla del decisor único]{type="tip"}
En esquemas como **DACI** (*Driver, Approver, Contributors, Informed*) o **RAPID**, la consulta es amplia pero la decisión recae en una sola persona nombrada en la cabecera. Si nadie firma como decisor único antes de circular el memo, el documento termina en debate perpetuo.
:::
