import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createMemoryRateLimiter } from '@one/core';
import { createLocalRunner } from '@one/practice/runners/local';
import type { QuizView, SimulationView } from '@one/practice';
import { getDb } from '../client';
import { createCatalog } from './catalog';
import { createLearning, PracticeError } from './learning';

/**
 * Integración del motor de intentos contra la base local (requiere `pnpm db:up` y `pnpm content:import`).
 * Verifica las reglas anti-trampa en el servidor, no en la interfaz.
 */
const hasDb = Boolean(process.env.DATABASE_URL);
const db = hasDb ? getDb() : (null as never);
const learning = hasDb
  ? createLearning(db, {
      codeRunner: () => createLocalRunner(),
      submitLimiter: createMemoryRateLimiter(100, 60_000),
    })
  : (null as never);
const users: string[] = [];

async function newUser() {
  const id = randomUUID();
  await db.user.create({ data: { id, name: 'Test', email: `${id}@onecourse.test` } });
  users.push(id);
  return id;
}

async function conceptId(courseSlug: string, conceptSlug: string) {
  const course = await db.publishedCourse.findUniqueOrThrow({
    where: { locale_slug: { locale: 'es', slug: courseSlug } },
  });
  return (
    await db.publishedConcept.findUniqueOrThrow({
      where: {
        courseId_locale_slug: { courseId: course.courseId, locale: 'es', slug: conceptSlug },
      },
    })
  ).conceptId;
}

const SECRET_KEYS =
  /"(correct|answer|accept|reference|edgeCases|tolerance|nodes|explanation|seed|variant)"\s*:/;

describe.skipIf(!hasDb)('learning (integración)', () => {
  let quizConcept: string;
  let simConcept: string;

  beforeAll(async () => {
    quizConcept = await conceptId('git-en-un-dia', 'deshacer-cambios');
    simConcept = await conceptId('git-en-un-dia', 'ramas');
  });

  afterAll(async () => {
    await db.user.deleteMany({ where: { id: { in: users } } });
  });

  it('la vista del intento no contiene secretos y reabrir no genera otra variante', async () => {
    const user = await newUser();
    const first = await learning.start(user, quizConcept, 'es');
    expect(JSON.stringify(first.view)).not.toMatch(SECRET_KEYS);
    const again = await learning.start(user, quizConcept, 'es');
    expect(again.attemptId).toBe(first.attemptId);
    expect(again.resumed).toBe(true);
    expect(again.view).toEqual(first.view);
  });

  it('un fallo impone cooldown y las respuestas no se revelan mientras queden intentos', async () => {
    const user = await newUser();
    const { attemptId, view } = await learning.start(user, quizConcept, 'es');
    const wrong = Object.fromEntries((view as QuizView).items.map((i) => [i.ref, 'nada']));
    const outcome = await learning.submitQuiz(user, attemptId, wrong);
    expect(outcome.passed).toBe(false);
    expect(JSON.stringify(outcome.result)).not.toContain('"expected"');
    await expect(learning.start(user, quizConcept, 'es')).rejects.toMatchObject({
      code: 'cooldown',
    });
    await expect(learning.submitQuiz(user, attemptId, wrong)).rejects.toMatchObject({
      code: 'already-submitted',
    });
  });

  it('nadie puede enviar el intento de otra persona', async () => {
    const owner = await newUser();
    const intruder = await newUser();
    const { attemptId } = await learning.start(owner, quizConcept, 'es');
    await expect(learning.submitQuiz(intruder, attemptId, {})).rejects.toBeInstanceOf(
      PracticeError,
    );
  });

  it('la simulación rechaza opciones inventadas y aprueba el camino ideal', async () => {
    const user = await newUser();
    const { attemptId, view } = await learning.start(user, simConcept, 'es');
    await expect(learning.chooseSimulation(user, attemptId, 'opcion-falsa')).rejects.toMatchObject({
      code: 'invalid',
    });

    let current = view as SimulationView;
    for (const text of ['Guardo mi trabajo', 'Actualizo `main`', 'Abro un Pull Request']) {
      const choice = current.node.choices.find((c) => c.text.startsWith(text))!;
      const step = await learning.chooseSimulation(user, attemptId, choice.id);
      current = step.view;
      if (step.finished) {
        expect(step.outcome.passed).toBe(true);
        expect(step.outcome.firstPass).toBe(true);
      }
    }
    const progress = await learning.courseProgress(
      user,
      (await db.concept.findUniqueOrThrow({ where: { id: simConcept } })).courseId,
    );
    expect(progress.concepts[simConcept]).toMatchObject({ status: 'PASSED', bestScore: 1 });
    expect((await learning.streak(user)).current).toBe(1);
  });

  it('código: copiar los tests visibles no aprueba (tests ocultos aleatorios)', async () => {
    const user = await newUser();
    const id = await conceptId('javascript-esencial', 'arrays-map-filter-reduce');
    const { attemptId } = await learning.start(user, id, 'es');
    const outcome = await learning.submitCode(
      user,
      attemptId,
      'function sumEven(n) { return n.length === 4 ? 6 : n.length === 3 ? 30 : 0; }',
    );
    expect(outcome.passed).toBe(false);
    expect(JSON.stringify(outcome.result)).not.toContain('reference');
  });
});

describe.skipIf(!hasDb)('anti-fuga: el modelo publicado no contiene secretos', () => {
  it('ningún curso, concepto ni búsqueda publicada contiene respuestas', async () => {
    const [courses, concepts, search] = await Promise.all([
      db.publishedCourse.findMany({ select: { data: true } }),
      db.publishedConcept.findMany({ select: { data: true } }),
      db.searchDocument.findMany({ select: { body: true } }),
    ]);
    expect(courses.length).toBeGreaterThan(0);
    for (const row of [...courses, ...concepts])
      expect(JSON.stringify(row.data)).not.toMatch(SECRET_KEYS);
    for (const doc of search)
      expect(doc.body).not.toMatch(/return numbers\.filter|precio \* \(1 - descuento/);
  });

  it('el catálogo público no expone PracticeKey', async () => {
    const catalog = createCatalog(db);
    const course = (await catalog.listCourses('es'))[0]!;
    const full = await catalog.getCourseById('es', course.id);
    const concept = await catalog.getConceptById('es', full!.concepts[0]!.id);
    expect(JSON.stringify({ course, full, concept })).not.toMatch(SECRET_KEYS);
  });
});
