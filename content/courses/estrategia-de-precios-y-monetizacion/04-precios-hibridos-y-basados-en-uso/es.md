---
title: Precios híbridos y basados en uso para productos con IA
slug: precios-hibridos-y-basados-en-uso
objective: Diseñar precios híbridos con cuota base, unidades incluidas, tramos de uso y topes, controlando el coste variable de los productos con IA.
minutes: 50
---

## Situación real

Íñigo es cofundador de Atiendo, un agente de IA que resuelve consultas de clientes por chat y correo. Empezaron cobrando 79 € por agente humano al mes, como el software de atención tradicional. Pero el producto reduce los agentes humanos que necesita el cliente: los mejores clientes pagan cada vez menos. A la vez, cada resolución consume cómputo de modelos de lenguaje, y algunos clientes con mucho volumen generan más coste del que pagan: el margen bruto ha caído al 38 %. Un cliente que probó un plan «ilimitado» recibió una factura de proveedor que se comió el margen de un trimestre.

## El concepto

**Por qué la IA cambia el precio.** El software tradicional tiene un coste marginal casi nulo; un producto con IA tiene un **coste variable** por cada uso (inferencia, herramientas, revisión humana). Y si automatiza trabajo, cobrar por usuario hace que los ingresos caigan cuando el producto mejor funciona. Por eso se extienden los **modelos híbridos**: una cuota base previsible más un componente de uso o de resultado.

**Unidades de cobro posibles.**

| Unidad | Ventaja | Riesgo |
|---|---|---|
| Créditos genéricos | Flexibles para muchas funciones | El cliente no entiende qué compra |
| Unidades de trabajo (consultas, documentos) | Fáciles de medir | No distinguen éxito de fracaso |
| Resultados (consultas resueltas sin intervención humana) | Alineadas con el valor | Requieren una definición verificable y acordada |

**Elementos de un plan híbrido.**

- **Cuota base** con un volumen **incluido**: da previsibilidad y cubre costes fijos.
- **Tramos de excedente:** precio por unidad por encima de lo incluido. En los **tramos graduados**, cada tramo cobra solo las unidades que caen en él; en los tramos por volumen, todo el excedente se cobra al precio del tramo alcanzado. Los graduados evitan saltos bruscos en la factura.
- **Compromisos y créditos prepagados:** el cliente compra por adelantado a mejor precio; los créditos se consumen sobre el excedente.
- **Topes y alertas:** un tope de gasto mensual y avisos al 50 %, 80 % y 100 % protegen al cliente de facturas sorpresa.

**Margen y coste de servir.** El precio por unidad debe cubrir el coste variable con margen: si una resolución cuesta 0,15 € en cómputo y revisión, un precio de 0,50 € deja un margen bruto por unidad del 70 %. Hay que vigilar el margen por cliente, porque unos pocos usuarios intensivos pueden destruir el total.

**Transparencia.** Un panel de consumo en tiempo real, una definición clara de la unidad y facturas que muestran el desglose por tramos convierten el uso variable en algo que el comprador puede presupuestar.

## Ejemplo trabajado

Íñigo rediseña los planes:

1. **Unidad.** «Resolución»: consulta cerrada por el agente sin intervención humana y sin reapertura en 72 horas. Medible y ligada al valor.
2. **Plan Profesional.** 299 € al mes con 1 000 resoluciones incluidas. Excedente graduado: las primeras 1 000 resoluciones extra a 0,90 €, de la 1 001 a la 4 000 a 0,70 € y el resto a 0,50 €.
3. **Factura de un cliente con 6 500 resoluciones.** Excedente: 5 500. Primer tramo: 1 000 × 0,90 = 900 €. Segundo: 3 000 × 0,70 = 2 100 €. Tercero: 1 500 × 0,50 = 750 €. Excedente: 3 750 €. Total: **4 049 €**.
4. **Cliente con tope y créditos.** Otro cliente con el mismo uso tiene un tope de excedente de 1 500 € y 200 € en créditos prepagados: paga 299 + 1 500 − 200 = **1 599 €**. Al llegar al 80 % del tope, recibe una alerta para decidir si amplía el tope o pasa a un plan superior.
5. **Margen.** Con un coste medio de 0,15 € por resolución, el margen bruto vuelve al 71 %.

Los clientes con más volumen pagan más, pero con un precio por unidad decreciente y sin sorpresas.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Cobrar por usuario un producto que sustituye trabajo | Los ingresos caen con el éxito | Base más uso o resultado |
| Planes «ilimitados» con coste variable alto | Los clientes intensivos destruyen el margen | Volumen incluido y excedente |
| Créditos opacos | El cliente no sabe qué compra | Unidades que el cliente entiende |
| Cobrar por resultado sin definición verificable | Disputas en cada factura | Definición acordada y medible |
| Uso sin topes ni alertas | Facturas sorpresa y cancelaciones | Topes, alertas y panel de consumo |
| No medir el margen por cliente | Se descubre tarde que hay cuentas con pérdidas | Coste de servir por cuenta |

## Criterio profesional

Quien diseña precios para productos con IA con criterio parte de dos números: el valor que obtiene el cliente y el coste variable de servirlo. Elige una unidad que el cliente entienda y que crezca con el valor, preferiblemente un resultado verificable. Combina una base previsible con tramos de uso graduados, compromisos prepagados y topes con alertas para que el gasto sea presupuestable. Vigila el margen por cliente y por unidad, porque el coste de los modelos cambia. Y prueba los planes con facturas simuladas de clientes reales antes de publicarlos.

## Checklist

- [ ] Conozco el coste variable por unidad y el margen bruto objetivo.
- [ ] La unidad de cobro es comprensible y está ligada al valor.
- [ ] Si cobro por resultado, la definición es verificable y está acordada.
- [ ] El plan tiene base, volumen incluido y tramos graduados de excedente.
- [ ] Hay compromisos o créditos prepagados para clientes previsibles.
- [ ] Hay topes de gasto y alertas de consumo.
- [ ] Mido el margen por cliente y he simulado facturas reales.

:::callout[Idea clave]{type="key"}
Los productos con IA tienen coste variable y sustituyen trabajo: cobra una base previsible más uso o resultado, con tramos graduados, créditos prepagados y topes con alertas. Vigila el margen por cliente y haz que cada factura sea comprensible y presupuestable.
:::
