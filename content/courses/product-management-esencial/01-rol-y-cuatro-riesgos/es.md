---
title: Rol del Product Manager y los cuatro riesgos de producto
slug: rol-y-cuatro-riesgos
objective: Distinguir un equipo empoderado de una fábrica de funcionalidades y asignar los cuatro riesgos de producto al trío de producto.
minutes: 45
---

## Fábricas de funcionalidades frente a equipos empoderados

Muchos equipos de software entregan código cada dos semanas sin mover ningún indicador de negocio. John Cutler llamó a este patrón **fábrica de funcionalidades** (*feature factory*) y Marty Cagan lo contrapone a los **equipos empoderados de producto**: la diferencia no es la metodología ágil ni la herramienta de tickets, sino quién decide qué problema resolver y cómo se mide el éxito.

| Dimensión | Fábrica de funcionalidades | Equipo empoderado de producto |
|---|---|---|
| **Origen del trabajo** | Lista de soluciones cerradas pedidas por dirección o áreas internas | Problema de cliente o negocio (*outcome*) asignado al equipo |
| **Papel del PM** | Coordinador de entregas y redactor de requisitos de terceros | Responsable de valor y viabilidad; co-diseña soluciones con evidencia |
| **Participación técnica** | Ingeniería entra al final solo para estimar y programar | Ingeniería participa desde el descubrimiento aportando soluciones |
| **Medida de éxito** | *Output*: funcionalidades lanzadas en fecha y velocidad de sprint | *Outcome*: cambio medible en comportamiento del usuario e impacto |

## Qué hace —y qué no hace— un Product Manager

El Product Manager no es un «mini-CEO» con autoridad jerárquica sobre ingeniería y diseño, ni un secretario de backlog que convierte pedidos de stakeholders en historias de usuario. Su responsabilidad es aportar conocimiento profundo de los **usuarios**, los **datos**, el **mercado** y las **restricciones del negocio** para que el equipo decida qué merece construirse.

- ✗ **Antipatrón de *backlog scribe*:** recoger peticiones de ventas o dirección, redactar especificaciones sin validar si el problema existe y pasarlas a ingeniería.
- ✗ **Antipatrón de «mini-CEO»:** dictar flujos visuales al diseñador o imponer plazos y soluciones técnicas a ingeniería.
- ✓ **Práctica de producto:** trabajar en un **trío de producto** (Product Manager, Product Designer y Tech Lead) que investiga, prototipa y decide en conjunto qué construir.

Tampoco conviene confundir disciplinas. En Scrum, *Product Owner* es una responsabilidad operativa centrada en maximizar el valor del backlog dentro de un Scrum Team; *Product Management* es una disciplina más amplia que incluye estrategia, descubrimiento de mercado, fijación de precios y viabilidad comercial. En equipos modernos, el PM suele asumir la responsabilidad de Product Owner, mientras que la gestión de cronogramas y dependencias entre múltiples áreas corresponde al Project o Delivery Manager.

## Los cuatro riesgos de producto

Construir software cuesta demasiado como para descubrir tras el lanzamiento que nadie lo necesita o que infringe normas legales. Antes de comprometer capacidad plena de ingeniería, el trío de producto debe mitigar **cuatro riesgos** mediante experimentos rápidos:

| Riesgo | Pregunta crítica | Responsable principal | Validación temprana |
|---|---|---|---|
| **Valor** | ¿Los clientes lo elegirán o pagarán por ello? | Product Manager | Entrevistas, pruebas de demanda, compromisos de clientes |
| **Usabilidad** | ¿Los usuarios entienden cómo usarlo sin fricción? | Product Designer | Prototipos interactivos y pruebas de usabilidad |
| **Factibilidad** | ¿Podemos construirlo con nuestro tiempo, arquitectura y escala? | Tech Lead / Ingeniería | *Spikes* técnicos y pruebas de concepto |
| **Viabilidad de negocio** | ¿Funciona para legal, privacidad, márgenes, soporte y ventas? | Product Manager | Revisión con legal, finanzas, seguridad y operación |

:::callout[Responsabilidad clara, trabajo compartido]{type="key"}
Cada riesgo tiene un responsable principal, pero ninguno se evalúa en silos. Si ingeniería solo ve el diseño cuando ya está aprobado o si el PM consulta legal y márgenes la semana del lanzamiento, el equipo paga el coste completo del retrabajo.
:::
