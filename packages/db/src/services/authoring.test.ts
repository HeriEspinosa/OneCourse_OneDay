import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getDb } from '../client';
import { seedCourseInput } from '../testing';
import { courseSyncState, upsertCourseDraft, type CourseDraftInput } from './authoring';
import { publishCourse, unpublishCourse } from './publish';

/**
 * Importación incremental contra la base local (requiere `pnpm content:import`):
 * decide cuándo un curso del contenido puede saltarse porque ya está publicado tal cual.
 */
const hasDb = Boolean(process.env.DATABASE_URL);
const db = hasDb ? getDb() : (null as never);
const suffix = randomUUID().slice(0, 8);
let input: CourseDraftInput;
let courseId: string;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Mismo objeto con las claves en orden inverso, como podría devolverlo jsonb. */
const reverseKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(reverseKeys);
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .reverse()
        .map(([k, v]) => [k, reverseKeys(v)]),
    );
  }
  return value;
};

describe.skipIf(!hasDb)('courseSyncState (integración)', () => {
  beforeAll(async () => {
    input = await seedCourseInput(db, 'objeciones-de-precio', { suffix });
  });

  afterAll(async () => {
    if (!courseId) return;
    await unpublishCourse(db, courseId).catch(() => undefined);
    await db.course.delete({ where: { id: courseId } });
  });

  it('un curso que no existe hay que escribirlo', async () => {
    expect(await courseSyncState(db, input, [])).toEqual({
      courseId: null,
      upToDate: false,
      relationsUpToDate: false,
    });
  });

  it('un borrador sin publicar no se salta aunque sea idéntico', async () => {
    courseId = await upsertCourseDraft(db, input);
    const state = await courseSyncState(db, input, []);
    expect(state).toMatchObject({ courseId, upToDate: false, relationsUpToDate: true });
  });

  it('publicado e idéntico se salta, aunque la práctica llegue con otro orden de claves', async () => {
    expect((await publishCourse(db, courseId)).published).toBe(true);
    expect((await courseSyncState(db, input, [])).upToDate).toBe(true);

    const reordered: CourseDraftInput = {
      ...input,
      concepts: input.concepts.map((c) => ({ ...c, practice: reverseKeys(c.practice) })),
    };
    expect((await courseSyncState(db, reordered, [])).upToDate).toBe(true);
  });

  it('cualquier cambio del contenido obliga a reimportar', async () => {
    const [first, ...rest] = input.concepts;
    const es = first!.translations.es!;
    const changedObjective: CourseDraftInput = {
      ...input,
      concepts: [
        {
          ...first!,
          translations: {
            ...first!.translations,
            es: { ...es, objective: `${es.objective} (editado)` },
          },
        },
        ...rest,
      ],
    };
    expect((await courseSyncState(db, changedObjective, [])).upToDate).toBe(false);
    expect(
      (
        await courseSyncState(
          db,
          { ...input, level: input.level === 'ADVANCED' ? 'BEGINNER' : 'ADVANCED' },
          [],
        )
      ).upToDate,
    ).toBe(false);
    expect((await courseSyncState(db, { ...input, concepts: rest }, [])).upToDate).toBe(false);
  });

  it('las relaciones se comparan por separado del borrador', async () => {
    const state = await courseSyncState(db, input, [{ type: 'RELATED', to: 'sql-esencial' }]);
    expect(state).toMatchObject({ upToDate: true, relationsUpToDate: false });
  });

  it('si el borrador se reescribió después de publicar (publicación rechazada), no se salta', async () => {
    // hasUnpublishedChanges da 1 s de margen a la propia escritura de la publicación.
    await sleep(1100);
    await upsertCourseDraft(db, input);
    expect((await courseSyncState(db, input, [])).upToDate).toBe(false);
  });
});
