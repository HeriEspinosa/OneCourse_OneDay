import { describe, expect, it } from 'vitest';
import { isTargetOutside } from './use-dismiss-on-outside';

describe('isTargetOutside', () => {
  it('devuelve false cuando aún no hay contenedor montado', () => {
    expect(isTargetOutside(null, {} as EventTarget)).toBe(false);
  });

  it('devuelve true cuando el objetivo es nulo o no es un nodo', () => {
    const container = { contains: () => true };
    expect(isTargetOutside(container, null)).toBe(true);
  });

  it('distingue entre clics dentro y fuera del contenedor', () => {
    const insideNode = {} as EventTarget;
    const outsideNode = {} as EventTarget;
    const container = {
      contains: (node: Node | null) => node === (insideNode as unknown as Node),
    };

    expect(isTargetOutside(container, insideNode)).toBe(false);
    expect(isTargetOutside(container, outsideNode)).toBe(true);
  });
});
