import Link from 'next/link';
import { Layers, Send } from 'lucide-react';
import { getDb } from '@one/db';
import { NewCourseForm } from '@/components/studio/new-course-form';
import { Panel, StatusBadge } from '@/components/studio/ui';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';

export const instant = false;

export default async function StudioHome() {
  const locale = await getLocale();
  const courses = await getDb().course.findMany({
    orderBy: { updatedAt: 'desc' },
    include: {
      translations: true,
      _count: { select: { concepts: true } },
      published: { select: { locale: true } },
      events: {
        where: { kind: 'SUBMITTED' },
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { createdAt: true, note: true, actor: { select: { name: true, email: true } } },
      },
    },
  });
  const title = (course: (typeof courses)[number]) =>
    (course.translations.find((tr) => tr.locale === locale) ?? course.translations[0])?.title ??
    course.key;
  const pending = courses.filter((c) => c.status === 'REVIEW');

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Studio ONE</p>
        <h1 className="mt-1 text-3xl font-extrabold">Cursos</h1>
        <p className="mt-1 text-muted">
          Cada curso es un día; cada concepto, un ciclo O·N·E. El ONE Check decide si se puede
          publicar.
        </p>
      </div>

      {pending.length ? (
        <Panel title={`Pendientes de revisión (${pending.length})`}>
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
                      <span className="block font-semibold">{title(course)}</span>
                      <span className="block text-xs text-muted">
                        {sent
                          ? `${sent.actor ? sent.actor.name || sent.actor.email : 'Alguien'} · ${sent.createdAt.toLocaleDateString(locale)}`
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

      <Panel title="Nuevo curso">
        <NewCourseForm locale={locale} editorBase={routes.studio(locale, 'courses')} />
      </Panel>

      <div className="card divide-y divide-line">
        {courses.map((course) => {
          return (
            <Link
              key={course.id}
              href={routes.studio(locale, 'courses', course.id)}
              className="flex flex-wrap items-center gap-4 p-4 hover:bg-paper"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{title(course)}</p>
                <p className="text-xs text-muted">
                  {course.key} · v{course.version} · editado{' '}
                  {course.updatedAt.toLocaleDateString(locale)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-sm text-muted">
                <Layers className="size-4" aria-hidden /> {course._count.concepts}
              </span>
              <span className="text-xs font-semibold uppercase text-muted">
                {course.translations.map((tr) => tr.locale).join(' · ')}
              </span>
              <StatusBadge status={course.status} />
            </Link>
          );
        })}
        {!courses.length ? (
          <p className="p-6 text-center text-muted">
            Aún no hay cursos. Crea el primero o importa contenido con{' '}
            <code>pnpm content:import</code>.
          </p>
        ) : null}
      </div>
    </div>
  );
}
