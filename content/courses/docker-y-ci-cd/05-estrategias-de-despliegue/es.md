---
title: Estrategias de despliegue y rollback
slug: estrategias-de-despliegue-y-rollback
objective: Elegir entre rolling, blue-green, canario y feature flags, y planificar migraciones y rollbacks sin cortar el servicio.
minutes: 50
---

## Situación real

La plataforma de pagos despliega una vez por semana, de noche, con la web en mantenimiento. El último despliegue incluía una migración que borraba una columna; la versión nueva falló, el equipo intentó volver a la anterior y tampoco funcionó, porque esperaba la columna borrada. Hubo 47 minutos de pagos caídos. La dirección quiere desplegar varias veces al día, sin ventanas de mantenimiento y con una vuelta atrás que funcione siempre.

## El concepto

**Desplegar no es lanzar.** Desplegar es poner una versión en marcha en los servidores; lanzar es que los usuarios usen la funcionalidad. Separarlos reduce el riesgo de cada paso.

**Las estrategias principales:**

| Estrategia | Cómo funciona | Ventaja | Coste |
|---|---|---|---|
| Rolling | Sustituye las instancias poco a poco | Sin infraestructura adicional | Conviven dos versiones durante el cambio |
| Blue-green | Dos entornos idénticos; se cambia el tráfico de uno a otro | Rollback inmediato | Doble infraestructura durante el cambio |
| Canario | Un porcentaje pequeño del tráfico va a la versión nueva | El daño queda acotado | Requiere métricas y automatización |
| Feature flags | El código se despliega apagado y se activa por usuarios o porcentaje | Lanzamientos graduales y desactivación inmediata | Deuda si las flags no se retiran |

**El canario necesita métricas.** Se compara la versión nueva con la estable: tasa de errores, latencia p95 y métricas de negocio como pagos completados. Si empeoran, se revierte de forma automática; si no, se amplía al 25 %, 50 % y 100 %.

**Instancias preparadas para convivir.** Para que rolling y canario funcionen, las instancias deben:

- No guardar estado en memoria, como las sesiones, sino en un almacén compartido.
- Exponer una sonda de **disponibilidad** (*readiness*), que indica cuándo pueden recibir tráfico, distinta de la de **vida** (*liveness*), que indica si hay que reiniciarlas.
- Atender **SIGTERM**: dejar de aceptar peticiones, terminar las que están en curso y salir antes del plazo de gracia.

**Migraciones expand/contract.** La base de datos no vuelve atrás con el código. Por eso los cambios destructivos se dividen en pasos compatibles: primero se **expande** (añadir la columna nueva, opcional), se despliega código que escribe en ambas, se copian los datos, se despliega código que solo lee la nueva y, al final, se **contrae** (borrar la vieja). En cada paso, la versión anterior sigue funcionando y el rollback es posible.

**Construir una vez, desplegar muchas.** La misma imagen, identificada por su **digest**, se promueve de staging a producción. Para volver atrás se despliega el digest anterior, que sigue en el registro, en lugar de reconstruir nada durante un incidente.

**Medir el proceso.** Las métricas **DORA** equilibran velocidad y estabilidad: frecuencia de despliegue, tiempo de entrega de cambios, tasa de fallos de cambios y tiempo de recuperación.

## Ejemplo trabajado

**Paso 1. Instancias sin estado.** Las sesiones pasan a Redis y la API atiende SIGTERM con un cierre ordenado de 20 segundos.

**Paso 2. Sondas.** Readiness comprueba la conexión a la base de datos y la configuración cargada; liveness solo que el proceso responde.

**Paso 3. Canario automático.** Cada versión recibe el 5 % del tráfico durante 15 minutos. Si los errores superan en un 1 % a la versión estable o los pagos completados caen, se revierte sola.

**Paso 4. Migraciones seguras.** El cambio de columna que causó la caída se rehace en cinco despliegues expand/contract a lo largo de dos semanas.

**Paso 5. Resultado.** El equipo pasa de 4 despliegues al mes a 6 al día. La tasa de fallos baja y el tiempo de recuperación pasa de 47 minutos a 3, el tiempo que tarda el canario en revertir.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Migraciones destructivas en un solo paso | El rollback falla | Expand/contract |
| Sesiones en memoria | Usuarios desconectados al desplegar | Almacén de sesiones compartido |
| Sin sonda de disponibilidad | Errores al arrancar instancias | Readiness distinta de liveness |
| Ignorar SIGTERM | Errores 502 en cada despliegue | Cierre ordenado |
| Canario sin métricas | Nadie sabe si ampliar o revertir | Comparación automática con la versión estable |
| Feature flags eternas | Código lleno de condiciones muertas | Fecha de retirada para cada flag |

## Criterio profesional

- **Despliegues pequeños y frecuentes.** Cuanto menos cambia cada vez, más fácil es saber qué falló.
- **El rollback se ensaya.** Una vuelta atrás que nunca se probó no es un plan.
- **La base de datos manda.** Cada migración debe ser compatible con la versión anterior del código.
- **Automatiza la decisión.** Las métricas deciden si un canario avanza, no el optimismo del equipo.

## Checklist

- [ ] Las instancias no guardan estado en memoria.
- [ ] Hay sondas de disponibilidad y de vida separadas.
- [ ] La aplicación cierra de forma ordenada con SIGTERM.
- [ ] Las migraciones siguen el patrón expand/contract.
- [ ] El canario o blue-green revierte automáticamente con métricas.
- [ ] Se despliega por digest y la versión anterior sigue disponible.

:::callout[Idea clave]{type="key"}
Desplegar sin miedo exige tres cosas: instancias que pueden convivir y sustituirse, migraciones compatibles hacia atrás y una estrategia, canario, blue-green o flags, que limita el daño y revierte con métricas. Así se despliega a menudo y se vuelve atrás en minutos.
:::
