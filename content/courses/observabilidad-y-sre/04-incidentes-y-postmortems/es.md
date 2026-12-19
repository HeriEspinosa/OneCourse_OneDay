---
title: Respuesta a incidentes P1 y postmortems sin culpa
slug: incidentes-y-postmortems
objective: Conducir un incidente P1 en producción aplicando comando de incidentes, mitigación prioritaria, comunicación y postmortem sin culpa.
minutes: 50
---

## Comando de incidentes en un P1

Cuando una alerta de quema rápida confirma impacto grave sobre usuarios —caída del checkout, errores masivos o pérdida de integridad—, se declara un **incidente P1**. Sin coordinación explícita, diez ingenieros reinician pods y editan tablas al mismo tiempo mientras clientes y directivos bombardean Slack con preguntas.

El **Incident Command System (ICS)** adaptado a SRE divide la respuesta en roles claros y no solapados:

| Rol | Responsabilidad principal | Qué evita hacer |
|---|---|---|
| **Incident Commander (IC)** | Toma decisiones, asigna hipótesis, controla tiempos y alcance | Depurar en consola o ejecutar comandos destructivos |
| **Operations Lead (Ops)** | Ejecuta mitigaciones, *rollbacks* y diagnóstico técnico | Responder a clientes o dirección directamente |
| **Communications Lead (Comms)** | Actualiza la página de estado pública y canales internos cada 15–30 min | Prometer plazos sin confirmación del IC |
| **Scribe** | Registra acciones, métricas clave y decisiones con hora UTC | Intervenir en cambios técnicos |

En equipos pequeños una persona puede combinar Comms y Scribe, pero **el IC nunca debe mezclarse con Ops**: perder la visión global durante una crisis alarga la recuperación.

## Mitigar primero, diagnosticar después

El objetivo inmediato de un P1 es **detener el daño y restaurar el SLI**, no encontrar la causa raíz perfecta mientras los clientes fallan. Antes de depurar durante una hora, evalúa acciones reversibles de alto impacto:

- **Rollback** del último despliegue o migración compatible hacia atrás.
- Desactivar un **feature flag** recién habilitado.
- **Drenar tráfico** de una región o zona degradada, activar degradación controlada o escalar capacidad.

Solo dedica 1–2 minutos a capturar volcados mínimos (trazas OTel activas, estado del pool o perfil de CPU) si el reinicio borraría la evidencia, y mitiga de inmediato. El diagnóstico profundo ocurre después, sin presión de clientes.

## Comunicación disciplinada durante la crisis

El silencio genera pánico e interrupciones constantes al equipo de Ops. Cada actualización externa o ejecutiva sigue una estructura fija: **qué funcionalidad está degradada**, **qué mitigación está en curso** y **a qué hora exacta llegará el próximo parte**. Evita compartir trazas internas crudas, especular sobre culpables o inventar ETAs optimistas.

## Postmortem sin culpa (blameless)

Una vez resuelto el incidente, el equipo elabora un **postmortem sin culpa** (*blameless postmortem*). En sistemas distribuidos complejos, ningún fallo grave se explica simplemente por «error humano»: la pregunta útil es qué permitió que una acción cotidiana rompiera producción sin red de seguridad.

Un postmortem accionable incluye cinco piezas: resumen de impacto (duración, usuarios y porcentaje de *error budget* quemado), línea de tiempo UTC, factores contribuyentes sistémicos, qué funcionó bien y **acciones preventivas con responsable único y fecha** (por ejemplo, despliegue canario con rollback automático por *burn rate*, *statement timeout* en DB o pruebas de carga en *staging*). Además, sus tiempos alimentan directamente las métricas DORA de recuperación (*Failed Deployment Recovery Time*) y retrabajo (*Deployment Rework Rate*).

## Antipatrones frecuentes

- ✗ El IC se pone a escribir consultas SQL mientras nadie coordina → ✓ Delegar la ejecución en Ops y mantener el tablero de decisiones.
- ✗ Aplicar DDL bloqueante en vivo sin probar antes de revertir un despliegue → ✓ Priorizar el *rollback* probado y arreglar la causa raíz en frío.
- ✗ Cerrar el postmortem con «tener más cuidado en las revisiones» → ✓ Implantar barreras técnicas verificables con dueño y plazo.

:::callout[La cultura sin culpa reduce el tiempo de recuperación]{type="key"}
Castigar a quien tocó el último despliegue oculta fallos y retrasa futuras escalaciones. Asumir buena fe acelera la transparencia durante el incidente y transforma cada caída en defensas permanentes.
:::
