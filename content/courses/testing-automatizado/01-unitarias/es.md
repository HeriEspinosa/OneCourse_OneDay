---
title: Pruebas unitarias con Vitest
slug: pruebas-unitarias-con-vitest
objective: Escribir pruebas unitarias con el patrón Preparar, Actuar y Comprobar que sean deterministas y verifiquen comportamiento.
minutes: 50
---

## Situación real

Andrés llegó a Cuentas Claras, una aplicación de finanzas personales, con una suite de 900 pruebas y una cobertura del 92 %. Aun así, el último trimestre se publicaron tres errores en el cálculo de cuotas. Al revisar las pruebas, el motivo saltaba a la vista: muchas no tenían ningún `expect` relevante, otras simulaban con *mocks* cada función interna y una docena fallaba los días 31 de cada mes porque dependían de la fecha real.

El equipo tenía muchas pruebas pero poca protección. Cada refactorización rompía decenas de pruebas aunque el comportamiento no cambiara, así que nadie se atrevía a refactorizar. Y los errores reales pasaban por debajo porque nadie había probado los casos límite. Andrés no necesitaba más pruebas, sino pruebas mejores.

## El concepto

### Para qué sirve una prueba

Una prueba automatizada es código que comprueba otro código. Su valor no está en la cobertura, sino en poder **cambiar el sistema sin miedo**: si refactorizas y las pruebas siguen en verde, el comportamiento se mantiene. **Vitest** es el *framework* de pruebas del ecosistema Vite: ejecuta TypeScript directamente, es compatible con la API de Jest y, desde la versión 4, su **Browser Mode** estable prueba componentes en un navegador real.

### El patrón AAA

Cada prueba tiene tres partes: **preparar** los datos, **actuar** llamando al código y **comprobar** el resultado.

```ts
import { describe, expect, it } from 'vitest';
import { applyCoupon } from './cart';

describe('applyCoupon', () => {
  it('descuenta el 10 % con el cupón BIENVENIDA', () => {
    // Arrange (preparar)
    const cart = { total: 200 };
    // Act (actuar)
    const result = applyCoupon(cart, 'BIENVENIDA');
    // Assert (comprobar)
    expect(result.total).toBe(180);
  });
});
```

Una prueba, **un comportamiento**, con un nombre que lo describe como una frase. Si falla, el nombre ya dice qué se rompió.

### Propiedades de una buena prueba unitaria

- **Rápida:** milisegundos. Sin red, sin base de datos real y sin esperas.
- **Determinista:** el mismo resultado siempre. La hora, los números aleatorios y la red son fuentes de inestabilidad: controla la hora con `vi.useFakeTimers()` y `vi.setSystemTime()`, e inyecta el generador aleatorio.
- **Aislada:** no depende del orden ni del estado que dejó otra prueba.
- **Centrada en el comportamiento:** comprueba lo que la función devuelve o produce, no cómo lo hace por dentro. Así sobrevive a una refactorización.

### Dobles de prueba con moderación

`vi.fn()` crea una función espía y `vi.mock()` sustituye un módulo. Úsalos en las **fronteras** del sistema (pasarela de pagos, correo, reloj), no en cada función interna: una prueba llena de *mocks* comprueba la implementación y se rompe con cada cambio.

### Casos límite y pruebas parametrizadas

Los errores viven en los bordes: cero, negativos, listas vacías, el último día del mes, los años bisiestos o los redondeos. `it.each` permite probar muchos casos con la misma estructura sin copiar código:

```ts
it.each([
  [100, 0, 100],
  [100, 12, 88],
  [19.99, 15, 16.99],
])('aplica a %d un descuento de %d %%', (total, pct, expected) => {
  expect(applyDiscount(total, pct)).toBeCloseTo(expected, 2);
});
```

## Ejemplo trabajado

Andrés empezó por las pruebas que fallaban los días 31. Todas llamaban a `new Date()` dentro de `nextDueDate`. Fijó la fecha con `vi.setSystemTime(new Date('2026-01-31'))` y añadió casos explícitos para febrero, años bisiestos y meses de 30 días. Uno de ellos reprodujo un error real: la cuota de enero se movía al 3 de marzo en lugar de al 28 de febrero.

Después reescribió las pruebas del cálculo de cuotas. Sustituyó catorce *mocks* de funciones internas por llamadas reales y dejó un único doble para el servicio de tipos de cambio. Las pruebas pasaron de comprobar «se llamó a `roundAmount` dos veces» a comprobar «la cuota de 1000 € a 12 meses al 5 % es 85,61 €».

Por último, revisó las pruebas sin aserciones relevantes. La cobertura bajó del 92 % al 84 %, pero los dos errores siguientes se detectaron en el *pull request*, no en producción.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Usar la fecha y el azar reales | Pruebas que fallan según el día | `vi.setSystemTime()` y generadores inyectados |
| *Mocks* de cada función interna | Pruebas que se rompen al refactorizar | Dobles solo en las fronteras del sistema |
| Varias conductas en una prueba | Fallos difíciles de interpretar | Una prueba, un comportamiento, un nombre claro |
| Pruebas sin `expect` relevantes | Cobertura alta sin protección | Comprobar resultados observables |
| Pruebas que dependen del orden | Fallos al ejecutar en paralelo | Cada prueba prepara su propio estado |

## Criterio profesional

Una buena prueba falla por un único motivo: el comportamiento cambió. Si falla al renombrar una función privada, está acoplada a la implementación. Si nunca podría fallar, no protege nada.

Usa la cobertura como linterna, no como meta: sirve para encontrar código sin probar, no para demostrar calidad. Y cuando encuentres un error, escribe primero la prueba que lo reproduce; así no vuelve.

## Checklist

- [ ] Cada prueba sigue el patrón preparar, actuar y comprobar.
- [ ] El nombre de la prueba describe el comportamiento.
- [ ] Controlo la hora y el azar.
- [ ] Los dobles solo sustituyen fronteras externas.
- [ ] Pruebo los casos límite con `it.each`.
- [ ] Cada error corregido tiene una prueba que lo reproduce.

:::callout[Idea clave]{type="key"}
Las buenas pruebas comprueban comportamiento observable, son deterministas y solo fallan cuando algo importante cambia. La cobertura indica dónde mirar, no si estás protegido.
:::
