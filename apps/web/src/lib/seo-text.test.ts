import { describe, expect, it } from 'vitest';
import {
  clampDescription,
  composeTitle,
  DESCRIPTION_MAX,
  extendDescription,
  TITLE_MAX,
} from './seo-text';

describe('composeTitle', () => {
  it('añade contexto y marca cuando caben', () => {
    expect(composeTitle('Arrays', ['JavaScript'])).toBe('Arrays · JavaScript · OneCourse OneDay');
  });

  it('omite solo la parte que no cabe', () => {
    const course = 'Liderazgo técnico y gestión de ingeniería en un día';
    expect(composeTitle('Deuda técnica', [course])).toBe('Deuda técnica · OneCourse OneDay');
  });

  it('nunca recorta el título de la página, aunque supere el límite', () => {
    const long = 'x'.repeat(TITLE_MAX + 5);
    expect(composeTitle(long, ['Curso'])).toBe(long);
  });

  it('admite un resultado de exactamente 60 caracteres', () => {
    const title = 'x'.repeat(TITLE_MAX - ' · OneCourse OneDay'.length);
    expect(composeTitle(title)).toHaveLength(TITLE_MAX);
  });
});

describe('clampDescription', () => {
  it('deja intactas las descripciones que caben', () => {
    expect(clampDescription('  Texto   breve. ')).toBe('Texto breve.');
  });

  it('corta en un espacio, sin puntuación colgando, y respeta el máximo', () => {
    const result = clampDescription('palabra, '.repeat(40));
    expect(result.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect(result).toMatch(/palabra…$/);
  });
});

describe('extendDescription', () => {
  it('completa solo las descripciones cortas', () => {
    expect(extendDescription('Corta.', 'Más contexto.')).toBe('Corta. Más contexto.');
    const long = 'x'.repeat(80);
    expect(extendDescription(long, 'Más contexto.')).toBe(long);
  });
});
