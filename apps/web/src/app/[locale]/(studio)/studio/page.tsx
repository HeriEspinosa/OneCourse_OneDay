import Link from 'next/link';
import { Layers } from 'lucide-react';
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
    include: { translations: true, _count: { select: { concepts: true } }, published: { select: { locale: true } } },
  });

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Studio ONE</p>
        <h1 className="mt-1 text-3xl font-extrabold">Cursos</h1>
        <p className="mt-1 text-muted">Cada curso es un día; cada concepto, un ciclo O·N·E. El ONE Check decide si se puede publicar.</p>
      </div>

      <Panel title="Nuevo curso">
        <NewCourseForm locale={locale} editorBase={routes.studio(locale, 'courses')} />
      </Panel>

      <div className="card divide-y divide-line">
        {courses.map((course) => {
          const t = course.translations.find((tr) => tr.locale === locale) ?? course.translations[0];
          return (
            <Link key={course.id} href={routes.studio(locale, 'courses', course.id)} className="flex flex-wrap items-center gap-4 p-4 hover:bg-paper">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{t?.title ?? course.key}</p>
                <p className="text-xs text-muted">
                  {course.key} · v{course.version} · editado {course.updatedAt.toLocaleDateString(locale)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-sm text-muted">
                <Layers className="size-4" aria-hidden /> {course._count.concepts}
              </span>
              <span className="text-xs font-semibold uppercase text-muted">{course.translations.map((tr) => tr.locale).join(' · ')}</span>
              <StatusBadge status={course.status} />
            </Link>
          );
        })}
        {!courses.length ? <p className="p-6 text-center text-muted">Aún no hay cursos. Crea el primero o importa contenido con <code>pnpm content:import</code>.</p> : null}
      </div>
    </div>
  );
}
