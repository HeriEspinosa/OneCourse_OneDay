import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { getDb } from '../client';
import { createCertificates } from './certificates';

/**
 * Integración de la Certificación ONE contra la base local (requiere `pnpm db:up` y `pnpm content:import`).
 * Simula la evidencia (progreso + intentos calificados) y comprueba qué se emite y cuándo.
 */
const hasDb = Boolean(process.env.DATABASE_URL);
const db = hasDb ? getDb() : (null as never);
const certificates = hasDb ? createCertificates(db) : (null as never);
const users: string[] = [];
const DAY = 86_400_000;

async function newUser(name = 'Ada Lovelace') {
  const id = randomUUID();
  await db.user.create({ data: { id, name, email: `${id}@onecourse.test` } });
  users.push(id);
  return id;
}

/** Aprueba todos los conceptos de un curso, con un intento aprobado por concepto en la fecha indicada. */
async function passCourse(
  userId: string,
  courseKey: string,
  at: Date,
  options: { score?: number; flags?: string[] } = {},
) {
  const course = await db.course.findUniqueOrThrow({
    where: { key: courseKey },
    select: { id: true, concepts: { select: { id: true, practice: { select: { id: true } } } } },
  });
  await db.enrollment.upsert({
    where: { userId_courseId: { userId, courseId: course.id } },
    create: { userId, courseId: course.id, startedAt: at },
    update: {},
  });
  for (const concept of course.concepts) {
    const score = options.score ?? 1;
    await db.attempt.create({
      data: {
        userId,
        practiceId: concept.practice!.id,
        conceptId: concept.id,
        locale: 'es',
        seed: 'test',
        variant: {},
        status: 'SUBMITTED',
        startedAt: at,
        submittedAt: at,
        score,
        passed: score >= 0.8,
        integrity: { flags: options.flags ?? [] },
      },
    });
    await db.conceptProgress.upsert({
      where: { userId_conceptId: { userId, conceptId: concept.id } },
      create: {
        userId,
        conceptId: concept.id,
        courseId: course.id,
        status: score >= 0.8 ? 'PASSED' : 'STARTED',
        bestScore: score,
        attempts: 1,
        passedAt: at,
      },
      update: { bestScore: score, status: score >= 0.8 ? 'PASSED' : 'STARTED' },
    });
  }
  return course;
}

const daysAgo = (n: number) => new Date(Date.now() - n * DAY);

describe.skipIf(!hasDb)('certificados ONE (integración)', () => {
  afterAll(async () => {
    await db.user.deleteMany({ where: { id: { in: users } } });
  });

  it('no emite nada si la persona no tiene nombre', async () => {
    const user = await newUser('  ');
    await passCourse(user, 'descubrimiento-de-clientes', daysAgo(3));
    await passCourse(user, 'objeciones-de-precio', daysAgo(2));
    expect(await certificates.issueEligible(user)).toEqual([]);
  });

  it('terminar toda la ruta el mismo día no cumple el ritmo ONE', async () => {
    const user = await newUser();
    const at = daysAgo(1);
    await passCourse(user, 'descubrimiento-de-clientes', at);
    await passCourse(user, 'objeciones-de-precio', at);
    expect(await certificates.issueEligible(user)).toEqual([]);
    const { paths } = await certificates.overview(user, 'es');
    const ventas = paths.find((p) => p.key === 'ventas-consultivas')!;
    expect(ventas.verdict.requirements.find((r) => r.id === 'rhythm')).toMatchObject({
      met: false,
      current: 1,
      target: 2,
    });
    expect(ventas.verdict.requirements.find((r) => r.id === 'mastery')?.met).toBe(true);
  });

  it('aprobar con señales de integridad no basta para certificar', async () => {
    const user = await newUser();
    await passCourse(user, 'descubrimiento-de-clientes', daysAgo(3), { flags: ['fast-submit'] });
    await passCourse(user, 'objeciones-de-precio', daysAgo(2));
    expect(await certificates.issueEligible(user)).toEqual([]);
  });

  it('emite el certificado de ruta con evidencia completa, una sola vez, y se puede verificar y revocar', async () => {
    const user = await newUser();
    await passCourse(user, 'descubrimiento-de-clientes', daysAgo(3));
    await passCourse(user, 'objeciones-de-precio', daysAgo(2), { score: 0.9 });

    const issued = await certificates.issueEligible(user);
    const path = issued.find((c) => c.refKey === 'ventas-consultivas');
    expect(path?.kind).toBe('PATH');
    expect(path?.code).toMatch(/^ONE-R-/);
    expect(await certificates.issueEligible(user)).toEqual([]);

    const view = await certificates.verify(path!.code.toLowerCase(), 'es');
    expect(view).toMatchObject({
      recipientName: 'Ada Lovelace',
      kind: 'PATH',
      title: 'Ventas consultivas',
      revokedAt: null,
    });
    expect(view!.courses.map((c) => c.key)).toEqual([
      'descubrimiento-de-clientes',
      'objeciones-de-precio',
    ]);
    expect(view!.evidence.activeDays).toBe(2);
    expect(view!.score).toBeCloseTo(0.95, 2);

    await certificates.revoke(path!.code, 'prueba');
    expect((await certificates.verify(path!.code, 'en'))?.revokedAt).not.toBeNull();
  });

  it('la especialización exige rutas certificadas y un repaso aprobado 7 días después', async () => {
    const user = await newUser();
    // Ventas de alto valor = ventas-consultivas + negociacion-rentable.
    await passCourse(user, 'descubrimiento-de-clientes', daysAgo(20));
    await passCourse(user, 'objeciones-de-precio', daysAgo(19));
    await passCourse(user, 'negociacion-b2b', daysAgo(18));
    await passCourse(user, 'finanzas-para-emprendedores', daysAgo(17));

    const first = await certificates.issueEligible(user);
    expect(
      first
        .filter((c) => c.kind === 'PATH')
        .map((c) => c.refKey)
        .sort(),
    ).toEqual(expect.arrayContaining(['negociacion-rentable', 'ventas-consultivas']));
    expect(first.some((c) => c.kind === 'SPECIALIZATION')).toBe(false);

    // Simula que los certificados de ruta se emitieron hace 10 días.
    await db.certificate.updateMany({
      where: { userId: user, kind: 'PATH' },
      data: { issuedAt: daysAgo(10) },
    });
    let overview = await certificates.overview(user, 'es');
    const before = overview.specializations.find((s) => s.key === 'ventas-de-alto-valor')!;
    expect(before.verdict.requirements.find((r) => r.id === 'consolidation')?.met).toBe(false);
    expect(before.consolidation.every((c) => c.review)).toBe(true);

    // Repaso: vuelve a aprobar un concepto de cada ruta hoy.
    await passCourse(user, 'objeciones-de-precio', new Date());
    await passCourse(user, 'negociacion-b2b', new Date());
    const second = await certificates.issueEligible(user);
    const spec = second.find(
      (c) => c.kind === 'SPECIALIZATION' && c.refKey === 'ventas-de-alto-valor',
    );
    expect(spec?.code).toMatch(/^ONE-E-/);

    const view = await certificates.verify(spec!.code, 'en');
    expect(view!.paths.map((p) => p.key)).toEqual(['ventas-consultivas', 'negociacion-rentable']);
    expect(view!.paths.every((p) => p.certificateCode?.startsWith('ONE-R-'))).toBe(true);
    expect(view!.outcomes.length).toBeGreaterThan(0);

    overview = await certificates.overview(user, 'es');
    expect(
      overview.specializations.find((s) => s.key === 'ventas-de-alto-valor')?.certificate?.code,
    ).toBe(spec!.code);
  });

  it('un código inexistente o mal formado no verifica nada', async () => {
    expect(await certificates.verify('ONE-R-0000-0000-0000', 'es')).toBeNull();
    expect(await certificates.verify('<script>', 'es')).toBeNull();
  });
});
