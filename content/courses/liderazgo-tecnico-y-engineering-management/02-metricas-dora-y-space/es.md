---
title: Las 5 métricas DORA, el marco SPACE y la Ley de Goodhart
slug: metricas-dora-y-space
objective: Diagnosticar la salud de entrega de un equipo combinando las 5 métricas DORA y el marco SPACE sin inducir gaming ni sesgos por la Ley de Goodhart.
minutes: 50
---

## Situación real

Daniel es Engineering Manager en Logitrack, un software de seguimiento de envíos. La dirección le pide «medir la productividad» del equipo y le sugiere un panel con el número de *pull requests* por persona. Al mes, los *pull requests* se han duplicado, pero son más pequeños de lo útil, nadie quiere coger la migración compleja de la base de datos y dos personas veteranas han dejado de revisar código de los demás porque «no cuenta». Las entregas a clientes siguen igual de lentas y el equipo está molesto. Daniel necesita medir otra cosa.

## El concepto

**Por qué fallan las métricas ingenuas.** Líneas de código, puntos de historia o número de *commits* premian inflar cambios y fragmentar el trabajo, y castigan la arquitectura, la mentoría y la deuda técnica. Para diagnosticar con rigor se combinan dos marcos: **DORA**, para el sistema de entrega, y **SPACE**, para la productividad en sentido amplio.

**Las 5 métricas DORA.** La investigación de DORA (Google Cloud) mostró que velocidad y estabilidad no se oponen: los equipos con mejores resultados mejoran ambas con lotes pequeños y automatización. A las cuatro métricas clásicas se sumó una quinta, la tasa de retrabajo.

| Métrica | Eje | Qué mide | Qué indica si empeora |
|---|---|---|---|
| **Frecuencia de despliegue** | Flujo | Cada cuánto se despliegan cambios a producción | Lotes grandes, miedo a desplegar, aprobaciones manuales |
| **Tiempo de entrega de cambios** | Flujo | Del *commit* a producción | Revisiones atascadas, integración continua lenta, dependencias |
| **Tiempo de recuperación tras un despliegue fallido** | Estabilidad | Cuánto se tarda en restaurar el servicio tras un despliegue que falla | Vueltas atrás manuales, falta de interruptores de funcionalidad, poca observabilidad |
| **Tasa de fallo de cambios** | Estabilidad | % de despliegues que causan un fallo en producción | Pruebas frágiles, acoplamiento, falta de despliegues graduales |
| **Tasa de retrabajo** | Estabilidad | % de despliegues no planificados para corregir incidentes | Deuda técnica que consume la capacidad |

La tasa de fallo y la de retrabajo se complementan: si un despliegue defectuoso obliga a lanzar cuatro correcciones urgentes, la primera cuenta un fallo, mientras que la segunda muestra cuánto esfuerzo se ha ido en apagar fuegos.

**El marco SPACE.** Propuesto por Nicole Forsgren y otros autores, recuerda que la productividad tiene cinco dimensiones y recomienda combinar al menos tres, mezclando datos de herramientas con encuestas breves:

- **Satisfacción y bienestar:** con las herramientas, carga cognitiva, señales de agotamiento.
- **Rendimiento:** impacto en usuarios y negocio, no volumen de código.
- **Actividad:** número de acciones; solo tiene sentido junto a otras dimensiones.
- **Comunicación y colaboración:** tiempo de revisión, calidad de la documentación, coordinación entre equipos.
- **Eficiencia y flujo:** tiempo de concentración, estabilidad de la integración continua, pocas esperas.

**La ley de Goodhart.** Cuando una medida se convierte en objetivo, deja de ser una buena medida. Usar estas métricas para **clasificar a personas** o calcular bonos provoca exactamente lo que vivió Daniel: cambios troceados, tareas difíciles evitadas, menos mentoría e incidentes ocultos. Las métricas sirven para diagnosticar el **sistema** a nivel de equipo, nunca para juzgar a individuos.

## Ejemplo trabajado

Daniel retira el panel por persona y propone otro enfoque al equipo:

1. **DORA a nivel de equipo.** Frecuencia de despliegue: dos veces por semana. Tiempo de entrega: 6 días. Recuperación: 4 horas. Tasa de fallo: 18 %. Tasa de retrabajo: 22 %.
2. **Encuesta SPACE trimestral** de cinco preguntas. El 70 % del equipo dice perder más de una hora al día esperando a la integración continua, y la satisfacción con las herramientas es de 2,1 sobre 5.
3. **Diagnóstico conjunto.** Las pruebas de integración tardan 45 minutos y fallan de forma intermitente. Eso alarga el tiempo de entrega, empuja a agrupar cambios y sube la tasa de fallo.
4. **Inversión.** El equipo dedica un trimestre a paralelizar y estabilizar las pruebas.

Resultado: el tiempo de entrega baja a 2 días, la tasa de fallo al 9 % y la satisfacción con las herramientas sube a 3,8. Daniel presenta a la dirección estas cifras de equipo en lugar del número de *pull requests*.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Contar líneas, *commits* o *pull requests* | Premia inflar y trocear | DORA a nivel de equipo |
| Clasificar a personas por métricas | Ley de Goodhart: se manipulan | Usarlas solo para diagnosticar el sistema |
| Ligar bonos a DORA | Se ocultan incidentes | Separar métricas y retribución |
| Mirar solo la velocidad | Se sacrifica la estabilidad | Equilibrar flujo y estabilidad |
| Olvidar al equipo | Velocidad a costa de agotamiento | Añadir SPACE con encuestas |
| Medir sin actuar | Cansa sin mejorar nada | Cada métrica lleva a una decisión |

## Criterio profesional

Quien mide ingeniería con criterio mide sistemas, no personas. Combina métricas de flujo y estabilidad con la experiencia del equipo, y explica cada cifra con su contexto. Revisa los datos con el propio equipo para encontrar cuellos de botella y decidir inversiones. Se niega a convertir las métricas en rankings o bonos, aunque se lo pidan, y explica por qué. Y presenta a la dirección resultados de equipo que conectan con el negocio.

## Checklist

- [ ] Se miden las 5 métricas DORA a nivel de equipo.
- [ ] Hay al menos tres dimensiones de SPACE.
- [ ] Se combinan datos de herramientas y encuestas.
- [ ] Ninguna métrica se usa para clasificar personas.
- [ ] Las métricas no están ligadas a bonos.
- [ ] Se revisan con el equipo.
- [ ] Cada métrica lleva a una decisión de mejora.
- [ ] Se equilibran flujo y estabilidad.

:::callout[Idea clave]{type="key"}
DORA y SPACE diagnostican el sistema de entrega y la experiencia del equipo. En cuanto se usan para juzgar a personas, los datos dejan de ser fiables y se pierde la confianza.
:::
