import type { Metadata } from 'next';
import { LOCALES } from '@one/core';
import { PageHero, SectionTitle, TermChips } from '@/components/catalog/bits';
import { CourseGrid } from '@/components/catalog/course-card';
import { JsonLd } from '@/components/seo/json-ld';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { listCourses, listTerms } from '@/lib/data';
import { routes } from '@/lib/routes';
import { itemListLd, pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getMessages(locale);
  return pageMetadata({
    locale,
    title: t.nav.courses,
    description: t.meta.coursesDescription,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.courses(l)])),
  });
}

export default async function CoursesPage() {
  const locale = await getLocale();
  const t = getMessages(locale);
  const [courses, branches, professions, technologies] = await Promise.all([
    listCourses(locale),
    listTerms(locale, 'BRANCH'),
    listTerms(locale, 'PROFESSION'),
    listTerms(locale, 'TECHNOLOGY'),
  ]);

  return (
    <>
      <JsonLd data={itemListLd(locale, courses, t.nav.courses)} />
      <PageHero eyebrow={t.one.tagline} title={t.nav.courses} lead={t.home.lead}>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="min-w-0">
            <p className="mb-2 text-sm font-semibold text-muted">{t.terms.plural.PROFESSION}</p>
            <TermChips terms={professions} locale={locale} scrollOnMobile />
          </div>
          <div className="min-w-0">
            <p className="mb-2 text-sm font-semibold text-muted">{t.terms.plural.TECHNOLOGY}</p>
            <TermChips terms={technologies} locale={locale} scrollOnMobile />
          </div>
        </div>
      </PageHero>
      <div className="container-one space-y-16 py-12">
        {branches.map((branch) => {
          const inBranch = courses.filter((c) => c.terms.some((term) => term.id === branch.id));
          if (!inBranch.length) return null;
          return (
            <section key={branch.id}>
              <SectionTitle
                title={branch.name}
                lead={branch.description}
                action={{
                  href: routes.term(locale, 'BRANCH', branch.slug),
                  label: t.common.seeAll,
                }}
              />
              <CourseGrid courses={inBranch} locale={locale} />
            </section>
          );
        })}
      </div>
    </>
  );
}
