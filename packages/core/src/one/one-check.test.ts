import { describe, expect, it } from 'vitest';
import { oneCheck, type OneCheckInput } from './one-check';
import { describeIssue } from './messages';
import { evaluateObjective } from './objective';

function concept(key: string, overrides: Partial<OneCheckInput['concepts'][number]> = {}) {
  return {
    key,
    estimatedMinutes: 30,
    practice: { type: 'QUIZ' as const, issues: [] },
    translations: {
      es: {
        title: `Concepto ${key}`,
        slug: `concepto-${key}`,
        objective: 'Crear una función que filtre una lista de pedidos.',
        notion: { wordCount: 320, issues: [] },
      },
    },
    ...overrides,
  };
}

function validCourse(overrides: Partial<OneCheckInput> = {}): OneCheckInput {
  return {
    publishLocales: ['es'],
    course: {
      termCount: 2,
      translations: {
        es: {
          title: 'JavaScript esencial en un día',
          slug: 'javascript-esencial',
          summary:
            'Aprende funciones, arrays y objetos de JavaScript practicando cada concepto con ejercicios reales en tu navegador.',
        },
      },
    },
    concepts: [concept('a'), concept('b'), concept('c')],
    ...overrides,
  };
}

const codes = (input: OneCheckInput) => oneCheck(input).issues.map((i) => i.code);

describe('ONE Check', () => {
  it('aprueba un curso que respeta las tres leyes', () => {
    const report = oneCheck(validCourse());
    expect(report.ok).toBe(true);
    expect(report.errors).toBe(0);
    expect(report.totalMinutes).toBe(90);
  });

  it('Ley "Una práctica": rechaza un concepto sin Ejecución', () => {
    const input = validCourse({
      concepts: [concept('a'), concept('b', { practice: null }), concept('c')],
    });
    const report = oneCheck(input);
    expect(report.ok).toBe(false);
    expect(report.issues).toContainEqual(
      expect.objectContaining({ code: 'one.practice.missing', concept: 'b', conceptIndex: 1 }),
    );
  });

  it('Ley "Un día": rechaza un curso que supera la jornada', () => {
    const many = Array.from({ length: 7 }, (_, i) => concept(String(i), { estimatedMinutes: 55 }));
    expect(codes(validCourse({ concepts: many }))).toContain('one.course.too-long');
  });

  it('Ley "Un concepto": limita la cantidad y el tamaño de los conceptos', () => {
    expect(codes(validCourse({ concepts: [concept('a')] }))).toContain('one.concepts.too-few');
    const nine = Array.from({ length: 9 }, (_, i) => concept(String(i), { estimatedMinutes: 10 }));
    expect(codes(validCourse({ concepts: nine }))).toContain('one.concepts.too-many');
    expect(
      codes(
        validCourse({
          concepts: [concept('a', { estimatedMinutes: 90 }), concept('b'), concept('c')],
        }),
      ),
    ).toContain('one.concept.too-long');
  });

  it('exige un Objetivo con verbo de acción', () => {
    const vague = concept('a', {
      translations: {
        es: {
          title: 'X',
          slug: 'x',
          objective: 'Entender qué es un closure',
          notion: { wordCount: 300, issues: [] },
        },
      },
    });
    const report = oneCheck(validCourse({ concepts: [vague, concept('b'), concept('c')] }));
    expect(report.ok).toBe(false);
    expect(report.issues[0]).toMatchObject({
      code: 'one.objective.vague-verb',
      params: { verb: 'entender' },
    });
  });

  it('exige que el curso esté conectado al grafo', () => {
    const input = validCourse();
    input.course.termCount = 0;
    expect(codes(input)).toContain('graph.course.orphan');
  });

  it('exige cada idioma publicado completo', () => {
    const report = oneCheck(validCourse({ publishLocales: ['es', 'en'] }));
    expect(report.ok).toBe(false);
    expect(report.issues.filter((i) => i.locale === 'en').map((i) => i.code)).toEqual([
      'i18n.course.missing',
      'i18n.concept.missing',
      'i18n.concept.missing',
      'i18n.concept.missing',
    ]);
  });

  it('detecta slugs duplicados y propaga incidencias de contenido como a11y', () => {
    const dup = concept('b');
    dup.translations.es!.slug = 'concepto-a';
    dup.translations.es!.notion.issues = [
      { code: 'image.alt-missing', severity: 'error', params: { src: 'a.png' } },
    ];
    const report = oneCheck(validCourse({ concepts: [concept('a'), dup, concept('c')] }));
    expect(report.issues.map((i) => [i.code, i.category])).toEqual([
      ['seo.slug.duplicate', 'seo'],
      ['content.image.alt-missing', 'a11y'],
    ]);
  });

  it('describe las incidencias en ambos idiomas', () => {
    const issue = oneCheck(validCourse({ concepts: [concept('a')] })).issues[0]!;
    expect(describeIssue(issue, 'es')).toBe(
      'Un curso ONE necesita al menos 3 conceptos (tiene 1).',
    );
    expect(describeIssue(issue, 'en')).toBe('A ONE course needs at least 3 concepts (has 1).');
  });
});

describe('evaluateObjective', () => {
  it.each([
    ['Calcular el interés compuesto de un ahorro mensual', 'es', true],
    ['¿Crear una rama y fusionarla sin conflictos?', 'es', true],
    ['Conocer la historia de Git', 'es', false],
    ['Familiarizarse con los arrays', 'es', false],
    ['Build a function that filters orders', 'en', true],
    ['Understand closures', 'en', false],
  ] as const)('"%s" (%s) → %s', (text, locale, ok) => {
    expect(evaluateObjective(text, locale, 160).ok).toBe(ok);
  });
});
