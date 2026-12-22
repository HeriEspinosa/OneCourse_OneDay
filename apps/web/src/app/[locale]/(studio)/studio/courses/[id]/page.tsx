import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LOCALES, type Locale } from '@one/core';
import { courseActivity, getDb, hasUnpublishedChanges } from '@one/db';
import { AddConceptForm } from '@/components/studio/add-concept-form';
import { ConceptList } from '@/components/studio/concept-list';
import { CourseActivity } from '@/components/studio/course-activity';
import { CourseHeaderActions } from '@/components/studio/course-header-actions';
import { CourseHealth } from '@/components/studio/course-health';
import {
  CourseSettingsForm,
  type CourseTranslationState,
} from '@/components/studio/course-settings-form';
import { PublishPanel } from '@/components/studio/publish-panel';
import { Panel, StatusBadge } from '@/components/studio/ui';
import { fmt, getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { SITE_URL } from '@/lib/site';

export const instant = false;

export default async function CourseEditor({ params }: PageProps<'/[locale]/studio/courses/[id]'>) {
  const locale = await getLocale();
  const t = getMessages(locale);
  const st = t.studio;
  const { id } = await params;
  const db = getDb();
  const [course, terms, others, activity, hasChanges] = await Promise.all([
    db.course.findUnique({
      where: { id },
      include: {
        translations: true,
        terms: true,
        relationsFrom: true,
        published: { select: { locale: true, slug: true } },
        concepts: {
          orderBy: { order: 'asc' },
          include: {
            translations: true,
            practice: { select: { type: true, draft: { select: { practiceId: true } } } },
          },
        },
      },
    }),
    db.taxonomyTerm.findMany({
      orderBy: [{ kind: 'asc' }, { order: 'asc' }],
      include: { translations: true },
    }),
    db.course.findMany({ where: { NOT: { id } }, include: { translations: true } }),
    courseActivity(db, id),
    hasUnpublishedChanges(db, id).catch(() => true),
  ]);
  if (!course) notFound();

  const coverAsset = course.coverAssetId
    ? await db.asset.findUnique({
        where: { id: course.coverAssetId },
        select: { id: true, url: true, alt: true },
      })
    : null;

  const tr = (l: Locale) => course.translations.find((x) => x.locale === l);
  const courseTitle = tr(locale)?.title ?? course.translations[0]?.title ?? course.key;
  const published = course.published.find((p) => p.locale === locale) ?? course.published[0];

  const totalMinutes = course.concepts.reduce((sum, c) => sum + Math.max(0, c.estimatedMinutes), 0);
  const bilingualCount = course.concepts.filter((c) =>
    LOCALES.every((l) => {
      const ct = c.translations.find((x) => x.locale === l);
      return Boolean(ct?.title.trim() && ct.objective.trim() && ct.source.trim());
    }),
  ).length;
  const practiceCount = course.concepts.filter((c) => Boolean(c.practice?.draft)).length;

  const initialTranslations: Record<Locale, CourseTranslationState> = {
    es: {
      title: tr('es')?.title ?? '',
      slug: tr('es')?.slug ?? '',
      summary: tr('es')?.summary ?? '',
      outcomes: tr('es')?.outcomes.join('\n') ?? '',
      seoTitle: tr('es')?.seoTitle ?? '',
      seoDescription: tr('es')?.seoDescription ?? '',
    },
    en: {
      title: tr('en')?.title ?? '',
      slug: tr('en')?.slug ?? '',
      summary: tr('en')?.summary ?? '',
      outcomes: tr('en')?.outcomes.join('\n') ?? '',
      seoTitle: tr('en')?.seoTitle ?? '',
      seoDescription: tr('en')?.seoDescription ?? '',
    },
  };

  const selectedRelations: Record<'NEXT' | 'PREREQUISITE' | 'RELATED', string[]> = {
    NEXT: course.relationsFrom.filter((r) => r.type === 'NEXT').map((r) => r.toId),
    PREREQUISITE: course.relationsFrom.filter((r) => r.type === 'PREREQUISITE').map((r) => r.toId),
    RELATED: course.relationsFrom.filter((r) => r.type === 'RELATED').map((r) => r.toId),
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link href={routes.studio(locale)} className="text-sm text-muted hover:text-ink">
          {st.course.back}
        </Link>
        <h1 className="text-3xl font-extrabold">{courseTitle}</h1>
        <StatusBadge status={course.status} labels={st.status} />
        <span className="text-sm text-muted">v{course.version}</span>
        <CourseHeaderActions
          courseId={course.id}
          courseKey={course.key}
          courseTitle={courseTitle}
          studioHomeHref={routes.studio(locale)}
          courseEditorBase={routes.studio(locale, 'courses')}
          directoryLabels={st.home.directory}
          common={st.common}
        />
      </div>

      <CourseHealth
        conceptCount={course.concepts.length}
        totalMinutes={totalMinutes}
        termCount={course.terms.length}
        bilingualCount={bilingualCount}
        practiceCount={practiceCount}
        labels={st.course.health}
      />

      <Panel collapsible id="course-publish" title={st.course.publishPanel}>
        <PublishPanel
          courseId={course.id}
          locale={locale}
          status={course.status}
          live={course.published.length > 0}
          hasChanges={hasChanges}
          publicUrl={published ? routes.course(published.locale, published.slug) : undefined}
          labels={st.publish}
        />
        <CourseActivity
          entries={activity}
          locale={locale}
          labels={st.activity}
          someone={st.someone}
        />
      </Panel>

      <div className="grid items-start gap-6 xl:grid-cols-[1.25fr_1fr]">
        <Panel
          collapsible
          id="course-concepts"
          title={st.course.concepts}
          actions={
            <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-semibold text-muted">
              {fmt(st.course.totalMinutes, { n: totalMinutes })}
            </span>
          }
        >
          <ConceptList
            // Se vuelve a montar solo si cambia el conjunto (añadir/eliminar/duplicar), no al reordenar.
            key={course.concepts
              .map((c) => c.id)
              .sort()
              .join()}
            courseId={course.id}
            labels={st.conceptList}
            initial={course.concepts.map((concept) => {
              const ct =
                concept.translations.find((x) => x.locale === locale) ?? concept.translations[0];
              return {
                id: concept.id,
                title: ct?.title ?? concept.key,
                href: routes.studio(locale, 'courses', course.id, 'concepts', concept.id),
                objective: Boolean(ct?.objective),
                notion: Boolean(ct?.source),
                practice: concept.practice?.draft
                  ? t.course.practiceTypes[concept.practice.type]
                  : null,
                minutes: concept.estimatedMinutes,
                locales: concept.translations.map((x) => x.locale),
              };
            })}
          />
          <AddConceptForm
            courseId={course.id}
            locale={locale}
            placeholder={st.course.newConcept}
            addLabel={st.course.add}
            addingLabel={st.course.adding}
          />
        </Panel>

        <CourseSettingsForm
          courseId={course.id}
          uiLocale={locale}
          siteUrl={SITE_URL}
          initialLevel={course.level}
          initialCover={coverAsset}
          initialTranslations={initialTranslations}
          terms={terms.map((term) => ({
            id: term.id,
            kind: term.kind,
            name:
              (term.translations.find((x) => x.locale === locale) ?? term.translations[0])?.name ??
              term.key,
          }))}
          selectedTermIds={course.terms.map((x) => x.termId)}
          otherCourses={others.map((other) => ({
            id: other.id,
            title:
              (other.translations.find((x) => x.locale === locale) ?? other.translations[0])
                ?.title ?? other.key,
          }))}
          selectedRelations={selectedRelations}
          labels={st.course}
          levelLabels={t.course.level}
          termPluralLabels={t.terms.plural}
          common={st.common}
        />
      </div>
    </div>
  );
}
