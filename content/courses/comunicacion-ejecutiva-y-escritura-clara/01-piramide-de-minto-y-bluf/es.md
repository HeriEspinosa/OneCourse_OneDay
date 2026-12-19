---
title: Pirámide de Minto, SCQA, BLUF y lógica MECE
slug: piramide-de-minto-y-bluf
objective: Estructurar comunicaciones ejecutivas empezando por la conclusión (BLUF) y sustentándola con encuadre SCQA y argumentos MECE.
minutes: 45
---

## Invierte el orden: primero la conclusión

La escritura académica acumula pistas hasta revelar la conclusión al final. Ante dirección ese orden fracasa: el comité lee bajo presión de tiempo y necesita saber en diez segundos qué recomiendas, cuánto impacta y qué aprobación pides.

**Barbara Minto** formuló en McKinsey el **Principio de la Pirámide**: retenemos mucho mejor ideas agrupadas de arriba abajo. En la cúspide va una sola conclusión rectora; debajo, entre dos y cuatro argumentos principales; y en la base, los hechos verificables de cada argumento.

La regla **BLUF** (*Bottom Line Up Front*, originada en la comunicación militar estadounidense) aplica esta disciplina al primer párrafo: abre siempre con la recomendación, el impacto cuantificado y la acción con fecha límite. Solo después despliega el sustento.

## Encuadre SCQA para dar contexto sin rodeos

Cuando la audiencia necesita contexto antes de evaluar tu recomendación, utiliza la estructura **SCQA** (*Situación, Complicación, Pregunta, Respuesta*). Su función es recordar un hecho compartido, introducir la tensión que exige actuar y desembocar en tu propuesta:

| Elemento | Función exacta | Ejemplo en operaciones de software | Error habitual |
|---|---|---|---|
| **Situación (S)** | Hecho estable y aceptado por todos | Procesamos 42 000 pedidos mensuales con un SLA de 24 horas | Extenderse en antecedentes irrelevantes o polémicos |
| **Complicación (C)** | Cambio, riesgo o brecha que rompe la estabilidad | El módulo de facturación heredado acumuló 14 horas de fallos en Q4 y disparó penalizaciones | Ocultar el problema tras eufemismos («oportunidades de mejora») |
| **Pregunta (Q)** | Interrogante lógico que surge en la mente del lector | ¿Cómo restauramos el SLA por debajo del 0,5 % de incidencias antes de Q2? | Formular una pregunta abierta sin foco decisorio |
| **Respuesta (A)** | Tu conclusión rectora (la cúspide de la pirámide) | Invertir 90 000 USD en desacoplar la cola de facturación en 6 semanas | Dejar la respuesta para el último párrafo del informe |

### Variante directa para audiencias con contexto

Si el destinatario ya conoce el problema —como en un comité semanal o un incidente activo—, invierte el orden a **Respuesta → Situación → Complicación** para acelerar el acuerdo.

## Lógica vertical, horizontal y rigor MECE

Una pirámide sólida cumple dos reglas estructurales. La **lógica vertical** exige que cada afirmación superior resuma a sus hijas respondiendo «¿por qué?» o «¿cómo?». La **lógica horizontal** exige que las ramas del mismo nivel sigan una secuencia coherente (inductiva por categorías paralelas —más rápida de escanear en dirección— o deductiva paso a paso) y sean **MECE**:

- **Mutuamente excluyentes:** ninguna categoría se solapa con otra; así evitas contar dos veces el mismo coste, causa o riesgo.
- **Colectivamente exhaustivos:** la suma de las ramas cubre todo el universo relevante sin dejar puntos ciegos.

Compara estos antipatrones frecuentes con su versión corregida:

- ✗ **Correo cronológico:** «El martes revisamos logs, el miércoles hablamos con Soporte y el jueves comparamos proveedores; creemos que convendría migrar».
- ✓ **Apertura BLUF:** «Recomiendo aprobar 48 000 USD antes del viernes para migrar el enrutador de tickets y reducir el tiempo de respuesta de 6 h a 1,5 h».
- ✗ **Desglose no MECE de costes:** «Infraestructura cloud, AWS, licencias SaaS y personal» (AWS se solapa con cloud y faltan costes de terceros).
- ✓ **Desglose MECE de costes:** «Infraestructura cloud, licencias de software, nómina interna y servicios profesionales externos».

:::callout[La prueba del escaneo de 15 segundos]{type="key"}
Antes de enviar un correo o informe, lee únicamente el asunto, el primer párrafo y los subtítulos. Si un directivo no puede identificar la recomendación, sus tres pilares y la decisión que necesita tomar sin leer el detalle, reescribe la cúspide de tu pirámide.
:::
