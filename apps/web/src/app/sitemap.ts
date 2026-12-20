import type { MetadataRoute } from 'next';
import { LOCALES, TAXONOMY_KINDS, type Locale } from '@one/core';
import { getSitemapData } from '@/lib/data';
import { routes } from '@/lib/routes';
import { absolute } from '@/lib/site';

type Entry = MetadataRoute.Sitemap[number];

/** Un sitemap con alternates por idioma (hreflang) y entradas de video. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getSitemapData();
  const entries: Entry[] = [];

  const add = (paths: Partial<Record<Locale, string>>, extra: Partial<Entry> = {}) => {
    const languages = Object.fromEntries(Object.entries(paths).map(([l, p]) => [l, absolute(p!)]));
    for (const [, path] of Object.entries(paths)) {
      entries.push({ url: absolute(path!), alternates: { languages }, ...extra });
    }
  };
  const forAll = (fn: (l: Locale) => string) => Object.fromEntries(LOCALES.map((l) => [l, fn(l)]));

  add(forAll(routes.home), { changeFrequency: 'daily', priority: 1 });
  add(forAll(routes.method), { changeFrequency: 'monthly', priority: 0.9 });
  add(forAll(routes.courses), { changeFrequency: 'daily', priority: 0.9 });
  add(forAll(routes.paths), { changeFrequency: 'weekly', priority: 0.8 });
  add(forAll(routes.specializations), { changeFrequency: 'weekly', priority: 0.8 });
  add(forAll(routes.developers), { changeFrequency: 'monthly', priority: 0.5 });
  add(forAll(routes.donate), { changeFrequency: 'monthly', priority: 0.5 });
  add(forAll(routes.privacy), { changeFrequency: 'yearly', priority: 0.2 });
  add(forAll(routes.termsOfUse), { changeFrequency: 'yearly', priority: 0.2 });
  for (const kind of TAXONOMY_KINDS)
    add(
      forAll((l) => routes.terms(l, kind)),
      { changeFrequency: 'weekly', priority: 0.7 },
    );

  // Cursos (agrupados por id para enlazar sus traducciones)
  const coursesById = Map.groupBy(data.courses, (c) => c.courseId);
  for (const versions of coursesById.values()) {
    const paths = Object.fromEntries(
      versions.map((v) => [v.locale, routes.course(v.locale, v.slug)]),
    );
    add(paths, { lastModified: versions[0]!.updatedAt, changeFrequency: 'weekly', priority: 0.9 });
  }

  // Conceptos: una página indexable por concepto (long tail)
  const courseSlug = new Map(data.courses.map((c) => [`${c.courseId}:${c.locale}`, c.slug]));
  const conceptsById = Map.groupBy(data.concepts, (c) => c.conceptId);
  for (const versions of conceptsById.values()) {
    const paths = Object.fromEntries(
      versions.flatMap((v) => {
        const parent = courseSlug.get(`${v.courseId}:${v.locale}`);
        return parent ? [[v.locale, routes.concept(v.locale, parent, v.slug)]] : [];
      }),
    );
    const videos = versions[0]!.data.notion.videos.filter((video) => video.youtube || video.src);
    add(paths, {
      lastModified: versions[0]!.updatedAt,
      changeFrequency: 'monthly',
      priority: 0.7,
      ...(videos.length
        ? {
            videos: videos.map((video) => ({
              title: video.title ?? versions[0]!.data.title,
              description: versions[0]!.data.objective,
              thumbnail_loc: video.youtube
                ? `https://i.ytimg.com/vi/${video.youtube}/hqdefault.jpg`
                : absolute('/icon-512.png'),
              ...(video.youtube
                ? { player_loc: `https://www.youtube-nocookie.com/embed/${video.youtube}` }
                : { content_loc: video.src }),
            })),
          }
        : {}),
    });
  }

  for (const term of data.terms) {
    add(
      Object.fromEntries(
        term.translations.map((t) => [t.locale, routes.term(t.locale, term.kind, t.slug)]),
      ),
      { lastModified: term.updatedAt, changeFrequency: 'weekly', priority: 0.6 },
    );
  }
  // Intersecciones profesión × faceta: solo las que tienen cursos propios (ver computeIntersections).
  const intersections = Map.groupBy(
    LOCALES.flatMap((l) => data.intersections[l].map((i) => ({ locale: l, ...i }))),
    (i) => `${i.profession.id}:${i.term.id}`,
  );
  for (const versions of intersections.values()) {
    add(
      Object.fromEntries(
        versions.map((v) => [
          v.locale,
          routes.intersection(v.locale, v.profession.slug, v.term.kind, v.term.slug),
        ]),
      ),
      { changeFrequency: 'weekly', priority: 0.6 },
    );
  }
  for (const path of data.paths) {
    add(
      Object.fromEntries(path.translations.map((t) => [t.locale, routes.path(t.locale, t.slug)])),
      { lastModified: path.updatedAt, changeFrequency: 'weekly', priority: 0.7 },
    );
  }
  for (const spec of data.specializations) {
    add(
      Object.fromEntries(
        spec.translations.map((t) => [t.locale, routes.specialization(t.locale, t.slug)]),
      ),
      { lastModified: spec.updatedAt, changeFrequency: 'weekly', priority: 0.7 },
    );
  }

  return entries;
}
