---
title: Pruebas unitarias con Vitest
slug: pruebas-unitarias-con-vitest
objective: Escribir pruebas unitarias con el patrón Preparar, Actuar y Comprobar que sean deterministas y verifiquen comportamiento.
minutes: 45
---

## Para qué sirve una prueba

Una prueba automatizada es código que comprueba otro código. Su valor no está en «tener cobertura», sino en poder **cambiar el sistema sin miedo**: si refactorizas y las pruebas siguen en verde, el comportamiento se mantiene. **Vitest** es el framework de pruebas del ecosistema Vite; ejecuta TypeScript directamente, es compatible con la API de Jest y, desde la versión 4, su **Browser Mode** estable prueba componentes en un navegador real.

## El patrón AAA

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

## Propiedades de una buena prueba unitaria

- **Rápida:** milisegundos. Sin red, sin base de datos real, sin esperar.
- **Determinista:** el mismo resultado siempre. La hora, los números aleatorios y la red son fuentes de inestabilidad: controla la hora con `vi.useFakeTimers()` y `vi.setSystemTime()`, e inyecta el generador aleatorio.
- **Aislada:** no depende del orden ni del estado que dejó otra prueba.
- **Centrada en el comportamiento:** comprueba lo que devuelve o produce la función, no cómo lo hace por dentro. Así sobrevive a una refactorización.

## Dobles de prueba con moderación

`vi.fn()` crea una función espía y `vi.mock()` sustituye un módulo. Úsalos en las **fronteras** del sistema (pasarela de pagos, correo, reloj), no para cada función interna: una prueba llena de *mocks* comprueba la implementación y se rompe con cada cambio.

:::callout[La cobertura es una pista, no un objetivo]{type="tip"}
Un 100 % de cobertura con pruebas sin `expect` relevantes no protege nada. Mide la cobertura para descubrir zonas sin probar y prioriza la lógica de negocio y los casos límite.
:::
