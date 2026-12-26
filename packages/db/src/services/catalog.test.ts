import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { MIN_INTERSECTION_COURSES } from '@one/core';
import { getDb } from '../client';
import { cloneSeedCourse } from '../testing';
import { createCatalog, type IntersectionSummary } from './catalog';
import { publishCourse, unpublishCourse } from './publish';

/**
 * Intersecciones profesión × faceta contra la base local (requiere `pnpm content:import`).
 * No depende del tamaño del catálogo semilla: comprueba las reglas sobre lo que haya publicado y
 * crea su propia intersección con dos cursos clonados de «Vendedor» × «Ciberseguridad».
 */
const hasDb = Boolean(process.env.DATABASE_URL);
const db = hasDb ? getDb() : (null as never);
const catalog = hasDb ? createCatalog(db) : (null as never);
const suffix = randomUUID().slice(0, 8);
const clones: string[] = [];
const pairKey = (i: IntersectionSummary) => `${i.profession.key}:${i.term.key}`;
let baseline: IntersectionSummary[];

describe.skipIf(!hasDb)('intersecciones (integración)', () => {
  beforeAll(async () => {
    baseline = await catalog.listIntersections('es');
    for (const n of [1, 2]) {
      const id = await cloneSeedCourse(db, 'objeciones-de-precio', {
        suffix: `${suffix}-${n}`,
        terms: ['negocios', 'tecnologia/seguridad', 'profesion/vendedor'],
      });
      clones.push(id);
      expect((await publishCourse(db, id)).published).toBe(true);
    }
  });

  afterAll(async () => {
    for (const id of clones) {
      await unpublishCourse(db, id);
      await db.course.delete({ where: { id } });
    }
  });

  it('solo hay páginas con suficientes cursos y que no duplican la página de una faceta', async () => {
    for (const i of await catalog.listIntersections('es')) {
      expect(i.courseCount).toBeGreaterThanOrEqual(MIN_INTERSECTION_COURSES);
      expect(i.courseCount).toBeLessThan(i.profession.courseCount);
      expect(i.courseCount).toBeLessThan(i.term.courseCount);
    }
  });

  it('aparece la nueva página con sus cursos, enlaces hermanos y alternativas por idioma', async () => {
    expect(
      baseline.some(
        (i) => i.profession.key === 'profesion/vendedor' && i.term.key === 'tecnologia/seguridad',
      ),
    ).toBe(false);
    const list = await catalog.listIntersections('es');
    const found = list.find(
      (i) => i.profession.key === 'profesion/vendedor' && i.term.key === 'tecnologia/seguridad',
    );
    expect(found).toMatchObject({
      profession: { slug: 'vendedor' },
      term: { slug: 'ciberseguridad', kind: 'SECTION' },
      courseCount: 2,
    });
    // Las intersecciones anteriores siguen ahí.
    expect(list.map(pairKey)).toEqual(expect.arrayContaining(baseline.map(pairKey)));

    const detail = await catalog.getIntersection('es', 'vendedor', 'SECTION', 'ciberseguridad');
    expect(detail?.courses).toHaveLength(2);
    expect(detail?.alternates).toEqual({
      es: { profession: 'vendedor', term: 'ciberseguridad' },
      en: { profession: 'sales-representative', term: 'cybersecurity' },
    });
    expect(
      detail?.siblings.every(
        (s) => s.profession.key === 'profesion/vendedor' && s.term.key !== 'tecnologia/seguridad',
      ),
    ).toBe(true);

    // Una combinación que no existe (o con otra faceta) no tiene página.
    expect(
      await catalog.getIntersection('es', 'vendedor', 'TECHNOLOGY', 'ciberseguridad'),
    ).toBeNull();
    expect(
      await catalog.getIntersection('es', 'analista-de-datos', 'SECTION', 'ciberseguridad'),
    ).toBeNull();

    // La faceta la enlaza y el sitemap la incluye en ambos idiomas.
    expect((await catalog.listIntersections('es', found!.term.id)).map(pairKey)).toContain(
      pairKey(found!),
    );
    const sitemap = await catalog.sitemap();
    expect(sitemap.intersections.en.map((i) => i.term.slug)).toContain('cybersecurity');
  });
});

/**
 * Transferencia: Neon limita los datos que salen de la base, así que estas lecturas no deben volver a
 * descargar la Noción compilada ni repetir el catálogo entero en cada página.
 */
describe.skipIf(!hasDb)('lecturas ligeras (integración)', () => {
  it('el sitemap trae los campos que usa y nunca el modelo completo', async () => {
    const { courses, concepts } = await catalog.sitemap();
    expect(courses.length).toBeGreaterThan(0);
    expect(concepts.length).toBeGreaterThan(0);
    for (const row of [...courses, ...concepts]) expect(row).not.toHaveProperty('data');

    const sample = concepts[0]!;
    const model = await catalog.getConceptById(sample.locale, sample.conceptId);
    expect(sample).toMatchObject({
      title: model!.title,
      objective: model!.objective,
      videos: model!.notion.videos,
    });
  });

  it('el sitemap conserva los videos de una Noción', async () => {
    const { conceptId, locale, data } = await db.publishedConcept.findFirstOrThrow();
    const videos = [{ youtube: 'dQw4w9WgXcQ', title: 'Prueba' }];
    const where = { conceptId_locale: { conceptId, locale } };
    const model = data as { notion: object };
    try {
      await db.publishedConcept.update({
        where,
        data: { data: { ...model, notion: { ...model.notion, videos } } },
      });
      const { concepts } = await catalog.sitemap();
      const row = concepts.find((c) => c.conceptId === conceptId && c.locale === locale);
      expect(row?.videos).toEqual(videos);
    } finally {
      await db.publishedConcept.update({ where, data: { data: model } });
    }
  });

  it('las intersecciones salen de las lecturas compartidas, con el mismo resultado', async () => {
    const cards = vi.fn(catalog.listCourses);
    const terms = vi.fn((locale: 'es' | 'en') => catalog.listTerms(locale));
    const sharing = createCatalog(db, { cards, terms });
    const expected = await catalog.listIntersections('es');
    expect(await sharing.listIntersections('es')).toEqual(expected);
    const { profession, term } = expected[0]!;
    expect(await sharing.getIntersection('es', profession.slug, term.kind, term.slug)).toEqual(
      await catalog.getIntersection('es', profession.slug, term.kind, term.slug),
    );
    expect(cards).toHaveBeenCalled();
    expect(terms).toHaveBeenCalled();
  });
});
