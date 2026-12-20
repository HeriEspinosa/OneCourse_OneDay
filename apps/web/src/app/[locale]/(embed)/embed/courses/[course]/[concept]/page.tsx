import { notFound } from 'next/navigation';
import { Notion } from '@/components/notion/notion';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { getConcept, getCourse, publishedSlugs } from '@/lib/data';
import { routes } from '@/lib/routes';
import { SITE_URL } from '@/lib/site';

export const instant = false;

export async function generateStaticParams({
  params,
}: {
  params: { locale: string; course: string };
}) {
  const { courses, concepts } = await publishedSlugs(params.locale === 'en' ? 'en' : 'es');
  const course = courses.find((c) => c.slug === params.course);
  const list = course ? concepts.filter((c) => c.courseId === course.courseId) : [];
  return list.length ? list.map((c) => ({ concept: c.slug })) : [{ concept: '__none__' }];
}

export default async function EmbedConcept({
  params,
}: PageProps<'/[locale]/embed/courses/[course]/[concept]'>) {
  const locale = await getLocale();
  const t = getMessages(locale);
  const { course: courseSlug, concept: conceptSlug } = await params;
  const course = await getCourse(locale, courseSlug);
  const concept = course ? await getConcept(locale, course.id, conceptSlug) : null;
  if (!course || !concept) notFound();
  const practiceUrl = `${SITE_URL}${routes.concept(locale, course.slug, concept.slug)}#execution`;
  return (
    <article>
      <a
        href={`/${locale}/embed/courses/${course.slug}`}
        className="text-sm text-muted hover:text-ink"
      >
        ← {course.title}
      </a>
      <h1 className="mt-3 text-3xl font-extrabold">{concept.title}</h1>
      <p className="mt-4 rounded-2xl border border-sun/40 bg-sun-soft p-4 font-semibold">
        <span className="text-sun-strong">O · </span>
        {concept.objective}
      </p>
      <div className="mt-6">
        <Notion hast={concept.notion.hast} />
      </div>
      <div className="mt-8 rounded-2xl border border-sprout/40 bg-sprout-soft p-5">
        <p className="font-display font-bold">E · {t.practice.title}</p>
        <p className="mt-1 text-sm text-muted">{t.practice.lead}</p>
        <a href={practiceUrl} target="_blank" rel="noopener" className="btn btn-primary mt-4">
          {t.practice.start} ↗
        </a>
      </div>
    </article>
  );
}
