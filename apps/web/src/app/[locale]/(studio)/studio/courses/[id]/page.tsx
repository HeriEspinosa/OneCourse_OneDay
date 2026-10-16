import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LOCALES, TAXONOMY_KINDS } from '@one/core';
import { courseActivity, getDb, hasUnpublishedChanges } from '@one/db';
import { addConcept, updateCourse } from '@/app/actions/studio';
import { ConceptList } from '@/components/studio/concept-list';
import { CourseActivity } from '@/components/studio/course-activity';
import { PublishPanel } from '@/components/studio/publish-panel';
import { Field, Panel, StatusBadge } from '@/components/studio/ui';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';

export const instant = false;

export default async function CourseEditor({ params }: PageProps<'/[locale]/studio/courses/[id]'>) {
  const locale = await getLocale();
  const t = getMessages(locale);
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

  const tr = (l: string) => course.translations.find((x) => x.locale === l);
  const selectedTerms = new Set(course.terms.map((x) => x.termId));
  const relation = (type: string, toId: string) =>
    course.relationsFrom.some((r) => r.type === type && r.toId === toId);
  const published = course.published.find((p) => p.locale === locale) ?? course.published[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link href={routes.studio(locale)} className="text-sm text-muted hover:text-ink">
          ← Cursos
        </Link>
        <h1 className="text-3xl font-extrabold">{tr(locale)?.title ?? course.key}</h1>
        <StatusBadge status={course.status} />
        <span className="text-sm text-muted">v{course.version}</span>
      </div>

      <Panel title="ONE Check, revisión y publicación">
        <PublishPanel
          courseId={course.id}
          locale={locale}
          status={course.status}
          live={course.published.length > 0}
          hasChanges={hasChanges}
          publicUrl={published ? routes.course(published.locale, published.slug) : undefined}
        />
        <CourseActivity entries={activity} />
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="Conceptos (ciclos O·N·E)">
          <ConceptList
            // Se vuelve a montar solo si cambia el conjunto (añadir/eliminar), no al reordenar.
            key={course.concepts
              .map((c) => c.id)
              .sort()
              .join()}
            courseId={course.id}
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
          <form action={addConcept.bind(null, course.id)} className="mt-4 flex gap-2">
            <input type="hidden" name="locale" value={locale} />
            <input
              name="title"
              required
              className="input"
              placeholder="Título del nuevo concepto"
            />
            <button className="btn btn-primary">Añadir</button>
          </form>
        </Panel>

        <form action={updateCourse.bind(null, course.id)} className="space-y-6">
          <Panel
            title="Curso"
            actions={<button className="btn btn-primary !py-2 text-sm">Guardar</button>}
          >
            <Field label="Nivel" className="mb-4">
              <select name="level" defaultValue={course.level} className="input">
                <option value="BEGINNER">Inicial</option>
                <option value="INTERMEDIATE">Intermedio</option>
                <option value="ADVANCED">Avanzado</option>
              </select>
            </Field>
            {LOCALES.map((l) => (
              <fieldset key={l} className="mb-5 space-y-3 rounded-xl border border-line p-4">
                <legend className="px-1 text-sm font-bold uppercase">{l}</legend>
                <Field label="Título">
                  <input name={`title.${l}`} defaultValue={tr(l)?.title} className="input" />
                </Field>
                <Field label="Slug" hint="vacío = se genera del título">
                  <input
                    name={`slug.${l}`}
                    defaultValue={tr(l)?.slug}
                    className="input font-mono text-sm"
                  />
                </Field>
                <Field label="Resumen" hint="70–160 caracteres (SEO)">
                  <textarea
                    name={`summary.${l}`}
                    defaultValue={tr(l)?.summary}
                    rows={3}
                    className="input"
                  />
                </Field>
                <Field label="Al terminar podrás…" hint="uno por línea">
                  <textarea
                    name={`outcomes.${l}`}
                    defaultValue={tr(l)?.outcomes.join('\n')}
                    rows={3}
                    className="input"
                  />
                </Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Título SEO">
                    <input
                      name={`seoTitle.${l}`}
                      defaultValue={tr(l)?.seoTitle ?? ''}
                      className="input"
                    />
                  </Field>
                  <Field label="Descripción SEO">
                    <input
                      name={`seoDescription.${l}`}
                      defaultValue={tr(l)?.seoDescription ?? ''}
                      className="input"
                    />
                  </Field>
                </div>
              </fieldset>
            ))}
          </Panel>

          <Panel title="Conexión al grafo">
            <p className="mb-3 text-sm text-muted">
              Todo curso debe llevar a otra cosa: elige al menos un nodo.
            </p>
            {TAXONOMY_KINDS.map((kind) => (
              <fieldset key={kind} className="mb-4">
                <legend className="mb-2 text-sm font-semibold">{t.terms.plural[kind]}</legend>
                <div className="flex flex-wrap gap-2">
                  {terms
                    .filter((term) => term.kind === kind)
                    .map((term) => (
                      <label
                        key={term.id}
                        className="chip cursor-pointer has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-paper"
                      >
                        <input
                          type="checkbox"
                          name="terms"
                          value={term.id}
                          defaultChecked={selectedTerms.has(term.id)}
                          className="sr-only"
                        />
                        {(
                          term.translations.find((x) => x.locale === locale) ?? term.translations[0]
                        )?.name ?? term.key}
                      </label>
                    ))}
                </div>
              </fieldset>
            ))}
            {(['NEXT', 'PREREQUISITE', 'RELATED'] as const).map((type) => (
              <fieldset key={type} className="mb-4">
                <legend className="mb-2 text-sm font-semibold">
                  {type === 'NEXT'
                    ? 'Siguiente curso natural'
                    : type === 'PREREQUISITE'
                      ? 'Este curso es prerrequisito de…'
                      : 'Relacionados'}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {others.map((other) => (
                    <label
                      key={other.id}
                      className="chip cursor-pointer has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-paper"
                    >
                      <input
                        type="checkbox"
                        name={`rel.${type}`}
                        value={other.id}
                        defaultChecked={relation(type, other.id)}
                        className="sr-only"
                      />
                      {(
                        other.translations.find((x) => x.locale === locale) ?? other.translations[0]
                      )?.title ?? other.key}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </Panel>
        </form>
      </div>
    </div>
  );
}
