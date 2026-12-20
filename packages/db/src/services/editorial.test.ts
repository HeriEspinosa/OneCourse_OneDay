import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getDb } from '../client';
import { cloneSeedCourse } from '../testing';
import { upsertCourseDraft } from './authoring';
import {
  courseActivity,
  EditorialError,
  hasUnpublishedChanges,
  publishWithAudit,
  requestChanges,
  submitForReview,
  unpublishWithAudit,
} from './editorial';

/** Flujo editorial contra la base local, sobre una copia temporal de un curso semilla. */
const hasDb = Boolean(process.env.DATABASE_URL);
const db = hasDb ? getDb() : (null as never);
const suffix = randomUUID().slice(0, 8);
const users: string[] = [];
let courseId: string;

async function newUser(role: 'EDITOR' | 'ADMIN') {
  const id = randomUUID();
  await db.user.create({ data: { id, name: role, email: `${id}@onecourse.test`, role } });
  users.push(id);
  return id;
}

describe.skipIf(!hasDb)('flujo editorial (integración)', () => {
  beforeAll(async () => {
    courseId = await cloneSeedCourse(db, 'objeciones-de-precio', { suffix });
  });

  afterAll(async () => {
    await unpublishWithAudit(db, { courseId, actorId: users[0]! }).catch(() => undefined);
    await db.course.delete({ where: { id: courseId } });
    await db.user.deleteMany({ where: { id: { in: users } } });
  });

  it('enviar → pedir cambios → reenviar → aprobar deja rastro completo', async () => {
    const editor = await newUser('EDITOR');
    const admin = await newUser('ADMIN');

    const sent = await submitForReview(db, {
      courseId,
      actorId: editor,
      note: 'Listo para revisar',
    });
    expect(sent.submitted).toBe(true);
    await expect(submitForReview(db, { courseId, actorId: editor })).rejects.toThrow(
      EditorialError,
    );

    // Pedir cambios exige una nota y devuelve el curso a borrador.
    await expect(
      requestChanges(db, { courseId, actorId: admin, note: '  ' }),
    ).rejects.toMatchObject({ code: 'note-required' });
    await requestChanges(db, {
      courseId,
      actorId: admin,
      note: 'Acorta el objetivo del concepto 2',
    });
    expect((await db.course.findUniqueOrThrow({ where: { id: courseId } })).status).toBe('DRAFT');
    await expect(
      requestChanges(db, { courseId, actorId: admin, note: 'otra vez' }),
    ).rejects.toMatchObject({ code: 'invalid-state' });

    await submitForReview(db, { courseId, actorId: editor });
    const result = await publishWithAudit(db, { courseId, actorId: admin, note: '¡Bien!' });
    expect(result).toMatchObject({ published: true, approved: true });
    expect((await db.course.findUniqueOrThrow({ where: { id: courseId } })).status).toBe(
      'PUBLISHED',
    );

    const activity = await courseActivity(db, courseId);
    expect(activity.map((a) => a.kind)).toEqual([
      'PUBLISHED',
      'APPROVED',
      'SUBMITTED',
      'CHANGES_REQUESTED',
      'SUBMITTED',
    ]);
    expect(activity[3]).toMatchObject({
      note: 'Acorta el objetivo del concepto 2',
      actor: { id: admin },
    });
  });

  it('detecta cambios sin publicar y el curso publicado sigue en línea durante la revisión', async () => {
    const editor = await newUser('EDITOR');
    expect(await hasUnpublishedChanges(db, courseId)).toBe(false);

    const concept = await db.concept.findFirstOrThrow({
      where: { courseId },
      include: { translations: true },
    });
    await new Promise((r) => setTimeout(r, 2100));
    await db.conceptTranslation.update({
      where: { conceptId_locale: { conceptId: concept.id, locale: 'es' } },
      data: { objective: `${concept.translations[0]!.objective} ` },
    });
    expect(await hasUnpublishedChanges(db, courseId)).toBe(true);

    await submitForReview(db, { courseId, actorId: editor });
    expect(await db.publishedCourse.count({ where: { courseId } })).toBeGreaterThan(0);
  });

  it('un curso que incumple ONE no llega a revisión', async () => {
    const editor = await newUser('EDITOR');
    const broken = await upsertCourseDraft(db, {
      key: `roto-${suffix}`,
      level: 'BEGINNER',
      terms: [],
      translations: { es: { title: 'Roto', slug: `roto-${suffix}`, summary: 'x' } },
      concepts: [],
    });
    try {
      const sent = await submitForReview(db, { courseId: broken, actorId: editor });
      expect(sent.submitted).toBe(false);
      expect(sent.report.ok).toBe(false);
      expect(await db.courseEvent.count({ where: { courseId: broken } })).toBe(0);
    } finally {
      await db.course.delete({ where: { id: broken } });
    }
  });
});
