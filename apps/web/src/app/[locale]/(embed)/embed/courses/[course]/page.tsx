import { notFound } from 'next/navigation';
import { Clock } from 'lucide-react';
import { formatMinutes, getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { getCourse, publishedSlugs } from '@/lib/data';
import { routes } from '@/lib/routes';
import { SITE_URL } from '@/lib/site';

export const instant = false;

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const { courses } = await publishedSlugs(params.locale === 'en' ? 'en' : 'es');
  return courses.length ? courses.map((c) => ({ course: c.slug })) : [{ course: '__none__' }];
}

export default async function EmbedCourse({
  params,
}: PageProps<'/[locale]/embed/courses/[course]'>) {
  const locale = await getLocale();
  const t = getMessages(locale);
  const course = await getCourse(locale, (await params).course);
  if (!course) notFound();
  return (
    <article>
      <p className="eyebrow">{t.one.badge}</p>
      <h1 className="mt-2 text-3xl font-extrabold">{course.title}</h1>
      <p className="mt-2 text-muted">{course.summary}</p>
      <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-ink-soft">
        <Clock className="size-4" aria-hidden /> {formatMinutes(course.minutes, locale)} ·{' '}
        {course.concepts.length} {t.course.concepts}
      </p>
      <ol className="mt-6 space-y-2">
        {course.concepts.map((c, i) => (
          <li key={c.id}>
            <a
              href={`/${locale}/embed/courses/${course.slug}/${c.slug}`}
              className="card card-hover block p-4"
            >
              <span className="font-semibold">
                {i + 1}. {c.title}
              </span>
              <span className="mt-1 block text-sm text-muted">O · {c.objective}</span>
            </a>
          </li>
        ))}
      </ol>
      <a
        href={`${SITE_URL}${routes.course(locale, course.slug)}`}
        target="_blank"
        rel="noopener"
        className="btn btn-sun mt-6"
      >
        {t.course.start} ↗
      </a>
    </article>
  );
}
