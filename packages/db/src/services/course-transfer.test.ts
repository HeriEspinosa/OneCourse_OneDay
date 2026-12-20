import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getDb } from '../client';
import { cloneSeedCourse } from '../testing';
import {
  deleteCourse,
  duplicateConcept,
  exportCourseDraft,
  importCourseBundle,
} from './course-transfer';
import { publishCourse } from './publish';

/** Pruebas de integración de exportación, importación, duplicación y borrado seguro de cursos. */
const hasDb = Boolean(process.env.DATABASE_URL);
const db = hasDb ? getDb() : (null as never);
const suffix = randomUUID().slice(0, 8);
const createdCourseIds: string[] = [];
let sourceId: string;

describe.skipIf(!hasDb)('transferencia y gestión de cursos (integración)', () => {
  beforeAll(async () => {
    sourceId = await cloneSeedCourse(db, 'objeciones-de-precio', { suffix });
    createdCourseIds.push(sourceId);
  });

  afterAll(async () => {
    for (const id of createdCourseIds) {
      await deleteCourse(db, id).catch(() => undefined);
    }
  });

  it('exportar e importar con onConflict=copy conserva conceptos y práctica', async () => {
    const exported = await exportCourseDraft(db, sourceId);
    expect(exported).not.toBeNull();

    const imported = await importCourseBundle(db, exported!, { onConflict: 'copy' });
    expect(imported.ok).toBe(true);
    expect(imported.courseId).toBeTruthy();
    createdCourseIds.push(imported.courseId!);

    const reExported = await exportCourseDraft(db, imported.courseId!);
    expect(reExported?.concepts.map((c) => c.key)).toEqual(exported!.concepts.map((c) => c.key));
    expect(reExported?.concepts.every((c) => Boolean(c.practice))).toBe(true);
  });

  it('no escribe nada cuando faltan términos de taxonomía', async () => {
    const exported = await exportCourseDraft(db, sourceId);
    expect(exported).not.toBeNull();

    const missingKey = `inexistente-${suffix}`;
    const res = await importCourseBundle(
      db,
      { ...exported!, key: `bloqueado-${suffix}`, terms: [missingKey] },
      { onConflict: 'error' },
    );
    expect(res.ok).toBe(false);
    expect(res.missingTerms).toEqual([missingKey]);
    expect(await db.course.findUnique({ where: { key: `bloqueado-${suffix}` } })).toBeNull();
  });

  it('duplicateConcept inserta la copia justo detrás del original y conserva el orden', async () => {
    const before = await db.concept.findMany({
      where: { courseId: sourceId },
      orderBy: { order: 'asc' },
      select: { id: true, order: true },
    });
    expect(before.length).toBeGreaterThanOrEqual(2);

    const dup = await duplicateConcept(db, before[0]!.id);
    expect(dup).not.toBeNull();

    const after = await db.concept.findMany({
      where: { courseId: sourceId },
      orderBy: { order: 'asc' },
      select: { id: true, order: true },
    });
    expect(after).toHaveLength(before.length + 1);
    expect(after[1]?.id).toBe(dup!.id);
    expect(after.map((c) => c.order)).toEqual(after.map((_, i) => i));
  });

  it('deleteCourse sobre un curso publicado limpia PublishedConcept y SearchDocument', async () => {
    const tempId = await cloneSeedCourse(db, 'objeciones-de-precio', { suffix: `del-${suffix}` });
    createdCourseIds.push(tempId);

    const pub = await publishCourse(db, tempId);
    expect(pub.published).toBe(true);
    expect(await db.publishedConcept.count({ where: { courseId: tempId } })).toBeGreaterThan(0);

    const removed = await deleteCourse(db, tempId);
    expect(removed).not.toBeNull();
    expect(await db.publishedConcept.count({ where: { courseId: tempId } })).toBe(0);
    expect(
      await db.searchDocument.count({
        where: {
          OR: [
            { type: 'COURSE', refId: tempId },
            { type: 'CONCEPT', parentId: tempId },
          ],
        },
      }),
    ).toBe(0);
  });
});
