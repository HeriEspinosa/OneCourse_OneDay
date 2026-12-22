---
title: Funciones puras, parámetros y límites
slug: funciones
objective: Escribir funciones puras con parámetros por defecto, validación de límites y redondeo predecible en JavaScript.
minutes: 50
---

## Situación real

Trabajas en el equipo de checkout de una tienda en línea con 60 000 pedidos mensuales. El lunes por la mañana, soporte reporta dos incidentes críticos en la calculadora de promociones: un cupón mal configurado con `120 %` de descuento generó facturas con saldo negativo (`-20.00`), y un artículo de `19.99` con `15 %` de descuento se guardó en la base de datos como `16.991499999999998`, rompiendo la pasarela de cobro.

Al abrir el archivo ves una función que además modifica una variable global `ultimoTotal` cada vez que se ejecuta, lo que provoca condiciones de carrera cuando dos pruebas corren en paralelo. Tu trabajo es reescribir esa lógica como una **función pura**, con contratos claros de entrada, validación de límites y redondeo determinista.

## El concepto

En JavaScript moderno (ES2025/ES2026), una **función** es la unidad básica para encapsular reglas de negocio reutilizables. Una función se considera **pura** cuando cumple dos propiedades estrictas:

1. **Determinismo:** para los mismos argumentos de entrada, devuelve **siempre** exactamente el mismo resultado, sin depender de variables externas mutables, relojes del sistema ni números aleatorios.
2. **Sin efectos secundarios (*side effects*):** no modifica variables globales, no muta los argumentos recibidos y no realiza operaciones ocultas de red o escritura.

Para que una función sea segura en producción se combinan tres herramientas nativas del lenguaje:

- **Parámetros por defecto:** `function applyDiscount(price, percent = 0)` evita `NaN` cuando quien llama omite un parámetro opcional.
- **Cláusulas de guarda y acotación de límites (*clamping*):** valida temprano casos borde (`price <= 0`, porcentajes menores que `0` o mayores que `100`) y devuelve un valor seguro antes de operar.
- **Redondeo numérico explícito:** JavaScript representa números con IEEE 754 de doble precisión, donde `0.1 + 0.2 === 0.30000000000000004`. Cuando trabajas con dinero o porcentajes en centavos, escalar y redondear con `Math.round(valor * 100) / 100` (o calcular directamente en centavos enteros) garantiza resultados exactos a dos decimales.

Respecto a la sintaxis, las **declaraciones de función** (`function calcular(...) {}`) se elevan (*hoisting*) y tienen nombre propio en las trazas de error (*stack traces*), mientras que las **funciones flecha** (`const calcular = (a, b) => a + b`) ofrecen sintaxis concisa para callbacks y no crean su propio `this`.

## Ejemplo trabajado

Diseñemos una función pura para calcular el total con descuento e impuesto de una línea de pedido, controlando cada caso límite:

```js
/**
 * Calcula el precio final tras aplicar un porcentaje de descuento acotado a [0, 100].
 * Devuelve siempre un número redondeado a 2 decimales y nunca inferior a 0.
 */
function applyDiscount(price, percent = 0) {
  if (price <= 0) {
    return 0;
  }

  const clampedPercent = Math.min(100, Math.max(0, percent));
  const rawTotal = price * (1 - clampedPercent / 100);
  return Math.round(rawTotal * 100) / 100;
}

applyDiscount(100, 20);    // 80
applyDiscount(19.99, 15);  // 16.99 (no 16.9915)
applyDiscount(50, 120);    // 0 (acotado al 100 %)
applyDiscount(-10, 20);    // 0 (precio inválido protegido)
applyDiscount(59.99);      // 59.99 (percent toma valor 0 por defecto)
```

Observa cómo cada línea responde a un riesgo de producción:

1. La cláusula de guarda `if (price <= 0) return 0` corta inmediatamente precios nulos o negativos.
2. `Math.min(100, Math.max(0, percent))` asegura que un cupón erróneo de `-15 %` no encarezca el producto ni uno de `120 %` produzca un reembolso indebido.
3. `Math.round(rawTotal * 100) / 100` devuelve un número limpio (no una cadena como `.toFixed(2)`), listo para sumarse en el carrito o enviarse en JSON.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Devolver `total.toFixed(2)` creyendo que es un número | Al sumar dos precios obtienes `'16.9910.00'` (concatenación de cadenas) | Usa `Math.round(total * 100) / 100` para conservar el tipo `number`, y reserva `toFixed` solo para formatear texto en pantalla |
| Usar `percent \|\| 10` como valor por defecto | Al pasar `0` (valor *falsy*) la función aplica un 10 % por error | Usa parámetros por defecto (`percent = 10`) o el operador de fusión nula `??` |
| Olvidar `return` en una función flecha con llaves `() => { a + b }` | La función devuelve `undefined` silenciosamente en todos los tests | Escribe `return` explícito dentro de `{ ... }` o usa expresión implícita sin llaves `() => a + b` |
| Leer o modificar variables globales dentro del cálculo | Los tests pasan individualmente pero fallan al ejecutarse en otro orden | Pasa todos los datos necesarios como parámetros y devuelve el resultado nuevo |
| Confiar en que el usuario siempre enviará números dentro de rango | Descuentos mayores a 100 % o cantidades negativas generan totales absurdos | Aplica guardas explícitas o acotación con `Math.min` y `Math.max` |

## Criterio profesional

Mantén tus **reglas de negocio en funciones puras** separadas de la capa de interfaz, de la base de datos y de la red. En cualquier proyecto real, esa separación te permite probar cien escenarios límite en milisegundos sin levantar servidores ni contenedores.

Evita también las funciones que reciben cinco parámetros posicionales booleanos (`calcular(100, 20, true, false, true)`): cuando una función supere tres parámetros, agrúpalos en un objeto de opciones con valores por defecto (`calcular(100, { percent: 20, includeTax: true })`). Por último, nombra cada función con un verbo claro en inglés (`calculateTotal`, `applyDiscount`, `isEligible`) que haga innecesario leer su implementación para saber qué devuelve.

## Checklist

- [ ] La función devuelve siempre el mismo resultado para las mismas entradas sin tocar estado externo.
- [ ] Usa parámetros por defecto (o `??`) en lugar de `||` para no pisar el valor `0`.
- [ ] Valida o acota explícitamente los límites críticos (cero, negativos y máximos).
- [ ] Redondea con `Math.round(x * 100) / 100` y devuelve un `number`, no un string de `.toFixed()`.
- [ ] Tiene un único propósito verificable y pruebas para valores normales y de frontera.

:::callout[Idea clave]{type="key"}
Una función profesional de negocio es **pura, predecible y defensiva**: protege sus fronteras, devuelve el tipo exacto que promete y jamás depende ni altera variables fuera de su alcance.
:::
