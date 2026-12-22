import Link from 'next/link';
import { connection } from 'next/server';
import { Award, BookCheck, FileUp, Image as ImageIcon, Plus, Send, Users } from 'lucide-react';
import { getDb, getStudioOverview } from '@one/db';
import { CourseDirectory, type CourseDirectoryRow } from '@/components/studio/course-directory';
import { NewCourseForm } from '@/components/studio/new-course-form';
import { PageHeader, Panel, StatCard } from '@/components/studio/ui';
import { fmt } from '@/i18n';
import { getT } from '@/i18n/server';
import { routes } from '@/lib/routes';

export const instant = false;

export default async function StudioHome() {
  await connection();
  const { locale, t: messages } = await getT();
  const t = messages.studio;
  const db = getDb();
  const [overview, courses] = await Promise.all([
    getStudioOverview(db),
    db.course.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        translations: true,
        concepts: { select: { estimatedMinutes: true } },
        _count: { select: { concepts: true, enrollments: true } },
        published: { select: { locale: true, slug: true } },
        events: {
          where: { kind: 'SUBMITTED' },
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { createdAt: true, note: true, actor: { select: { name: true, email: true } } },
        },
      },
    }),
  ]);

  const titleOf = (course: (typeof courses)[number]) =>
    (course.translations.find((tr) => tr.locale === locale) ?? course.translations[0])?.title ??
    course.key;
  const pending = courses.filter((c) => c.status === 'REVIEW');

  const directoryRows: CourseDirectoryRow[] = courses.map((course) => {
    const pub = course.published.find((p) => p.locale === locale) ?? course.published[0];
    return {
      id: course.id,
      key: course.key,
      title: titleOf(course),
      href: routes.studio(locale, 'courses', course.id),
      publicUrl: pub ? routes.course(pub.locale, pub.slug) : undefined,
      status: course.status,
      level: course.level,
      version: course.version,
      updatedAt: course.updatedAt.toISOString(),
      updatedLabel: course.updatedAt.toLocaleDateString(locale),
      conceptCount: course._count.concepts,
      totalMinutes: course.concepts.reduce((sum, c) => sum + Math.max(0, c.estimatedMinutes), 0),
      enrollments: course._count.enrollments,
      locales: course.translations.map((tr) => tr.locale),
    };
  });

  const kpis = t.home.kpis;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.home.eyebrow}
        title={t.home.title}
        lead={t.home.lead}
        actions={
          <>
            <Link href={routes.studio(locale, 'import')} className="btn btn-ghost">
              <FileUp className="size-4" aria-hidden /> {t.home.uploadCourse}
            </Link>
            <a href="#new-course-panel" className="btn btn-sun">
              <Plus className="size-4" aria-hidden /> {t.home.newCourse}
            </a>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label={kpis.published}
          value={overview.courses.published}
          hint={fmt(kpis.ofTotal, { total: overview.courses.total })}
          icon={<BookCheck className="size-5" />}
          tone="sprout"
        />
        <StatCard
          label={kpis.inReview}
          value={overview.courses.review}
          hint={kpis.inReviewHint}
          icon={<Send className="size-5" />}
          tone="sky"
        />
        <StatCard
          label={kpis.enrollments}
          value={overview.enrollments.total}
          hint={fmt(kpis.last30d, { n: overview.enrollments.last30Days })}
          icon={<Users className="size-5" />}
          tone="sun"
        />
        <StatCard
          label={kpis.certificates}
          value={overview.certificates.active}
          hint={kpis.activeCerts}
          icon={<Award className="size-5" />}
          tone="sprout"
        />
        <StatCard
          label={kpis.media}
          value={overview.assets}
          hint={kpis.mediaHint}
          icon={<ImageIcon className="size-5" />}
        />
      </div>

      {pending.length ? (
        <Panel collapsible id="home-pending" title={fmt(t.home.pending, { n: pending.length })}>
          <ul className="divide-y divide-line">
            {pending.map((course) => {
              const sent = course.events[0];
              return (
                <li key={course.id}>
                  <Link
                    href={routes.studio(locale, 'courses', course.id)}
                    className="flex items-start gap-3 py-3 hover:underline"
                  >
                    <Send className="mt-1 size-4 shrink-0 text-sky-strong" aria-hidden />
                    <span className="min-w-0">
                      <span className="block font-semibold">{titleOf(course)}</span>
                      <span className="block text-xs text-muted">
                        {sent
                          ? `${sent.actor ? sent.actor.name || sent.actor.email : t.someone} · ${sent.createdAt.toLocaleDateString(locale)}`
                          : ''}
                        {sent?.note ? ` · «${sent.note.slice(0, 120)}»` : ''}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Panel>
      ) : null}

      <Panel collapsible id="new-course-panel" title={t.home.newCourse}>
        <NewCourseForm
          locale={locale}
          editorBase={routes.studio(locale, 'courses')}
          labels={t.newCourse}
          levels={messages.course.level}
        />
      </Panel>

      <CourseDirectory
        rows={directoryRows}
        editedLabel={t.home.edited}
        emptyLabel={t.home.empty}
        statusLabels={t.status}
        levelLabels={messages.course.level}
        labels={t.home.directory}
        common={t.common}
        paginationLabels={messages.common.pagination}
      />
    </div>
  );
}
