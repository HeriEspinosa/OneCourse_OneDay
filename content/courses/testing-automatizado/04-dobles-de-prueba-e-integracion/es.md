---
title: Dobles de prueba y pruebas de integración
slug: dobles-de-prueba-e-integracion
objective: Elegir el doble de prueba adecuado y diseñar pruebas de integración con base de datos real, red simulada y contratos entre servicios.
minutes: 50
---

## Situación real

Julia trabaja en Rutas Norte, una empresa de logística que expone una API de seguimiento de envíos. Las pruebas unitarias estaban en verde y con buena cobertura, pero en producción fallaron dos cosas en un mes. Una consulta SQL que funcionaba con el *mock* del repositorio devolvía resultados duplicados con PostgreSQL real. Y el servicio de facturación de otro equipo cambió el nombre de un campo de `amount` a `total`, y nadie se enteró hasta que las facturas salieron a cero.

Las pruebas comprobaban cada pieza por separado con dobles que se comportaban como el equipo *creía* que se comportaba el mundo real. Faltaban pruebas que comprobaran las piezas juntas: el código contra una base de datos de verdad y el contrato con el servicio de otro equipo.

## El concepto

### Tipos de dobles de prueba

Un **doble de prueba** sustituye una dependencia real durante una prueba. No todos son iguales:

| Doble | Qué hace | Ejemplo |
|---|---|---|
| **Dummy** | Rellena un parámetro que no se usa | Un objeto vacío como *logger* |
| **Stub** | Devuelve respuestas fijas | Un servicio de tipos de cambio que siempre devuelve 1,1 |
| **Spy** | Registra cómo se le llamó | `vi.fn()` o `vi.spyOn()` para comprobar que se envió un correo |
| **Mock** | Spy con expectativas sobre las llamadas | «Debe llamarse una vez con este pedido» |
| **Fake** | Implementación funcional simplificada | Un repositorio en memoria con un `Map` |

Los *fakes* y los *stubs* producen pruebas que comprueban resultados; los *mocks* producen pruebas que comprueban interacciones. Las primeras sobreviven mejor a una refactorización. Usa *spies* y *mocks* solo cuando la interacción es el comportamiento: enviar un correo, publicar un evento o cobrar.

### Pruebas de integración con dependencias reales

Una **prueba de integración** comprueba que tu código funciona con la dependencia de verdad. Para bases de datos, **Testcontainers** arranca un contenedor de PostgreSQL (o Redis, o Kafka) para la prueba y lo destruye al final. Así detectas errores de SQL, migraciones, índices únicos y transacciones que un *mock* nunca revelaría.

```ts
const container = await new PostgreSqlContainer('postgres:17').start();
const db = createDb(container.getConnectionUri());
await migrate(db);

const repo = new ShipmentRepository(db);
await repo.save(shipment('SHP-1', 'in_transit'));
expect(await repo.findByStatus('in_transit')).toHaveLength(1);
```

Para HTTP, **MSW** (*Mock Service Worker*) intercepta las peticiones a nivel de red: tu código usa su cliente HTTP real y MSW responde. Es más fiel que sustituir el módulo `fetch` con `vi.mock()`.

### Pruebas de contrato

Cuando dos equipos se comunican por API, una **prueba de contrato** dirigida por el consumidor (con herramientas como Pact) registra qué espera el consumidor: campos, tipos y códigos de estado. El proveedor verifica ese contrato en su propia CI. Si renombra `amount` a `total`, su CI falla antes de desplegar.

### Dónde poner el esfuerzo

La pirámide clásica pide muchas unitarias, menos de integración y pocas e2e. En aplicaciones con mucha integración (APIs sobre bases de datos), el **trofeo de pruebas** da más peso a la integración. No hay una forma universal: pon cada comprobación en el nivel más barato que la detecte de forma fiable.

## Ejemplo trabajado

Julia reprodujo primero el error de los duplicados con una prueba de integración en Testcontainers: un envío con dos eventos de seguimiento salía dos veces por un `JOIN` sin `DISTINCT`. La prueba falló en rojo, se corrigió la consulta y quedó en la suite. Sustituyó el *mock* del repositorio por un *fake* en memoria para las pruebas unitarias de la lógica de negocio, y dejó las consultas reales para las pruebas de integración.

Para facturación, propuso un contrato con Pact. Su servicio declaraba que necesitaba `amount` como número y `currency` como texto. El equipo de facturación añadió la verificación a su CI. Dos meses después, un cambio de nombre falló en su *pull request* y se resolvió con una versión nueva del campo, sin incidencia.

La suite de integración tardaba cuatro minutos. Julia la ejecutó en paralelo con un contenedor por *worker* y la dejó en la CI de cada *pull request*.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Simular la base de datos en todas las pruebas | Errores de SQL que llegan a producción | Pruebas de integración con Testcontainers |
| `vi.mock()` de cada módulo interno | Pruebas acopladas a la implementación | *Fakes* en fronteras, código real dentro |
| Base de datos compartida entre pruebas | Pruebas que dependen del orden | Contenedor o transacción por prueba |
| Confiar en la documentación de otro equipo | Cambios incompatibles descubiertos en producción | Pruebas de contrato verificadas en su CI |
| Comprobar llamadas cuando importa el resultado | Pruebas frágiles | Comprobar el estado o la respuesta |

## Criterio profesional

Pregúntate qué mentira introduce cada doble. Un *stub* del reloj es inofensivo; un *mock* de la base de datos asume que tu SQL es correcto, que es justo lo que querías comprobar. Cuanto más compleja es la dependencia, más valor tiene probar contra la real.

Las pruebas de integración cuestan más tiempo, así que elige bien qué cubren: consultas, migraciones, transacciones y serialización. La lógica de negocio pura sigue siendo terreno de las unitarias.

## Checklist

- [ ] Sé qué tipo de doble uso y por qué.
- [ ] Prefiero *fakes* y *stubs* a *mocks* salvo que la interacción sea el comportamiento.
- [ ] Las consultas y migraciones se prueban contra la base de datos real.
- [ ] Las llamadas HTTP se simulan a nivel de red.
- [ ] Las APIs entre equipos tienen pruebas de contrato.
- [ ] Cada prueba de integración tiene su propio estado aislado.

:::callout[Idea clave]{type="key"}
Cada doble de prueba es una suposición sobre el mundo real. Usa dobles en las fronteras simples y comprueba las complejas con pruebas de integración contra dependencias reales y contratos verificados por el otro equipo.
:::
