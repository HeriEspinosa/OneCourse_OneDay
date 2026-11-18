---
title: Uniones discriminadas y narrowing
slug: uniones-discriminadas
objective: Modelar variantes de datos con una unión discriminada y escribir una función que trate cada caso con switch y narrowing.
minutes: 50
---

## Un valor, varias formas posibles

Una **unión** (`|`) dice que un valor puede ser de uno de varios tipos:

```ts
type Id = number | string;
type Estado = 'pendiente' | 'pagado' | 'cancelado';  // unión de literales
```

La unión de literales es mucho más segura que un `string` cualquiera: escribir `'pagdo'` es un error de compilación, no un bug silencioso.

## Uniones discriminadas

Cuando cada variante tiene **datos distintos**, se añade una propiedad común con un valor literal —el **discriminante**— que dice cuál es:

```ts
type Figura =
  | { kind: 'circle'; radius: number }
  | { kind: 'rect'; width: number; height: number }
  | { kind: 'triangle'; base: number; height: number };
```

Así es imposible crear un círculo sin radio o un rectángulo con radio: el tipo describe exactamente qué combinaciones son válidas.

## Narrowing: TypeScript sigue tu lógica

Al comprobar el discriminante, TypeScript **estrecha** el tipo dentro de cada rama:

```ts
function area(f: Figura): number {
  switch (f.kind) {
    case 'circle':
      return Math.PI * f.radius ** 2;   // aquí f es el círculo
    case 'rect':
      return f.width * f.height;        // aquí f es el rectángulo
    case 'triangle':
      return (f.base * f.height) / 2;
  }
}
```

Dentro de `case 'circle'`, escribir `f.width` es un error: el compilador sabe que un círculo no tiene ancho. El narrowing también funciona con `typeof x === 'string'`, `Array.isArray(x)`, `'campo' in x` e `instanceof`.

## Exhaustividad: que no se te olvide un caso

Si mañana alguien añade `{ kind: 'square'; side: number }`, ¿cómo te enteras de que `area` no lo maneja? Con el tipo `never`:

```ts
default: {
  const imposible: never = f;   // ✗ si queda algún caso sin tratar
  throw new Error(`Figura desconocida: ${JSON.stringify(imposible)}`);
}
```

:::callout[Haz que los estados imposibles sean irrepresentables]{type="key"}
En lugar de un objeto con muchas propiedades opcionales (`radius?`, `width?`, `side?`…), modela cada variante por separado. El compilador hará el resto.
:::

En la práctica implementarás `area` para tres figuras y redondearás a 2 decimales. Los tests usan figuras aleatorias de los tres tipos.
