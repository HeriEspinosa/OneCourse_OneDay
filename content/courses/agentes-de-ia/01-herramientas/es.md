---
title: Uso de herramientas (tool use)
slug: uso-de-herramientas-tool-use
objective: Describir el ciclo de uso de herramientas de un LLM y validar en tu código cada llamada que propone el modelo.
minutes: 40
---

## Del texto a la acción

Un LLM solo genera texto. Para consultar un pedido, buscar en una base de datos o enviar un correo necesita **herramientas**: funciones de tu aplicación que tú describes y que el modelo puede **pedir** usar. El modelo nunca ejecuta nada por sí mismo; tu código decide.

## El ciclo

1. Envías la conversación y la lista de herramientas, cada una con nombre, descripción y un **JSON Schema** de sus parámetros:
   ```json
   {
     "name": "get_order_status",
     "description": "Devuelve el estado de un pedido del cliente autenticado",
     "input_schema": {
       "type": "object",
       "properties": { "order_id": { "type": "string" } },
       "required": ["order_id"]
     }
   }
   ```
2. El modelo responde con una **petición de herramienta**: nombre y argumentos en JSON.
3. **Tu código valida** los argumentos, comprueba permisos y ejecuta la función.
4. Devuelves el resultado al modelo como un nuevo mensaje.
5. El modelo continúa: pide otra herramienta o da la respuesta final.

## Buenas descripciones, buenas decisiones

El modelo elige herramientas **leyendo sus descripciones**. Nombres claros, una descripción que diga cuándo usarla y cuándo no, parámetros con tipos y enumeraciones precisos y pocas herramientas bien diseñadas funcionan mejor que muchas parecidas.

## La regla de oro: los argumentos son entrada no confiable

Los argumentos los genera un modelo que puede equivocarse o haber sido manipulado por una inyección de prompts. Trátalos como datos de un formulario público:

- Valida con un esquema (Zod en TypeScript, Pydantic en Python).
- Aplica **los permisos del usuario**, no los del sistema: `get_order_status` solo devuelve pedidos de quien pregunta.
- Las herramientas con efectos irreversibles (pagar, borrar, enviar) piden **confirmación humana**.
- Devuelve errores claros al modelo («order_id no encontrado») para que pueda corregir su siguiente paso.

:::callout[Lectura frente a escritura]{type="tip"}
Separa las herramientas que solo consultan de las que modifican. Las primeras pueden ejecutarse automáticamente; las segundas merecen límites, registro y, a menudo, aprobación.
:::
