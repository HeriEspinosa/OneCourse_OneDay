---
title: Modularidad, cohesión y acoplamiento
slug: modularidad-y-acoplamiento
objective: Evaluar fronteras entre módulos según cohesión, acoplamiento, connascence y la regla de dependencias para aislar el cambio.
minutes: 50
---

## Situación real

Andrea es la desarrolladora principal de un SaaS de facturación con seis años de historia. Cuando el gobierno cambió el tipo de IVA reducido, el equipo tuvo que tocar 14 archivos repartidos en seis carpetas: controladores, utilidades, plantillas de PDF, informes y dos servicios que calculaban el impuesto cada uno a su manera. Un cálculo olvidado generó facturas incorrectas durante una semana.

El código está organizado por capas técnicas (`controllers/`, `services/`, `utils/`) y casi todo depende de casi todo: el módulo de clientes importa facturación, facturación importa clientes y ambos importan un `utils` de 4 000 líneas. Cualquier cambio pequeño rompe algo lejano, y los nuevos desarrolladores tardan meses en sentirse seguros. Andrea quiere fronteras que hagan que cada cambio de negocio toque un solo lugar.

## El concepto

**Cohesión y acoplamiento.** Un módulo es **cohesivo** cuando lo que contiene cambia por las mismas razones; está **poco acoplado** cuando puede cambiar sin obligar a cambiar a otros. El objetivo es alta cohesión dentro de cada módulo y bajo acoplamiento entre módulos. El síntoma clásico de lo contrario es la **cirugía de escopeta**: un cambio de negocio obliga a tocar muchos sitios.

**Organizar por capacidad de negocio.** Agrupar por tipo técnico (todos los controladores juntos) dispersa cada funcionalidad. Agrupar por capacidad (facturación, impuestos, clientes) concentra lo que cambia junto. Cada módulo expone una interfaz pública pequeña y oculta el resto.

**Connascence.** Es un vocabulario más preciso para el acoplamiento: dos elementos son connascentes si cambiar uno obliga a cambiar el otro. Hay formas débiles y fuertes:

| Tipo | Ejemplo | Fuerza |
|---|---|---|
| De nombre | Llamar a `calculateTax()` | Débil |
| De tipo | Pasar un `Money` en lugar de un `number` | Débil |
| De significado | Usar `3` para «factura anulada» en varios sitios | Media |
| De posición | Argumentos que deben ir en un orden concreto | Media |
| De algoritmo | Dos servicios que calculan el impuesto con la misma fórmula copiada | Fuerte |
| De ejecución o tiempo | Llamadas que deben ocurrir en un orden o momento | Fuerte |

La regla práctica: convierte las formas fuertes en débiles (un enum en lugar de un número mágico, un objeto en lugar de muchos argumentos) y, cuanto más fuerte sea una connascence, más cerca deben estar los elementos implicados, idealmente en el mismo módulo.

**Regla de dependencias y estabilidad.** Las dependencias deben apuntar hacia lo más estable. La **inestabilidad** de un módulo se mide como `I = Ce / (Ca + Ce)`, donde `Ce` son sus dependencias salientes y `Ca` las entrantes. Un módulo del que dependen muchos y que no depende de nadie (`I` cercano a 0) debe ser estable y abstracto; uno que depende de muchos (`I` cercano a 1) puede cambiar con libertad. Los **ciclos** de dependencias son especialmente dañinos: obligan a entender, probar y desplegar juntos todos los módulos del ciclo.

**Hacer cumplir las fronteras.** Las fronteras que solo existen en un diagrama se erosionan. Herramientas como dependency-cruiser, eslint-plugin-boundaries, las reglas de módulos de Nx o ArchUnit fallan la *build* cuando alguien importa lo que no debe.

## Ejemplo trabajado

Andrea mapea el cambio del IVA y descubre que el cálculo de impuestos aparece en tres formas copiadas: connascence de algoritmo repartida por el código. Crea un módulo `tax` con una única función pública que recibe un concepto y una fecha y devuelve el impuesto aplicable. Facturación, informes y PDF llaman a esa función; la fórmula vive en un solo sitio.

Después mide las dependencias. El módulo `tax` tiene 5 dependencias entrantes y 0 salientes: `I = 0 / (5 + 0) = 0`, muy estable, como debe ser una regla de negocio central. `billing` tiene 6 salientes y 2 entrantes: `I = 6 / 8 = 0,75`, un módulo que orquesta y puede cambiar. El problema es el ciclo entre `billing` y `customers`: facturación lee datos del cliente, y clientes consulta el saldo pendiente en facturación.

Para romperlo, define en `customers` una interfaz `OutstandingBalanceProvider` que `billing` implementa: clientes depende de una abstracción propia, no del módulo de facturación. El `utils` gigante se reparte entre los módulos que realmente usan cada función.

Por último, añade dependency-cruiser al CI con dos reglas: ningún ciclo entre módulos y nadie importa archivos internos de otro módulo, solo su `index.ts`. El siguiente cambio de impuestos toca dos archivos del módulo `tax` y sus pruebas.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Organizar solo por capas técnicas | Cada funcionalidad repartida por todo el código | Módulos por capacidad de negocio |
| Lógica de negocio copiada | Connascence de algoritmo y errores al cambiar | Una única implementación en su módulo |
| Ciclos entre módulos | Imposible cambiar o probar uno solo | Invertir la dependencia o usar eventos |
| Un `utils` común para todo | Todo depende de todo | Repartir utilidades por módulo |
| Fronteras sin herramientas | Erosión gradual | Reglas de dependencias en el CI |

## Criterio profesional

Mide la calidad de una modularización por los cambios reales: toma las últimas diez peticiones de negocio y cuenta cuántos módulos tocó cada una. Si la respuesta suele ser «muchos», las fronteras no siguen al negocio.

Usa la connascence para conversar con precisión. «Está acoplado» no dice nada; «hay connascence de algoritmo entre estos tres servicios» indica qué hay que cambiar y hacia dónde.

Protege las fronteras con automatización desde el primer día. Una regla en el CI cuesta minutos; reconstruir una arquitectura erosionada cuesta meses.

## Checklist

- [ ] Los módulos se organizan por capacidad de negocio.
- [ ] Cada módulo expone una interfaz pública pequeña.
- [ ] Las connascence fuertes están dentro del mismo módulo.
- [ ] No hay ciclos de dependencias entre módulos.
- [ ] Una herramienta en el CI hace cumplir las reglas de dependencias.

:::callout[Idea clave]{type="key"}
Agrupa lo que cambia junto y separa lo que cambia por razones distintas: módulos por capacidad de negocio, connascence fuerte solo dentro de un módulo, dependencias hacia lo estable, sin ciclos, y reglas automáticas en el CI para que las fronteras no se erosionen.
:::
