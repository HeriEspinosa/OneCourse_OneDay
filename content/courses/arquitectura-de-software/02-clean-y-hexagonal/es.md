---
title: Clean Architecture y Arquitectura Hexagonal
slug: clean-y-hexagonal
objective: Implementar un caso de uso en TypeScript que dependa solo de puertos inyectados y permanezca aislado de la infraestructura.
minutes: 50
---

## El núcleo: invertir la dirección de las dependencias

La **Arquitectura Hexagonal (Ports & Adapters)** de Alistair Cockburn y la **Clean Architecture** de Robert C. Martin persiguen el mismo fin: aislar las reglas de negocio frente a cambios de framework, base de datos, colas o transporte HTTP.

Su principio rector es la **Regla de Dependencias**: las importaciones del código fuente apuntan siempre hacia el centro (dominio y casos de uso). Aunque en tiempo de ejecución un caso de uso llame a un repositorio en PostgreSQL, en tiempo de compilación el caso de uso **solo importa la interfaz del puerto**, y el adaptador de PostgreSQL es quien implementa esa interfaz.

La diferencia práctica entre ambos modelos es de foco: **Hexagonal** define las fronteras externas del sistema (puertos y adaptadores) sin imponer cómo organizar el interior, mientras que **Clean Architecture** añade anillos concéntricos dentro del núcleo para separar entidades de dominio reutilizables de los casos de uso de aplicación. En producción, ambos convergen en la **raíz de composición** (*Composition Root*), el único lugar que instancia los adaptadores reales y los inyecta al arrancar.

## Puertos primarios, puertos secundarios y adaptadores

| Lado del hexágono | Rol | Quién inicia la llamada | Ejemplos concretos |
|---|---|---|---|
| **Primario (Driving)** | Expone el caso de uso hacia el exterior | Un actor externo (usuario, webhook, test, CLI) | Controlador HTTP, consumidor de cola, comando CLI |
| **Secundario (Driven)** | Conecta el caso de uso con sistemas externos | El propio caso de uso | Repositorio Prisma/SQL, pasarela de pago, reloj, servicio de correo |

La **propiedad del puerto** es clave: las interfaces secundarias (`OrderRepository`, `PaymentGateway`, `Clock`) viven en la capa de aplicación o dominio y hablan el lenguaje del negocio. Nunca filtran filas SQL, clientes ORM ni detalles de transporte como respuestas HTTP `application/problem+json` (RFC 9457), cuya traducción corresponde exclusivamente al adaptador HTTP primario.

## Anatomía de un caso de uso puro en TypeScript

Un caso de uso recibe un comando validado en el borde (por ejemplo, parseado con Zod 4 en el controlador HTTP) y los puertos inyectados desde la **raíz de composición** (*Composition Root*). Al depender únicamente de contratos tipados y devolver uniones discriminadas explícitas, el código resulta determinista y compatible con el *type-stripping* nativo de Node.js 26.

```ts
interface ClockPort {
  nowIso(): string;
}

interface OrderRepositoryPort {
  save(order: { id: string; totalCents: number; createdAt: string }): void;
}

type Result =
  | { ok: true; id: string }
  | { ok: false; code: 'INVALID_AMOUNT' };

function createOrder(
  cmd: { id: string; totalCents: number },
  ports: { orders: OrderRepositoryPort; clock: ClockPort },
): Result {
  if (cmd.totalCents <= 0) return { ok: false, code: 'INVALID_AMOUNT' };
  ports.orders.save({ ...cmd, createdAt: ports.clock.nowIso() });
  return { ok: true, id: cmd.id };
}
```

## Antipatrones frecuentes y criterio de aplicación

- `✗` Importar `PrismaClient`, `fetch`, `Date.now()` o el objeto `Request` dentro del caso de uso.
- `✓` Inyectar puertos (`OrderRepository`, `PaymentGateway`, `Clock`) y construir los adaptadores reales únicamente en el punto de arranque de la aplicación.
- `✗` Crear cinco capas y puertos espejo para una vista administrativa CRUD sin reglas de negocio.
- `✓` Reservar Ports & Adapters para módulos con invariantes no triviales, integraciones externas o alta volatilidad; una consulta simple de reporte puede leer directamente de la base de datos.

:::callout[Pruebas unitarias rápidas sin contenedores]{type="tip"}
Cuando el caso de uso depende solo de puertos tipados, pruebas todas sus reglas de negocio en milisegundos con adaptadores en memoria deterministas. Así reservas las pruebas lentas con base de datos real exclusivamente para validar los adaptadores secundarios.
:::
