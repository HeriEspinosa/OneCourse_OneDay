---
title: Liderar la adopción de IA en un equipo de ingeniería
slug: adopcion-de-ia-en-ingenieria
objective: Planificar la adopción de asistentes de IA en ingeniería con una política clara, lotes pequeños, revisión rigurosa y métricas que midan el impacto real.
minutes: 50
---

## Situación real

Alberto es director de ingeniería en Segurline, una aseguradora digital con 45 ingenieros. Cada persona usa el asistente de IA que prefiere, algunos con cuentas personales, y nadie sabe qué código o datos de clientes se están enviando a servicios externos. La dirección ha leído que la IA «duplica la productividad» y pregunta por qué no se nota. Mientras tanto, los *pull requests* han crecido mucho, las revisiones se acumulan y la tasa de fallo en producción ha subido. Alberto tiene que convertir un uso desordenado en una adopción que mejore los resultados.

## El concepto

**La IA como amplificador.** El informe DORA 2025 sobre desarrollo de software asistido por IA, basado en casi 5 000 profesionales, encontró que alrededor del 90 % ya usa IA en su trabajo, y que la IA **amplifica** lo que ya existe: refuerza a las organizaciones con buenas prácticas y agrava los problemas de las que no las tienen. Sin buenas bases, escribir código más rápido solo genera más trabajo a medio hacer.

**Las bases que importan.** DORA propone un modelo de siete capacidades que multiplican el beneficio de la IA. Entre ellas:

- **Una política clara sobre IA:** qué herramientas están aprobadas, qué datos se pueden usar y para qué.
- **Un ecosistema de datos sano** y datos internos accesibles para los asistentes de forma segura.
- **Control de versiones sólido**, con cambios frecuentes y vuelta atrás fácil.
- **Trabajo en lotes pequeños**, porque la IA genera bloques grandes de código difíciles de revisar.
- **Foco en el usuario**, para no producir más funcionalidades sin valor.

**Riesgos que gestionar.**

| Riesgo | Ejemplo | Medida |
|---|---|---|
| Fuga de datos | Código o datos de clientes en herramientas no aprobadas | Herramientas aprobadas con acuerdos de tratamiento de datos |
| Calidad | Código plausible pero incorrecto o inseguro | Pruebas obligatorias y revisión humana |
| Revisión saturada | *Pull requests* enormes | Límite de tamaño y lotes pequeños |
| Exceso de confianza | Aceptar sugerencias sin entenderlas | Quien envía el cambio responde de él |
| Agentes con permisos | Un agente ejecuta acciones no deseadas | Permisos mínimos y aprobación humana |

**Medir el impacto real.** El porcentaje de sugerencias aceptadas o las líneas generadas no dicen nada del valor. Se mide con lo mismo que antes: las métricas DORA de flujo y estabilidad, encuestas de experiencia del equipo y resultados para el usuario. La mejor forma de saberlo es un **piloto** con equipos que usan la herramienta y otros que todavía no, comparando antes y después.

**Las personas.** La adopción cambia el trabajo: hay que formar, compartir buenas prácticas y cuidar que las personas con menos experiencia sigan aprendiendo los fundamentos, no solo a pedir código.

## Ejemplo trabajado

Alberto organiza la adopción en tres fases:

1. **Política.** Aprueba una herramienta con acuerdo empresarial que no usa el código para entrenar modelos, prohíbe las cuentas personales y define qué datos nunca se envían. Los agentes solo pueden abrir *pull requests*, no desplegar.
2. **Piloto de seis semanas** con dos equipos, comparados con otros dos. Resultado: el tiempo de entrega baja un 20 %, pero el tamaño medio de los *pull requests* sube un 60 % y la tasa de fallo pasa del 8 % al 13 %.
3. **Ajustes.** Límite de tamaño de los *pull requests*, pruebas obligatorias para el código generado y una guía de revisión. Tras otras seis semanas, la tasa de fallo vuelve al 8 % y el tiempo de entrega mantiene una mejora del 18 %.

Alberto presenta a la dirección estas cifras en lugar de promesas de productividad, y extiende la adopción al resto de equipos con formación y una comunidad interna de buenas prácticas.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Dejar que cada uno use lo que quiera | Riesgo de fuga de datos | Política y herramientas aprobadas |
| Medir sugerencias aceptadas | No dice nada del valor | DORA, experiencia del equipo y usuario |
| Pull requests gigantes | Revisión saturada y más fallos | Lotes pequeños y límites de tamaño |
| Confiar sin revisar | Errores y vulnerabilidades | Pruebas y revisión humana |
| Agentes con permisos amplios | Acciones no deseadas | Permisos mínimos y aprobación |
| Prometer «el doble de productividad» | Expectativas imposibles | Piloto medido y comunicación honesta |

## Criterio profesional

Quien lidera la adopción de IA con criterio empieza por las bases: política clara, datos protegidos, lotes pequeños y buena revisión. Mide el impacto con las métricas de siempre y un piloto comparado, no con el entusiasmo del momento. Gestiona los riesgos de calidad y seguridad, y limita lo que pueden hacer los agentes. Cuida que el equipo siga aprendiendo. Y comunica a la dirección resultados reales, incluidos los problemas, para que las expectativas sean razonables.

## Checklist

- [ ] Hay una política de IA con herramientas aprobadas.
- [ ] Está claro qué datos nunca se envían.
- [ ] Los agentes tienen permisos mínimos.
- [ ] Hay límites al tamaño de los cambios.
- [ ] El código generado pasa pruebas y revisión humana.
- [ ] El impacto se mide con DORA y experiencia del equipo.
- [ ] Hubo un piloto con comparación.
- [ ] Hay formación y una comunidad de buenas prácticas.

:::callout[Idea clave]{type="key"}
La IA amplifica lo que ya existe: con malas bases, solo produce más código a revisar y más fallos. Primero política, lotes pequeños y buena revisión; después, mide el impacto real con un piloto.
:::
