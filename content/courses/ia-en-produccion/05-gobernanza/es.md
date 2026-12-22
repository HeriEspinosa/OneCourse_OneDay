---
title: Gobernanza y regulación de la IA
slug: gobernanza-y-regulacion-de-la-ia
objective: Clasificar un caso de uso según los niveles de riesgo del AI Act y planificar sus controles con el marco de riesgos del NIST.
minutes: 55
---

## Situación real

Trabajas en una empresa de software de recursos humanos con clientes en España, Francia y Alemania. El producto va a incorporar dos funciones con IA: una que **puntúa y ordena currículos** para preseleccionar candidatos y un **chat** que responde a los candidatos sobre el proceso. El consejero delegado pregunta qué exige la ley, quién responde de qué y qué hay que hacer antes del lanzamiento. Un comercial ya ha prometido a un cliente «análisis de entusiasmo en las videoentrevistas».

## El concepto

**Gobernar la IA** es decidir qué casos de uso se aceptan, con qué controles y responsables, y cómo se demuestra que se cumplen las normas. El marco legal de referencia en Europa es el **Reglamento Europeo de IA (AI Act)**, que aplica a quien comercializa o usa IA en la Unión Europea, aunque la empresa esté fuera. Clasifica los sistemas por riesgo:

| Nivel | Ejemplos | Desde cuándo |
|---|---|---|
| **Prohibido** | Puntuación social, manipulación que explota vulnerabilidades, reconocimiento de emociones en el trabajo y en la educación | 2 de febrero de 2025 |
| **Alto riesgo (Anexo III)** | Selección y evaluación de trabajadores, acceso a la educación, solvencia crediticia, servicios esenciales | 2 de diciembre de 2027 |
| **Alto riesgo (Anexo I)** | IA como componente de seguridad de productos regulados | 2 de agosto de 2028 |
| **Transparencia (artículo 50)** | Avisar de que se habla con una IA, marcar el contenido generado y etiquetar los *deepfakes* | 2 de agosto de 2026 |
| **Mínimo** | Filtros de spam, recomendaciones de ocio | Sin obligaciones específicas |

Las fechas de alto riesgo son las del **Reglamento (UE) 2026/1744** (el *Digital Omnibus*), en vigor desde el 27 de julio de 2026, que aplazó esas obligaciones. Los sistemas generativos ya comercializados antes de agosto de 2026 tuvieron hasta el 2 de diciembre de 2026 para el marcado de contenido. Los modelos de propósito general tienen obligaciones propias desde agosto de 2025.

**Roles.** El **proveedor** desarrolla el sistema y lo comercializa. Asume la gestión de riesgos, el gobierno de los datos, la documentación técnica, los registros automáticos, las instrucciones de uso, el diseño de la supervisión humana, la evaluación de conformidad, el registro en la base de datos de la UE y el seguimiento después de la venta. El **responsable del despliegue** usa el sistema y debe seguir las instrucciones, asignar supervisión humana competente, conservar los registros e informar a los trabajadores afectados.

**Excepción del artículo 6.3.** Un sistema del Anexo III puede no ser de alto riesgo si solo realiza una tarea preparatoria o de procedimiento muy limitada. La excepción **nunca aplica si el sistema elabora perfiles de personas**, como hace un sistema que puntúa candidatos.

Las multas por prácticas prohibidas llegan a 35 millones de euros o el 7 % de la facturación mundial. El **RGPD** sigue aplicando: base legal, evaluación de impacto y derechos ante decisiones automatizadas.

Para organizar el trabajo, el **NIST AI RMF** propone cuatro funciones: **Gobernar** (políticas, responsables, cultura), **Mapear** (contexto y personas afectadas), **Medir** (precisión, sesgo, robustez) y **Gestionar** (mitigar, monitorizar, responder a incidentes). Su perfil para IA generativa (NIST AI 600-1) añade riesgos propios de los LLM. La norma **ISO/IEC 42001** define un sistema de gestión de IA certificable.

## Ejemplo trabajado

**Paso 1. Inventario y clasificación.** El ranking de currículos es **alto riesgo** (Anexo III, empleo) y, como perfila candidatos, no admite la excepción. El chat para candidatos está sujeto a **transparencia**: debe avisar de que es una IA. El «análisis de entusiasmo» infiere emociones en un contexto laboral: es una **práctica prohibida** y se rechaza.

**Paso 2. Reparto de roles.** Tu empresa es **proveedora**. Cada cliente que contrata con el sistema es **responsable del despliegue**. El contrato y las instrucciones de uso dejan claro qué hace cada uno.

**Paso 3. Medir el sesgo.** En las pruebas, el sistema preselecciona al 18 % de las candidatas y al 30 % de los candidatos con perfiles equivalentes. El ratio de selección es 18 ÷ 30 = **0,6**, muy por debajo de la referencia habitual de 0,8 (la regla de los cuatro quintos). Se detiene el lanzamiento, se buscan variables que actúan como sustitutas del género, como los huecos en el historial laboral, y se corrige y documenta.

**Paso 4. Supervisión humana real.** Ningún descarte es automático: un reclutador formado revisa cada uno, puede anular la puntuación y ve en qué se basa. Todo queda registrado.

**Paso 5. Plan con fechas.** Aunque la obligación aplique en diciembre de 2027, la documentación técnica, el sistema de gestión de calidad y el plan de seguimiento empiezan ahora, con ISO/IEC 42001 como estructura.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| «Solo ayuda al humano, es riesgo mínimo» | El caso está en el Anexo III y perfila personas | Clasificar por la finalidad, no por la intención |
| Acogerse a la excepción del artículo 6.3 con perfiles | El sistema puntúa u ordena personas | La excepción no aplica: es alto riesgo |
| Reconocimiento de emociones «renombrado» | Se infieren estados de ánimo a partir de la voz o el rostro | Retirarlo: el nombre no cambia la prohibición |
| Supervisión humana simbólica | Nadie revisa ni anula, o se aprueba en bloque | Revisión real, formación y capacidad de anular |
| Esperar a la fecha límite | Documentación reconstruida a última hora | Empezar el sistema de gestión desde el diseño |
| Medir solo la precisión global | Un grupo es perjudicado sin que nadie lo vea | Métricas de equidad por grupo |

## Criterio profesional

- **La finalidad manda.** El riesgo depende de para qué se usa el sistema, no de la tecnología ni de cómo lo llame el equipo comercial.
- **Gobernanza desde el diseño.** Datos de calidad, registros y supervisión humana son requisitos de arquitectura, no papeles que se añaden al final.
- **Un aplazamiento no es una exención.** Da tiempo para hacerlo bien, no para no hacerlo.
- **Más allá de la ley.** La normativa antidiscriminación, el RGPD y la confianza de los clientes exigen lo mismo: sistemas justos, explicables y supervisados.

## Checklist

- [ ] Tengo un inventario de los sistemas de IA con su finalidad y su nivel de riesgo.
- [ ] Sé si actúo como proveedor o como responsable del despliegue en cada uno.
- [ ] Ninguna funcionalidad cae en una práctica prohibida, con ningún nombre.
- [ ] Mido métricas de equidad por grupo antes y después del lanzamiento.
- [ ] La supervisión humana es real: revisión, formación, capacidad de anular y registros.
- [ ] El plan de cumplimiento tiene responsables y empieza antes de la fecha límite.

:::callout[Idea clave]{type="key"}
Clasifica cada sistema por su finalidad: lo prohibido no se construye, lo de alto riesgo se diseña con datos de calidad, documentación, registros y supervisión humana real, y el cumplimiento empieza el primer día, no en la fecha límite.
:::
