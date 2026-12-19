---
title: Opportunity Solution Trees y descubrimiento continuo
slug: arboles-de-oportunidades
objective: Construir un Opportunity Solution Tree conectado a un outcome medible y comparar múltiples soluciones por oportunidad.
minutes: 45
---

## Qué hace continuo al Product Discovery

Investigar solo antes de iniciar un proyecto grande convierte el descubrimiento en una fase puntual que caduca en cuanto cambia el mercado. Teresa Torres definió el **descubrimiento continuo** (*Continuous Discovery Habits*, 2021) como un hábito sostenido con dos condiciones operativas: el **trío de producto** (Product Manager, Product Designer y Tech Lead o ingeniero de referencia) mantiene **contacto semanal con clientes** y ejecuta actividades ligeras de investigación orientadas a un **resultado deseado** (*desired outcome*).

El trío decide qué construir mientras entrega software cada semana, en lugar de delegar entrevistas a un equipo aislado que devuelve informes semanas después. Para que ese hábito mueva métricas reales, la conversación con clientes debe centrarse en **relatos concretos del pasado reciente** («cuéntame la última vez que cerraste una factura con incidencias»), nunca en opiniones sobre funciones futuras («¿usarías un panel con alertas?»).

## Anatomía del Opportunity Solution Tree (OST)

El **Opportunity Solution Tree (OST)** es un mapa visual que conecta un objetivo cuantificable de negocio con el trabajo diario de diseño e ingeniería sin saltar directo a funcionalidades cerradas. Su jerarquía tiene cuatro niveles estrictos:

| Nivel del OST | Qué contiene | Pregunta que responde | Error típico |
|---|---|---|---|
| **1. Resultado deseado** | Un *product outcome* medible (cambio de comportamiento dentro del producto) | ¿Qué cambio observable en usuarios impulsa el negocio? | Fijar un *output* («lanzar módulo X») o una métrica demasiado lejana |
| **2. Oportunidades** | Necesidades, dolores o deseos reales expresados por clientes, agrupados en árbol | ¿Dónde sufre o queda insatisfecho el usuario hoy? | Disfrazar soluciones como oportunidades |
| **3. Soluciones** | Mínimo tres ideas distintas generadas solo para la oportunidad objetivo | ¿De qué maneras diferentes podríamos resolver esta oportunidad? | Evaluar una sola idea en modo «sí o no» |
| **4. Pruebas de supuestos** | Experimentos rápidos bajo cada solución candidata | ¿Qué evidencia barata respalda o refuta cada solución? | Programar la primera idea para «probarla en producción» |

Diferenciar el tipo de resultado en la raíz evita frustración. Un **business outcome** (por ejemplo, aumentar ingresos recurrentes anuales un 15 %) depende de ventas, precios y soporte; un **product outcome** (por ejemplo, elevar del 38 % al 55 % las cuentas que completan su primer flujo colaborativo en siete días) está bajo influencia directa del trío y predice el resultado de negocio.

## Separar oportunidades reales de soluciones disfrazadas

El error más frecuente al construir un OST consiste en redactar soluciones dentro de las cajas de oportunidad, lo que cierra el espacio de exploración antes de empezar:

- ✗ **Solución disfrazada:** «Los clientes necesitan un botón para exportar tablas a Excel».
- ✓ **Oportunidad real:** «Los analistas no pueden compartir el cierre mensual con dirección sin rehacer las cifras manualmente». Esta formulación habilita comparar soluciones dispares: enlace compartible en solo lectura, envío programado, conector nativo de BI o exportación estructurada.
- ✗ **Árbol vertical de una sola rama:** un *outcome*, una oportunidad y una única solución elegida de antemano.
- ✓ **Árbol priorizado con contraste:** descomponer una oportunidad grande en sub-oportunidades manejables, elegir **una oportunidad objetivo** evaluando tamaño/frecuencia, impacto en el *outcome*, factores de mercado y encaje estratégico, y generar al menos tres soluciones en paralelo para esa rama.

:::callout[Regla de «comparar y contrastar»]{type="key"}
Evita decisiones binarias del tipo «¿deberíamos construir la solución A?», muy vulnerables al sesgo de confirmación. Pregunta siempre «¿cuál de estas tres soluciones resuelve mejor esta oportunidad objetivo?» y somete sus supuestos críticos a prueba antes de elegir.
:::
