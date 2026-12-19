---
title: Diseñar OKR orientados a impacto, contrapesos y calibración
slug: disenar-okr-de-impacto
objective: Redactar Objetivos y Resultados Clave medibles orientados a impacto, combinando metas comprometidas, aspiracionales y métricas de contrapeso.
minutes: 45
---

## Del núcleo estratégico a los Resultados Clave de impacto

Una vez definido el núcleo estratégico, los **OKR** (*Objectives and Key Results*, originados por Andy Grove en Intel como iMBO y popularizados por John Doerr en Google) traducen la política guía en tracción trimestral medible. El **Objetivo** describe de forma cualitativa y memorable *qué queremos lograr*; los **Resultados Clave (KR)** prueban con cifras verificables *si realmente lo logramos*.

El error más frecuente en implementaciones corporativas consiste en llenar los KR con **outputs** (entregables o tareas disfrazadas) en lugar de **outcomes** (cambios observables en el comportamiento del cliente o del sistema):

- **Iniciativa (*output*):** lo que el equipo construye o ejecuta («lanzar flujo de alta guiado», «publicar 10 artículos», «migrar 3 microservicios»). Son hipótesis de trabajo, no pruebas de valor.
- **Resultado Clave (*outcome*):** el impacto medible que justifica la inversión («elevar del 29 % al 55 % la proporción de cuentas que completan su primera integración en menos de 48 horas»).

Si el equipo entrega la funcionalidad a tiempo pero la métrica de comportamiento no se mueve, la hipótesis falló y el KR obliga a cambiar de enfoque en lugar de celebrar una tarea cumplida.

## OKR comprometidos frente a aspiracionales

Mezclar obligaciones críticas con apuestas de ruptura bajo la misma regla de evaluación destruye la confianza del equipo. Separar ambos tipos fija expectativas explícitas desde el primer día:

| Dimensión | OKR comprometido (*committed*) | OKR aspiracional (*aspirational*) |
|---|---|---|
| **Calificación esperada** | 1,0 (100 % cumplido en tiempo y alcance) | 0,6 a 0,7 (ambicioso, diseñado para estirar capacidades) |
| **Gestión de capacidad** | Se reasignan recursos y se recortan otras tareas para protegerlo | Inversión acotada; si una hipótesis falla, se pivota de iniciativa |
| **Casos de uso reales** | Cumplimiento normativo, SLO contractuales, cierre de incidentes críticos | Crecimiento de activación, expansión a nuevos segmentos, saltos de eficiencia |
| **Riesgo de mal uso** | Tratarlo como opcional y fallar compromisos externos | Castigar un 0,7 como fracaso y provocar metas infladas a la baja |

## Métricas de contrapeso y desacoplamiento de bonos

La **ley de Goodhart** advierte que cuando una métrica se convierte en objetivo aislado deja de medir bien: optimizar un solo número suele degradar otra dimensión en silencio. Por eso cada KR agresivo se acompaña de una **métrica de contrapeso** (*guardrail*):

- ✗ **KR sin contrapeso ni línea base:** «Acelerar las entregas de ingeniería y mejorar el onboarding».
- ✓ **KR de impacto con línea base y contrapeso:** «Reducir el *Lead Time for Changes* de 5 días a 1 día manteniendo la tasa de fallo en despliegues ≤ 5 % y la tasa de retrabajo (*Deployment Rework Rate*) por debajo del 3 %».
- ✗ **KR disfrazado de tarea:** «Entregar el nuevo módulo de facturación v2 antes del 31 de marzo».
- ✓ **KR de impacto con contrapeso:** «Reducir errores de facturación del 4,2 % al 0,8 % de las facturas emitidas manteniendo el cierre contable mensual ≤ 2 días».

### Por qué nunca ligar OKR al bono individual

Andy Grove alertó contra convertir los OKR en fórmula mecánica de compensación, y la práctica moderna en empresas tecnológicas mantiene ambos sistemas separados. Vincular el porcentaje de KR al bono provoca **sandbagging** (negociar metas cómodas para asegurar el 1,0), elimina la ambición aspiracional, incentiva maquillar cifras y frena la colaboración entre equipos. La compensación evalúa impacto sostenido, criterio y contribución al rol, no la puntuación bruta de un trimestre.

:::callout[Regla de la línea base y el contrapeso]{type="warning"}
No apruebes ningún Resultado Clave sin línea base verificada («de X a Y») ni métrica de contrapeso explícita. Sin línea base resulta imposible saber si la meta exige un salto real o un ajuste trivial; sin contrapeso, cualquier mejora aparente puede estar ocultando fuga de clientes, deuda técnica o caída de margen.
:::
