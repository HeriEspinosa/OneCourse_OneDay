import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { stringify } from 'yaml';
import { getDb } from '@one/db';
import { ConceptEditor } from '@/components/studio/concept-editor';
import { getT } from '@/i18n/server';
import { routes } from '@/lib/routes';

export const instant = false;

export default async function ConceptEditorPage({
  params,
}: PageProps<'/[locale]/studio/courses/[id]/concepts/[conceptId]'>) {
  const { locale, t: messages } = await getT();
  const { concept: conceptLabels, history, practice, quiz, sim, common } = messages.studio;
  const { id, conceptId } = await params;
  const db = getDb();
  const [concept, siblings] = await Promise.all([
    db.concept.findFirst({
      where: { id: conceptId, courseId: id },
      include: {
        translations: true,
        course: { include: { translations: true } },
        practice: { include: { draft: true } },
      },
    }),
    db.concept.findMany({
      where: { courseId: id },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        key: true,
        order: true,
        translations: { select: { locale: true, title: true } },
      },
    }),
  ]);
  if (!concept) notFound();

  const empty = { title: '', slug: '', objective: '', source: '' };
  const pick = (l: 'es' | 'en') => {
    const tr = concept.translations.find((x) => x.locale === l);
    return tr
      ? { title: tr.title, slug: tr.slug, objective: tr.objective, source: tr.source }
      : empty;
  };
  const courseTitle =
    (concept.course.translations.find((t) => t.locale === locale) ?? concept.course.translations[0])
      ?.title ?? concept.course.key;
  const draft = concept.practice?.draft;

  const siblingItems = siblings.map((s, idx) => ({
    id: s.id,
    index: idx + 1,
    title: (s.translations.find((t) => t.locale === locale) ?? s.translations[0])?.title ?? s.key,
    href: routes.studio(locale, 'courses', id, 'concepts', s.id),
  }));
  const currentIdx = siblingItems.findIndex((s) => s.id === concept.id);
  const prevSibling = currentIdx > 0 ? siblingItems[currentIdx - 1] : null;
  const nextSibling =
    currentIdx >= 0 && currentIdx < siblingItems.length - 1 ? siblingItems[currentIdx + 1] : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={routes.studio(locale, 'courses', id)}
          className="text-sm text-muted hover:text-ink"
        >
          ← {courseTitle}
        </Link>
        <div className="ml-auto flex flex-wrap items-center gap-2 text-sm">
          {prevSibling ? (
            <Link
              href={prevSibling.href}
              className="btn btn-ghost !px-3 !py-1.5 text-xs"
              title={prevSibling.title}
            >
              <ChevronLeft className="size-3.5" aria-hidden /> {conceptLabels.prevConcept}:{' '}
              {prevSibling.title}
            </Link>
          ) : null}
          {nextSibling ? (
            <Link
              href={nextSibling.href}
              className="btn btn-ghost !px-3 !py-1.5 text-xs"
              title={nextSibling.title}
            >
              {conceptLabels.nextConcept}: {nextSibling.title}{' '}
              <ChevronRight className="size-3.5" aria-hidden />
            </Link>
          ) : null}
        </div>
      </div>

      <h1 className="text-3xl font-extrabold">{pick(locale).title || concept.key}</h1>

      <ConceptEditor
        conceptId={concept.id}
        uiLocale={locale}
        siblings={siblingItems}
        labels={{ concept: conceptLabels, history, practice, quiz, sim, common }}
        initial={{
          minutes: concept.estimatedMinutes,
          translations: { es: pick('es'), en: pick('en') },
          practiceYaml: draft ? (draft.source ?? stringify(draft.authoring, { lineWidth: 0 })) : '',
        }}
      />
    </div>
  );
}
