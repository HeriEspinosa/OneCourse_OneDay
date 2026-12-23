---
title: Estrategia de pruebas en CI
slug: estrategia-de-pruebas-en-ci
objective: Diseñar un pipeline de pruebas rápido y fiable con etapas, paralelización, selección por impacto y una política para pruebas inestables.
minutes: 50
---

## Situación real

Lorena lidera la plataforma de ingeniería de Nubaria, una empresa de software de recursos humanos con 60 desarrolladores. El pipeline de cada *pull request* tardaba 45 minutos y fallaba en una de cada cinco ejecuciones por pruebas inestables. Los desarrolladores abrían varios *pull requests* a la vez para no esperar, relanzaban la CI hasta que salía verde y, en la práctica, fusionaban sin leer los fallos.

El coste no era solo el tiempo de máquina. Un cambio tardaba de media un día en llegar a producción y, cuando la CI detectaba un error real, el autor ya estaba en otra tarea. Lorena tenía que conseguir una señal rápida y fiable sin renunciar a la protección que daban las pruebas.

## El concepto

### Etapas: fallar pronto y barato

Un buen pipeline ordena las comprobaciones de la más barata a la más cara y se detiene en cuanto algo falla:

| Etapa | Qué ejecuta | Tiempo orientativo |
|---|---|---|
| **Estática** | Formato, *lint* y comprobación de tipos | 1–2 min |
| **Unitarias** | Toda la suite unitaria | 2–4 min |
| **Integración** | Base de datos y servicios en contenedores | 4–8 min |
| **e2e críticas** | Flujos que generan ingresos | 5–10 min |
| **Completa (nocturna)** | e2e extensas, mutación y navegadores adicionales | Sin límite estricto |

El objetivo es que el *pull request* dé una señal fiable en menos de 15 minutos. Lo que no cabe en ese tiempo se mueve a una ejecución nocturna o a la cola de fusión.

### Paralelizar y seleccionar

- **Fragmentación (*sharding*):** reparte la suite entre varias máquinas. Playwright y Vitest lo admiten con `--shard=1/4`. Combínalo con *workers* en paralelo dentro de cada máquina.
- **Selección por impacto:** ejecuta primero las pruebas relacionadas con los archivos cambiados (`vitest --changed` o `vitest related`) para dar una señal en segundos, y la suite completa después o en la cola de fusión.
- **Caché:** dependencias, compilaciones y contenedores en caché evitan repetir minutos de preparación en cada ejecución.

### Política para pruebas inestables

Una prueba inestable que bloquea la CI enseña al equipo a ignorar los fallos. Una que se reintenta en silencio oculta carreras reales. La política intermedia es:

1. **Reintentos limitados en CI** (por ejemplo, 2) y un informe que marque como *flaky* toda prueba que pase al reintentar.
2. **Cuarentena con responsable y fecha:** la prueba sale del camino bloqueante, sigue ejecutándose y tiene un responsable y un plazo para arreglarla o borrarla.
3. **Métricas visibles:** tasa de pruebas inestables, duración p95 del pipeline y tiempo hasta la primera señal.

```ts
// playwright.config.ts
export default defineConfig({
  retries: process.env.CI ? 2 : 0,
  fullyParallel: true,
  reporter: [['html'], ['json', { outputFile: 'results.json' }]],
});
```

## Ejemplo trabajado

Lorena empezó midiendo: el 70 % del tiempo eran 380 pruebas e2e, y 22 de ellas causaban el 90 % de los fallos intermitentes. Movió esas 22 a cuarentena, cada una con un responsable y dos semanas de plazo. Catorce se arreglaron (datos compartidos y esperas fijas), seis se borraron porque duplicaban pruebas unitarias y dos se reescribieron como pruebas de integración.

Después reorganizó el pipeline en etapas, con la estática y las unitarias primero. Las e2e del *pull request* se redujeron a 40 flujos críticos repartidos en cuatro fragmentos; el resto pasó a la ejecución nocturna. Añadió `vitest --changed` como primer paso para dar una señal en menos de un minuto.

En seis semanas, el pipeline bajó de 45 a 13 minutos, la tasa de fallos intermitentes del 20 % al 1,5 % y el tiempo medio hasta producción de un día a tres horas. Lo más importante: cuando la CI fallaba, la gente volvía a leer el error.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Todas las pruebas en una sola etapa | Se espera 45 minutos para un error de tipos | Etapas de la más barata a la más cara |
| Reintentar sin informar | Las pruebas inestables se acumulan | Reintentos limitados y marca *flaky* visible |
| Cuarentena sin responsable ni fecha | Pruebas olvidadas para siempre | Responsable, plazo y revisión semanal |
| Ejecutar todas las e2e en cada *pull request* | Pipelines lentos y caros | Flujos críticos en el *pull request*, el resto por la noche |
| No medir el pipeline | Se optimiza a ciegas | Duración p95, tasa de inestables y tiempo hasta la señal |

## Criterio profesional

Trata la CI como un producto cuyo usuario es el equipo. Sus métricas son la velocidad de la señal y su fiabilidad: una CI rápida en la que nadie confía es tan inútil como una fiable que tarda una hora.

Cada prueba debe ganarse su sitio en el camino bloqueante. Si es lenta, inestable o duplica otra más barata, muévela, arréglala o bórrala. Borrar una prueba que no aporta también es una mejora de la suite.

## Checklist

- [ ] El pipeline tiene etapas de la más barata a la más cara.
- [ ] La señal del *pull request* llega en menos de 15 minutos.
- [ ] Las suites largas se fragmentan y se ejecutan en paralelo.
- [ ] Las pruebas afectadas por el cambio se ejecutan primero.
- [ ] Los reintentos son limitados y las pruebas *flaky* se informan.
- [ ] Cada prueba en cuarentena tiene responsable y fecha.
- [ ] Mido la duración p95 y la tasa de pruebas inestables.

:::callout[Idea clave]{type="key"}
Una CI útil da una señal rápida y fiable: etapas que fallan pronto, paralelización, selección por impacto y una política explícita para las pruebas inestables. Si el equipo relanza la CI hasta que sale verde, la suite ha dejado de proteger.
:::
