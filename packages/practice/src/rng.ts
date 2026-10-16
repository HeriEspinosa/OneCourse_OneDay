/**
 * Generador pseudoaleatorio determinista con semilla.
 * La misma semilla produce siempre la misma variante: el servidor puede
 * reconstruir y auditar cualquier intento sin guardar nada en el cliente.
 */

/** Hash de 32 bits de un texto (cyrb53 truncado). */
export function hashSeed(text: string): number {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 ^ h1) >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Rng {
  next(): number;
  int(min: number, max: number): number;
  /** Número en [min, max] alineado a `step`. */
  stepped(min: number, max: number, step: number): number;
  pick<T>(items: readonly T[]): T;
  shuffle<T>(items: readonly T[]): T[];
  /** Identificador opaco: no revela posición ni contenido. */
  id(length?: number): string;
  /** Sub-generador independiente y reproducible. */
  fork(label: string): Rng;
}

export function createRng(seed: string): Rng {
  const next = mulberry32(hashSeed(seed));
  const rng: Rng = {
    next,
    int(min, max) {
      return Math.floor(next() * (max - min + 1)) + min;
    },
    stepped(min, max, step) {
      const slots = Math.floor((max - min) / step);
      const value = min + rng.int(0, slots) * step;
      return Number(value.toFixed(10));
    },
    pick(items) {
      if (!items.length) throw new Error('pick() on empty list');
      return items[Math.floor(next() * items.length)]!;
    },
    shuffle(items) {
      const out = [...items];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j]!, out[i]!];
      }
      return out;
    },
    id(length = 8) {
      const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789';
      let out = '';
      for (let i = 0; i < length; i++) out += alphabet[Math.floor(next() * alphabet.length)];
      return out;
    },
    fork(label) {
      return createRng(`${seed}::${label}`);
    },
  };
  return rng;
}
