---
title: Especificaciones y PRDs claros orientados al problema
slug: especificaciones-y-prd-efectivos
objective: Redactar y defender un PRD conciso que defina problema, evidencia, criterio de éxito y no-objetivos frente a solicitudes contradictorias.
minutes: 45
---

## Del PRD enciclopédico al documento vivo de decisión

Un PRD tradicional de cuarenta páginas que especifica cada botón y tabla de base de datos antes de hablar con diseño o ingeniería falla por diseño: congela supuestos no validados y queda obsoleto en la primera semana. En equipos modernos, el proceso empieza con un **1-pager** breve para alinear el problema antes del descubrimiento y evoluciona hacia un **PRD (Product Requirements Document)** vivo y conciso.

Su función no es microgestionar píxeles ni arquitectura de código, sino construir un **entendimiento compartido** sobre qué problema resolvemos, qué evidencia lo respalda, cómo mediremos el éxito y qué fronteras acotan esta entrega.

## Anatomía mínima de un PRD accionable

Un buen PRD cabe en dos o tres páginas escaneables y responde seis bloques concretos:

| Bloque | Qué responde | Señal de calidad |
|---|---|---|
| **Problema y contexto** | Quién sufre la fricción, cuándo ocurre y por qué importa ahora | Conectado a la estrategia o a un OKR activo |
| **Evidencia** | Qué datos cuantitativos y cualitativos prueban el problema | Separa hechos verificados de hipótesis abiertas |
| **Criterios de éxito y salvaguardas** | Qué métrica debe mejorar y qué no puede degradarse (*guardrails*) | Incluye línea base, meta y ventana de medición |
| **Alcance y casos borde** | Qué flujos entran en v1, permisos, errores y restricciones regulatorias | Describe comportamiento esperado sin dictar código |
| **Fuera de alcance (*Non-goals*)** | Qué peticiones adyacentes NO se construirán en esta versión | Incluye el criterio para reconsiderarlas después |
| **Riesgos y lanzamiento** | Preguntas abiertas, dependencias, *feature flags* y criterio de *rollback* | Define despliegue progresivo y dueño de cada riesgo |

Las **métricas salvaguarda (*guardrails*)** evitan victorias pírricas: si automatizas recordatorios de pago para cobrar antes, pero suben las quejas por spam o los tickets de soporte, el resultado neto perjudica al producto.

## Antipatrones y defensa del alcance ante stakeholders

El mayor desgaste alrededor de un PRD no ocurre al escribirlo, sino al revisarlo cuando ventas, soporte y dirección intentan añadir peticiones contradictorias. Dos pares de prácticas marcan la diferencia:

- ✗ **Especificar una solución sin problema ni *non-goals*:** «Añadir exportación a PDF con 12 filtros y plantilla personalizable».
- ✓ **Anclar en evidencia y acotar v1 explícitamente:** «En v1 reducimos el tiempo de cierre exportando CSV con columnas estándar; los PDF con marca personalizada quedan fuera de alcance hasta validar adopción superior al 30 %».
- ✗ **Aceptar añadidos en pasillos o rechazarlos sin explicar el *trade-off*:** ceder en silencio infla el plazo; negarse por autoridad rompe la confianza con negocio.
- ✓ **Negociar con el mismo marco de decisión:** si entra una petición nueva sin ampliar capacidad, se hace visible qué sale de v1, qué métrica se sacrifica o qué evidencia falta para justificar el cambio.

:::callout[La sección de Non-goals es tu mejor defensa contra el scope creep]{type="key"}
Cuando un PRD no declara explícitamente qué queda fuera, cada stakeholder asume en silencio que su caso especial está incluido. Revisar y acordar los *non-goals* por escrito con diseño, ingeniería y negocio antes de desarrollar ahorra semanas de fricción en la entrega.
:::
