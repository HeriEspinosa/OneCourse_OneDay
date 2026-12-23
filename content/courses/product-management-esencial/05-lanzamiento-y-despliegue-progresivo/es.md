---
title: Lanzamiento y despliegue progresivo con salvaguardas
slug: lanzamiento-y-despliegue-progresivo
objective: Planificar lanzamientos con feature flags, despliegue por fases y métricas salvaguarda, y decidir con datos si ampliar, mantener o revertir.
minutes: 50
---

## Situación real

Los recordatorios con reprogramación de Agendo están listos. El director comercial quiere activarlos el lunes para todas las clínicas y anunciarlos en un seminario web. El año pasado, una funcionalidad lanzada así provocó una avalancha de tickets: falló con los calendarios compartidos, nadie sabía cómo desactivarla y hubo que publicar una corrección de urgencia un viernes por la noche. Paula, la product manager, quiere lanzar rápido, pero con la posibilidad de frenar a tiempo y con reglas claras para decidir cada paso.

## El concepto

**Desplegar no es lanzar.** Con los ***feature flags*** (interruptores de funcionalidad), el código llega a producción desactivado y se activa después, para quien se decida. Esto separa dos decisiones: la técnica, que es desplegar, y la de producto, que es lanzar. Además, ofrece un **interruptor de emergencia**: si algo falla, se desactiva en segundos sin publicar otra versión.

**Despliegue progresivo.** La exposición sube por pasos y en cada uno se mide:

1. **Equipo interno:** se prueba en uso real.
2. **Clientes piloto:** clientes elegidos que aceptan probarlo.
3. **Porcentajes crecientes:** por ejemplo, 1 %, 5 %, 25 %, 50 % y 100 % de las cuentas.

Si algo sale mal, el daño queda limitado a una parte pequeña de los usuarios.

**Reglas de decisión escritas antes.** En cada paso, el equipo aplica reglas acordadas en el PRD:

| Situación | Decisión |
|---|---|
| Una salvaguarda se rompe (errores, latencia, quejas) | **Revertir**, aunque la muestra sea pequeña |
| No hay muestra suficiente | **Esperar** |
| La mejora alcanza el objetivo | **Ampliar** al siguiente paso |
| La mejora no alcanza el objetivo | **Mantener** e investigar |

Las salvaguardas se evalúan primero: un problema de errores o de rendimiento es una señal de seguridad y no espera a que haya muestra.

**Niveles de lanzamiento.** No todo merece el mismo esfuerzo comercial. Muchos equipos clasifican los lanzamientos en niveles:

- **Nivel 1:** cambio grande que afecta al posicionamiento; incluye anuncio, formación a ventas y soporte, y comunicación a clientes.
- **Nivel 2:** mejora relevante; incluye notas de versión y formación a soporte.
- **Nivel 3:** cambio menor; basta con una nota en el registro de cambios.

**Preparar a los equipos.** Soporte necesita saber qué cambia y cómo desactivarlo para una cuenta. Ventas necesita saber qué puede prometer y qué no. Sin esta preparación, el lanzamiento genera tickets y promesas imposibles.

**El lanzamiento no es el final.** Tras llegar al 100 %, se revisa a las cuatro u ocho semanas si se movió el resultado, no solo si se usa la funcionalidad. Y se elimina el feature flag: los interruptores olvidados se acumulan como deuda técnica.

## Ejemplo trabajado

Paula acuerda con el trío y con ventas un plan de despliegue.

1. **Métricas.** Métrica principal: el porcentaje de citas confirmadas o reprogramadas desde el mensaje. La base, con el correo antiguo, es del 20 %. Objetivo para ampliar: al menos un 5 % de mejora relativa. Salvaguardas: la tasa de error no sube más de 0,2 puntos y la latencia p95 no sube más de un 10 %. Muestra mínima: 5.000 citas por paso.
2. **Interno y piloto.** Una semana en las clínicas del propio equipo y diez clínicas piloto. Aparece un fallo con los calendarios compartidos y se corrige antes de exponer a nadie más.
3. **Paso del 5 %.** Con 6.000 citas, la métrica sube al 21,5 %, una mejora del 7,5 %. Los errores pasan del 0,4 % al 0,5 % y la latencia, de 800 a 840 ms. Todo está en verde: se amplía al 25 %.
4. **Paso del 25 %.** Dos días después, los errores suben al 0,9 % por un límite del proveedor de SMS. La salvaguarda se rompe: se desactiva con el interruptor de emergencia, sin esperar a más datos. Ingeniería añade una cola de envíos y se retoma en el 5 %.
5. **Lanzamiento comercial.** Es un lanzamiento de nivel 1: el seminario web se hace cuando se llega al 100 %, con soporte formado y un artículo de ayuda publicado.
6. **Revisión.** Seis semanas después, el absentismo en las clínicas con recordatorios ha bajado del 12 % al 8,5 %, y se retira el feature flag.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Activarlo para todos a la vez | Un fallo afecta a todos | Despliegue progresivo |
| Lanzar sin interruptor de emergencia | Revertir exige otra versión | Feature flags |
| Decidir cada paso por intuición | Gana quien presiona más | Reglas escritas en el PRD |
| Esperar muestra con una salvaguarda rota | El daño crece | Revertir en cuanto se rompe |
| Anunciar antes de estar listo | Promesas y tickets | Anunciar al completar el despliegue |
| Olvidar los flags | Deuda técnica | Retirarlos tras el lanzamiento |

## Criterio profesional

Quien gestiona producto con criterio separa desplegar de lanzar y diseña cada lanzamiento como una serie de pasos con reglas escritas. Mide una métrica principal y varias salvaguardas, revierte sin dudar cuando una se rompe y amplía solo con muestra suficiente. Ajusta el esfuerzo comercial al nivel del lanzamiento, prepara a soporte y ventas, y no da el trabajo por terminado hasta comprobar el efecto en el resultado.

## Checklist

- [ ] La funcionalidad está detrás de un feature flag.
- [ ] Hay un interruptor de emergencia probado.
- [ ] Los pasos de exposición están definidos.
- [ ] Hay métrica principal, salvaguardas y muestra mínima.
- [ ] Las reglas de decisión están escritas antes.
- [ ] Soporte y ventas están preparados.
- [ ] El esfuerzo de comunicación corresponde al nivel del lanzamiento.
- [ ] Se revisa el resultado y se retira el flag.

:::callout[Idea clave]{type="key"}
Separa desplegar de lanzar: activa por pasos con un feature flag, revierte en cuanto se rompa una salvaguarda y amplía solo cuando la mejora y la muestra lo justifiquen.
:::
