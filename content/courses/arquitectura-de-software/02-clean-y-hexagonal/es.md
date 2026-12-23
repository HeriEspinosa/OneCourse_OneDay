---
title: Clean Architecture y Arquitectura Hexagonal
slug: clean-y-hexagonal
objective: Implementar un caso de uso en TypeScript que dependa solo de puertos inyectados y permanezca aislado de la infraestructura.
minutes: 50
---

## Situación real

Iván trabaja en el checkout de una tienda online escrita en Node.js. La función que crea un pedido tiene 400 líneas: recibe la petición HTTP, consulta PostgreSQL con SQL incrustado, llama directamente al SDK de la pasarela de pago, lee la fecha con `new Date()` y envía un correo. Para probarla hace falta una base de datos real, credenciales de la pasarela en modo de pruebas y paciencia: la suite tarda 18 minutos y falla de vez en cuando por la red.

Ahora la empresa quiere cambiar de pasarela de pago y añadir pedidos desde una aplicación móvil y desde un proceso por lotes. Con la lógica de negocio mezclada con HTTP, SQL y el SDK, cada cambio es un riesgo. Iván necesita separar lo que el negocio decide de cómo se habla con el mundo exterior.

## El concepto

**La idea común.** Clean Architecture y la arquitectura hexagonal (puertos y adaptadores) expresan lo mismo: el **núcleo** con las reglas de negocio no depende de nada externo. Bases de datos, frameworks web, colas y servicios de terceros son **detalles** que se conectan al núcleo desde fuera.

**Puertos y adaptadores.**

| Pieza | Qué es | Ejemplo |
|---|---|---|
| **Caso de uso** | La operación de negocio que orquesta reglas | `placeOrder` |
| **Puerto** | Una interfaz que el núcleo define y necesita | `PaymentPort`, `InventoryPort`, `Clock` |
| **Adaptador secundario** | Implementación del puerto hacia fuera | Cliente de la pasarela, repositorio PostgreSQL |
| **Adaptador primario** | Lo que invoca al caso de uso | Controlador HTTP, consumidor de cola, CLI |
| **Raíz de composición** | El único sitio donde se conectan adaptadores y casos de uso | `main.ts` o el contenedor de dependencias |

**La regla de dependencias.** Las dependencias del código fuente apuntan siempre hacia dentro: el adaptador conoce el puerto, el puerto pertenece al núcleo y el núcleo no conoce el adaptador. Por eso el puerto se define con el lenguaje del negocio (`charge(customerId, amount)`), no con el del proveedor.

**Efectos y tiempo como dependencias.** Todo lo que no es determinista entra por un puerto: la fecha (`Clock`), los identificadores aleatorios, el correo. Así, el caso de uso se puede probar con adaptadores en memoria, en milisegundos y sin red.

**Orden de las operaciones.** Al separar el caso de uso, se hace evidente su secuencia de negocio: validar, comprobar el stock, cobrar y, solo si el cobro funciona, reservar y guardar. Esa secuencia deja de estar escondida entre llamadas a librerías.

**No exagerar.** Una aplicación CRUD sencilla no necesita cinco capas. Estos patrones compensan cuando la lógica de negocio es rica, cuando hay varias entradas o salidas o cuando se prevé cambiar proveedores.

## Ejemplo trabajado

Iván extrae el caso de uso `placeOrder(command, ports)`. Los puertos son cuatro: `inventory` (`getStock`, `reserve`), `payment` (`charge`), `orders` (`save`) y `clock` (`nowIso`). El caso de uso:

1. Valida que la cantidad y el precio unitario sean enteros positivos; si no, devuelve `INVALID_ORDER` sin llamar a nada.
2. Consulta el stock; si no alcanza, devuelve `OUT_OF_STOCK` sin cobrar.
3. Calcula el total y cobra; si el cobro falla, devuelve `PAYMENT_DECLINED` sin reservar ni guardar.
4. Solo entonces reserva el stock, crea el pedido con la fecha del `clock` y lo guarda.

El controlador HTTP se reduce a traducir la petición en un comando y la respuesta del caso de uso en un código HTTP. El consumidor de la cola de pedidos por lotes llama al mismo caso de uso. La raíz de composición conecta en producción el adaptador PostgreSQL y el de la pasarela; en las pruebas, adaptadores en memoria con un reloj fijo.

Resultados: las pruebas del caso de uso cubren los cuatro caminos en 40 milisegundos; la suite completa baja de 18 a 4 minutos porque solo unas pocas pruebas de integración tocan la base de datos real. El cambio de pasarela consiste en escribir un adaptador nuevo que implementa `PaymentPort` y cambiar una línea en la raíz de composición. El núcleo no se modifica.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Lógica de negocio dentro del controlador | Imposible reutilizarla desde otras entradas | Casos de uso independientes del transporte |
| Puertos con el vocabulario del proveedor | El núcleo queda atado a un SDK | Puertos en el lenguaje del negocio |
| `new Date()` o aleatorios dentro del caso de uso | Pruebas no deterministas | Reloj y generadores como puertos |
| Instanciar adaptadores dentro del núcleo | Dependencias hacia fuera | Inyección desde la raíz de composición |
| Capas y puertos para un CRUD trivial | Complejidad sin beneficio | Aplicar el patrón donde hay lógica que proteger |

## Criterio profesional

Pregúntate qué partes del sistema deberían sobrevivir a un cambio de framework, de base de datos o de proveedor. Esas partes son el núcleo, y merecen estar aisladas y probadas sin infraestructura.

Diseña los puertos desde las necesidades del caso de uso, no desde lo que ofrece la librería. Un puerto pequeño y expresivo es fácil de implementar con cualquier tecnología y fácil de simular en las pruebas.

Mantén la arquitectura proporcional al problema. La separación tiene un coste en archivos e indirección; págalo donde la lógica de negocio y la probabilidad de cambio lo justifiquen.

## Checklist

- [ ] Los casos de uso no importan frameworks, SDK ni clientes de base de datos.
- [ ] Los puertos se definen en el núcleo con el lenguaje del negocio.
- [ ] La fecha, los identificadores y los efectos externos entran por puertos.
- [ ] Solo la raíz de composición conecta adaptadores con casos de uso.
- [ ] Los casos de uso se prueban con adaptadores en memoria.

:::callout[Idea clave]{type="key"}
Pon las reglas de negocio en casos de uso que solo conocen puertos definidos en su propio lenguaje, deja que adaptadores intercambiables hablen con bases de datos, proveedores y transportes, conéctalos en una única raíz de composición y prueba el núcleo sin infraestructura.
:::
