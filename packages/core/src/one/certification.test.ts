import { describe, expect, it } from 'vitest';
import {
  CERTIFICATION_RULES,
  consolidationsFor,
  evaluatePathCertificate,
  evaluateSpecializationCertificate,
  formatCertificateCode,
  normalizeCertificateCode,
  type ConceptEvidence,
} from './certification';

const DAY = 86_400_000;
const ev = (entries: Array<[string, Partial<ConceptEvidence>]>) =>
  new Map(entries.map(([id, e]) => [id, { passed: true, bestScore: 1, cleanPass: true, ...e }]));

const twoCourses = [{ conceptIds: ['a1', 'a2', 'a3'] }, { conceptIds: ['b1', 'b2', 'b3'] }];
const allPassed = ev(['a1', 'a2', 'a3', 'b1', 'b2', 'b3'].map((id) => [id, {}]));

describe('certificado de ruta', () => {
  it('es elegible con dominio total, excelencia, integridad y un día ONE por curso', () => {
    const v = evaluatePathCertificate({ courses: twoCourses, evidence: allPassed, activeDays: 2 });
    expect(v.eligible).toBe(true);
    expect(v.progress).toBe(1);
    expect(v.averageScore).toBe(1);
  });

  it('exige aprobar todos los conceptos', () => {
    const evidence = new Map(allPassed);
    evidence.set('b3', { passed: false, bestScore: 0.6, cleanPass: false });
    const v = evaluatePathCertificate({ courses: twoCourses, evidence, activeDays: 5 });
    expect(v.eligible).toBe(false);
    expect(v.requirements.find((r) => r.id === 'mastery')).toMatchObject({
      met: false,
      current: 5,
      target: 6,
    });
  });

  it('aprobar justo con 80 % en todo no alcanza la excelencia (85 %)', () => {
    const evidence = ev(['a1', 'a2', 'a3', 'b1', 'b2', 'b3'].map((id) => [id, { bestScore: 0.8 }]));
    const v = evaluatePathCertificate({ courses: twoCourses, evidence, activeDays: 2 });
    expect(v.requirements.find((r) => r.id === 'excellence')?.met).toBe(false);
    expect(v.eligible).toBe(false);
  });

  it('el dominio medio de exactamente 85 % cumple', () => {
    const evidence = ev([
      ['a1', { bestScore: 0.8 }],
      ['a2', { bestScore: 0.9 }],
    ]);
    const v = evaluatePathCertificate({
      courses: [{ conceptIds: ['a1', 'a2'] }],
      evidence,
      activeDays: 1,
    });
    expect(v.requirements.find((r) => r.id === 'excellence')?.met).toBe(true);
  });

  it('una aprobación con señales de integridad no basta: hace falta una limpia', () => {
    const evidence = new Map(allPassed);
    evidence.set('a2', { passed: true, bestScore: 1, cleanPass: false });
    const v = evaluatePathCertificate({ courses: twoCourses, evidence, activeDays: 2 });
    expect(v.requirements.find((r) => r.id === 'integrity')).toMatchObject({
      met: false,
      current: 5,
    });
  });

  it('terminar dos cursos el mismo día no cumple el ritmo ONE', () => {
    const v = evaluatePathCertificate({ courses: twoCourses, evidence: allPassed, activeDays: 1 });
    expect(v.requirements.find((r) => r.id === 'rhythm')).toMatchObject({
      met: false,
      current: 1,
      target: 2,
    });
  });

  it('una ruta sin conceptos no es certificable', () => {
    const v = evaluatePathCertificate({ courses: [], evidence: new Map(), activeDays: 10 });
    expect(v.eligible).toBe(false);
  });

  it('un concepto compartido por dos cursos cuenta una sola vez', () => {
    const v = evaluatePathCertificate({
      courses: [{ conceptIds: ['x'] }, { conceptIds: ['x'] }],
      evidence: ev([['x', {}]]),
      activeDays: 2,
    });
    expect(v.requirements.find((r) => r.id === 'mastery')?.target).toBe(1);
  });
});

describe('certificado de especialización', () => {
  const certifiedAt = new Date('2026-01-01T00:00:00Z');
  const after = (days: number) => new Date(certifiedAt.getTime() + days * DAY);

  it('cuenta solo los repasos aprobados 7 días o más después de certificar la ruta', () => {
    expect(consolidationsFor(certifiedAt, [after(1), after(6.9)])).toBe(0);
    expect(consolidationsFor(certifiedAt, [after(7), after(10)])).toBe(2);
    expect(consolidationsFor(null, [after(30)])).toBe(0);
  });

  it('es elegible con todas las rutas certificadas, excelencia y consolidación', () => {
    const v = evaluateSpecializationCertificate({
      paths: [
        { certifiedAt, passDates: [after(8)] },
        { certifiedAt, passDates: [after(7)] },
      ],
      conceptIds: ['a1', 'b1'],
      evidence: ev([
        ['a1', {}],
        ['b1', { bestScore: 0.9 }],
      ]),
    });
    expect(v.eligible).toBe(true);
  });

  it('sin repaso espaciado no hay especialización, aunque todo esté aprobado', () => {
    const v = evaluateSpecializationCertificate({
      paths: [{ certifiedAt, passDates: [after(2)] }],
      conceptIds: ['a1'],
      evidence: ev([['a1', {}]]),
    });
    expect(v.requirements.find((r) => r.id === 'consolidation')?.met).toBe(false);
    expect(v.eligible).toBe(false);
  });

  it('una ruta sin certificar bloquea la especialización', () => {
    const v = evaluateSpecializationCertificate({
      paths: [
        { certifiedAt, passDates: [after(9)] },
        { certifiedAt: null, passDates: [after(9)] },
      ],
      conceptIds: ['a1'],
      evidence: ev([['a1', {}]]),
    });
    expect(v.requirements.find((r) => r.id === 'paths')).toMatchObject({
      met: false,
      current: 1,
      target: 2,
    });
  });

  it('las reglas están versionadas', () => {
    expect(CERTIFICATION_RULES.version).toBeGreaterThanOrEqual(1);
  });
});

describe('código de verificación', () => {
  it('tiene formato legible y distingue ruta de especialización', () => {
    const bytes = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(formatCertificateCode('PATH', bytes)).toMatch(
      /^ONE-R-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/,
    );
    expect(formatCertificateCode('SPECIALIZATION', bytes)).toMatch(/^ONE-E-/);
    expect(formatCertificateCode('PATH', bytes).slice(6)).not.toMatch(/[ILOU]/);
  });

  it('normaliza lo que escribe una persona', () => {
    const code = formatCertificateCode('PATH', new Uint8Array([200, 17, 99, 4, 250, 6, 7, 8]));
    expect(normalizeCertificateCode(code.toLowerCase())).toBe(code);
    expect(normalizeCertificateCode(` ${code.replace(/0/g, 'O')} `)).toBe(code);
    expect(normalizeCertificateCode('ONE-X-1234-5678-9ABC')).toBeNull();
    expect(normalizeCertificateCode('hola')).toBeNull();
  });
});
