---
title: Uso de herramientas (tool use)
slug: uso-de-herramientas-tool-use
objective: Diseñar herramientas para un LLM con esquemas precisos y validar en tu código cada llamada que propone el modelo.
minutes: 50
---

## Situación real

Eres ingeniero de IA en un e-commerce de electrónica. El asistente de atención al cliente tiene **14 herramientas** que se fueron añadiendo sin plan: `get_order`, `get_order_v2`, `search_orders`, `lookup_customer`, `refund`… Según los registros, el modelo elige la herramienta equivocada en el **23 %** de las conversaciones. Además hubo dos incidentes: el modelo llamó a `refund` con el importe `"todo"`, y un cliente obtuvo el estado del pedido de otra persona simplemente dando su número. Te piden rediseñar las herramientas antes de ampliar el asistente a devoluciones.

## El concepto

Un LLM solo genera texto. Para consultar un pedido o enviar un correo necesita **herramientas**: funciones de tu aplicación que describes al modelo y que el modelo puede **pedir** usar. El modelo nunca ejecuta nada; tu código decide.

El ciclo tiene cinco pasos:

1. Envías la conversación y la lista de herramientas, cada una con **nombre**, **descripción** y un **JSON Schema** de sus parámetros.
2. El modelo responde con una o varias **peticiones de herramienta**: nombre y argumentos en JSON.
3. **Tu código valida** los argumentos, comprueba permisos y ejecuta la función.
4. Devuelves el resultado (o un error explicativo) como un nuevo mensaje.
5. El modelo continúa: pide otra herramienta o da la respuesta final.

El diseño de las herramientas decide la calidad del sistema tanto como el prompt:

| Principio | Por qué importa |
|---|---|
| **Pocas herramientas, bien diferenciadas** | El modelo elige leyendo descripciones; si dos se parecen, se equivoca |
| **Orientadas a tareas, no a endpoints** | `get_order_status` es mejor que exponer tres llamadas internas que el modelo debe encadenar |
| **Descripción con cuándo usarla y cuándo no** | Es la principal señal para elegir bien |
| **Parámetros con tipos, patrones y enumeraciones** | Reducen los argumentos inventados |
| **Resultados concisos y con sentido** | Datos útiles para responder, no volcados de 20 000 tokens |
| **Errores que enseñan** | «`order_id` debe tener el formato ORD-123456» permite al modelo corregirse |

Y una regla de oro: **los argumentos son entrada no confiable**. Los genera un modelo que puede equivocarse o haber sido manipulado por una inyección de prompts. Se tratan como los datos de un formulario público.

## Ejemplo trabajado

**Paso 1. Consolidar.** Agrupas las 14 herramientas por tarea real del cliente y quedan 6: `get_order_status`, `list_recent_orders`, `get_return_policy`, `start_return`, `update_shipping_address` y `escalate_to_human`.

**Paso 2. Describir la herramienta con precisión:**

```ts
const getOrderStatus = {
  name: 'get_order_status',
  description:
    'Devuelve estado, fecha estimada y transportista de UN pedido del cliente autenticado. ' +
    'Úsala cuando el cliente pregunte por un pedido concreto. No sirve para buscar por producto.',
  input_schema: {
    type: 'object',
    properties: {
      order_id: { type: 'string', pattern: '^ORD-[0-9]{6}$', description: 'Formato ORD-123456' },
    },
    required: ['order_id'],
    additionalProperties: false,
  },
};
```

**Paso 3. Validar y autorizar en el manejador** con la identidad de la sesión, nunca con datos que aporte el modelo:

```ts
const argsSchema = z.object({ order_id: z.string().regex(/^ORD-\d{6}$/) }).strict();

async function handleGetOrderStatus(rawArgs: unknown, session: Session) {
  const parsed = argsSchema.safeParse(rawArgs);
  if (!parsed.success) {
    return { isError: true, content: 'order_id debe tener el formato ORD-123456' };
  }
  const order = await orders.findById(parsed.data.order_id);
  if (!order || order.customerId !== session.customerId) {
    return { isError: true, content: 'No hay ningún pedido con ese id para este cliente' };
  }
  return { content: JSON.stringify({ status: order.status, eta: order.eta, carrier: order.carrier }) };
}
```

El mensaje de error es el mismo si el pedido no existe o si es de otra persona: así nadie puede averiguar qué números de pedido existen.

**Paso 4. Proteger las escrituras.** `start_return` es una herramienta con efectos: valida el importe contra el pedido, usa una clave de idempotencia y muestra al cliente un resumen para que confirme antes de ejecutarse.

**Paso 5. Medir.** Con un conjunto de 200 conversaciones reales, la tasa de herramienta equivocada baja del 23 % al 4 %, y las pruebas de acceso a pedidos ajenos devuelven siempre error.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Una herramienta por cada endpoint interno | El modelo encadena llamadas de forma errática | Herramientas orientadas a tareas completas |
| Descripciones de una línea | Herramienta equivocada en muchas conversaciones | Explicar cuándo usarla y cuándo no, con formato de parámetros |
| Autorizar con datos del modelo | Acceso a recursos de otras personas | Autorizar con la identidad de la sesión |
| Ejecutar sin validar el esquema | Errores en tiempo de ejecución o argumentos absurdos | Validar con Zod o Pydantic y devolver un error claro |
| Devolver resultados enormes | Contexto lleno y respuestas peores | Resultados resumidos, paginados o truncados con aviso |
| Ejecutar escrituras irreversibles sin confirmación | Reembolsos o cambios no deseados | Confirmación humana e idempotencia en herramientas con efectos |

## Criterio profesional

- **Lectura frente a escritura.** Las herramientas que solo consultan pueden ejecutarse automáticamente; las que modifican necesitan límites, registro y, a menudo, aprobación.
- **Llamadas en paralelo.** Muchos modelos pueden pedir varias herramientas a la vez; si son independientes y de solo lectura, ejecútalas en paralelo para reducir la latencia.
- **Forzar o no una herramienta.** Obligar al modelo a usar una herramienta concreta es útil para extraer datos con un esquema; en una conversación abierta, deja que elija.
- **Versiona las herramientas como una API.** Cambiar el nombre o la descripción altera el comportamiento: evalúa antes de publicar.

## Checklist

- [ ] Cada herramienta corresponde a una tarea real y no se solapa con otra.
- [ ] Las descripciones dicen cuándo usarla, cuándo no y el formato de cada parámetro.
- [ ] Los argumentos se validan con un esquema antes de ejecutar nada.
- [ ] La autorización usa la identidad de la sesión, no datos del modelo.
- [ ] Las herramientas con efectos son idempotentes y piden confirmación cuando son irreversibles.
- [ ] Los errores devueltos explican al modelo cómo corregir su siguiente paso.

:::callout[Idea clave]{type="key"}
El modelo propone y tu código decide: herramientas pocas y bien descritas para que elija bien, y validación, autorización y confirmación en tu código para que una mala elección nunca tenga efectos.
:::
