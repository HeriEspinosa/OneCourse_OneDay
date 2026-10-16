import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getDb } from '../client';
import { cloneSeedCourse } from '../testing';
import { createCatalog } from './catalog';
import { publishCourse, unpublishCourse } from './publish';

/**
 * Intersecciones profesión × faceta contra la base local. Con los cursos semilla no hay ninguna
 * (serían duplicados de otra página); un curso extra de la sección «Desarrollo web» sin la profesión
 * «Desarrollador web» hace que la combinación tenga cursos propios y merezca página.
 */
const hasDb = Boolean(process.env.DATABASE_URL);
const db = hasDb ? getDb() : (null as never);
const catalog = hasDb ? createCatalog(db) : (null as never);
const suffix = randomUUID().slice(0, 8);
let extra: string;

describe.skipIf(!hasDb)('intersecciones (integración)', () => {
  beforeAll(async () => {
    expect(await catalog.listIntersections('es')).toEqual([]);
    extra = await cloneSeedCourse(db, 'objeciones-de-precio', { suffix, terms: ['negocios', 'tecnologia/desarrollo-web', 'profesion/vendedor'] });
    expect((await publishCourse(db, extra)).published).toBe(true);
  });

  afterAll(async () => {
    await unpublishCourse(db, extra);
    await db.course.delete({ where: { id: extra } });
  });

  it('aparece la página con sus cursos, enlaces hermanos y alternativas por idioma', async () => {
    const [found] = await catalog.listIntersections('es');
    expect(found).toMatchObject({ profession: { slug: 'desarrollador-web' }, term: { slug: 'desarrollo-web', kind: 'SECTION' }, courseCount: 2 });

    const detail = await catalog.getIntersection('es', 'desarrollador-web', 'SECTION', 'desarrollo-web');
    expect(detail?.courses.map((c) => c.slug).sort()).toEqual(['html-css-esencial', 'javascript-esencial']);
    expect(detail?.alternates).toEqual({ es: { profession: 'desarrollador-web', term: 'desarrollo-web' }, en: { profession: 'web-developer', term: 'web-development' } });

    // Una combinación que no existe (o con otra faceta) no tiene página.
    expect(await catalog.getIntersection('es', 'desarrollador-web', 'TECHNOLOGY', 'desarrollo-web')).toBeNull();
    expect(await catalog.getIntersection('es', 'vendedor', 'SECTION', 'desarrollo-web')).toBeNull();

    // Las facetas que participan la enlazan; el sitemap la incluye en ambos idiomas.
    const sectionId = found!.term.id;
    expect((await catalog.listIntersections('es', sectionId)).length).toBe(1);
    const sitemap = await catalog.sitemap();
    expect(sitemap.intersections.en.map((i) => i.term.slug)).toContain('web-development');
  });
});
