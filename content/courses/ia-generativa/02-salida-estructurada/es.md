---
title: Salida estructurada y validación
slug: salida-estructurada-y-validacion
objective: Validar la salida estructurada de un LLM contra un esquema y reglas de negocio antes de que llegue a tus sistemas.
minutes: 55
---

## Situación real

Eres desarrolladora backend en una empresa de logística. El equipo de cuentas por pagar recibe 12 000 facturas de proveedores al mes, y un LLM extrae de cada PDF el número de factura, el importe, la moneda y la fecha de vencimiento para cargarlos en el ERP. El primer mes, el 2,1 % de los registros falló al importar: importes como `"1.250,50"` en texto, monedas en minúsculas, fechas `15/01/2027` y algún `"N/A"`. Peor aún, dos facturas se pagaron con la moneda equivocada porque el modelo devolvió `"USD"` en una factura en euros y nadie lo comprobó. Te piden que ningún dato extraído llegue al ERP sin pasar una validación.

## El concepto

**Salida estructurada** significa que el modelo devuelve datos con una forma que tu código puede procesar sin interpretar texto libre: normalmente un objeto JSON que cumple un **JSON Schema**. Hay tres niveles de garantía:

| Nivel | Cómo se pide | Qué garantiza |
|---|---|---|
| Instrucción en el prompt | «Responde solo con JSON» | Nada: a veces llega texto alrededor, comas de más o campos inventados |
| Modo JSON | Parámetro de la API | JSON sintácticamente válido, pero no que cumpla tu esquema |
| **Salida estructurada estricta** | JSON Schema en la petición (o una herramienta con esquema) | El proveedor restringe la generación para que la respuesta encaje en el esquema |

El modelo mental clave: **el esquema garantiza la forma, no la verdad**. Una salida estricta puede ser un JSON perfecto con una moneda equivocada, una fecha que no existe o un total que no cuadra con las líneas. Por eso hay dos capas de validación en tu código:

1. **Validación de esquema**: tipos, campos obligatorios, enumeraciones, formato de fecha. Se hace con Pydantic en Python o Zod en TypeScript, que además generan el JSON Schema que envías al modelo.
2. **Validación de negocio**: reglas que el esquema no expresa, como que el vencimiento sea posterior a la emisión, que la moneda coincida con la del proveedor o que la suma de las líneas sea el total.

Y una política clara para cuando falla: reintentar **una vez** pasando al modelo los errores concretos y, si vuelve a fallar, enviar el documento a una **cola de revisión humana**. Nunca «arreglar» el dato a mano en el código.

## Ejemplo trabajado

**Paso 1. Definir el contrato como código:**

```python
from datetime import date
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

class Invoice(BaseModel):
    model_config = ConfigDict(extra="forbid")
    invoice_number: str = Field(min_length=1, description="Número tal como aparece impreso")
    total: Decimal = Field(ge=0, decimal_places=2)
    currency: Literal["EUR", "USD", "MXN", "GBP"]
    due_date: date
```

`Invoice.model_json_schema()` produce el JSON Schema que envías como formato de respuesta. En modo estricto, muchos proveedores exigen que todos los campos sean obligatorios y prohíben propiedades adicionales; si un dato puede faltar, decláralo como anulable para que el modelo devuelva `null` en lugar de inventarlo.

**Paso 2. Validar lo que vuelve**, incluso con salida estricta: `Invoice.model_validate_json(raw)` rechaza un total negativo, una moneda fuera de la lista o el 30 de febrero.

**Paso 3. Aplicar reglas de negocio:** la moneda debe coincidir con la del proveedor en el maestro de proveedores; si el total supera 50 000 EUR, la factura pasa a revisión aunque todo sea válido.

**Paso 4. Gestionar el fallo:** un reintento con el mensaje «`currency`: debe ser uno de EUR, USD, MXN, GBP; recibido `eur`». Si falla otra vez, la factura entra en la cola de revisión con el PDF y los errores.

En la práctica implementarás la capa de validación como una función pura que recibe el texto devuelto por el modelo, incluido el caso frecuente de un JSON envuelto en un bloque de código Markdown, y devuelve los datos limpios o la lista exacta de errores.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Confiar en «responde solo con JSON» | Errores de parseo intermitentes en producción | Salida estructurada estricta o una herramienta con esquema |
| Creer que el esquema estricto basta | Datos bien formados pero falsos llegan al ERP | Validación de negocio después del esquema |
| Aceptar `NaN`, `Infinity` o booleanos como números | Totales imposibles o `true` tratado como 1 | Comprobar tipo exacto y que el número es finito |
| Reparar datos en el código | Importes «corregidos» que nadie puede auditar | Reintento con errores y, si persiste, revisión humana |
| Campos obligatorios sin opción de vacío | El modelo inventa una fecha cuando el PDF no la trae | Campos anulables y regla de negocio para `null` |
| Validar con expresiones regulares sobre el texto | Reglas frágiles que fallan con cada variación | Parsear JSON y validar con un modelo de datos |

## Criterio profesional

- **Esquemas pequeños y planos.** Cada nivel de anidamiento y cada campo opcional aumentan los errores. Si necesitas 40 campos, divide la extracción en pasos.
- **Descripciones en el esquema.** El modelo lee las descripciones de cada campo: «número tal como aparece impreso, sin prefijos» mejora la extracción más que otro párrafo en el prompt.
- **Mide la tasa de validación.** El porcentaje de respuestas que pasan a la primera es una métrica de calidad del sistema; si cae tras cambiar de modelo o de prompt, lo sabrás antes que el ERP.
- **Coste del reintento.** Un reintento duplica el coste de esa petición. Si más del 5 % necesita reintento, el problema está en el esquema, el prompt o el modelo, no en el azar.

## Checklist

- [ ] El contrato está definido como código (Pydantic o Zod) y de ahí sale el JSON Schema.
- [ ] Uso salida estructurada estricta o herramientas con esquema, no solo instrucciones en el prompt.
- [ ] Valido el esquema y después las reglas de negocio, también con salida estricta.
- [ ] Los datos que pueden faltar son anulables y nunca se inventan.
- [ ] Los fallos se reintentan una vez con los errores concretos y después van a revisión humana.
- [ ] Registro la tasa de validación a la primera como métrica de calidad.

:::callout[Idea clave]{type="key"}
El esquema garantiza la forma, no la verdad: todo dato que produce un LLM se valida dos veces, contra el esquema y contra las reglas de negocio, antes de tocar un sistema real.
:::
