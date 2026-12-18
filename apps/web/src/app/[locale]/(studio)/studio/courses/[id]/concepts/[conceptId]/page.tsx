import Link from 'next/link';
import { notFound } from 'next/navigation';
import { stringify } from 'yaml';
import { getDb } from '@one/db';
import { ConceptEditor } from '@/components/studio/concept-editor';
import { getT } from '@/i18n/server';
import { routes } from '@/lib/routes';

export const instant = false;

export default async function ConceptEditorPage({ params }: PageProps<'/[locale]/studio/courses/[id]/concepts/[conceptId]'>) {
  const { locale, t: messages } = await getT();
  const { concept: conceptLabels, history, practice, quiz, sim } = messages.studio;
  const { id, conceptId } = await params;
  const concept = await getDb().concept.findFirst({
    where: { id: conceptId, courseId: id },
    include: { translations: true, course: { include: { translations: true } }, practice: { include: { draft: true } } },
  });
  if (!concept) notFound();

  const empty = { title: '', slug: '', objective: '', source: '' };
  const pick = (l: 'es' | 'en') => {
    const t = concept.translations.find((x) => x.locale === l);
    return t ? { title: t.title, slug: t.slug, objective: t.objective, source: t.source } : empty;
  };
  const courseTitle = (concept.course.translations.find((t) => t.locale === locale) ?? concept.course.translations[0])?.title;
  const draft = concept.practice?.draft;

  return (
    <div className="space-y-4">
      <Link href={routes.studio(locale, 'courses', id)} className="text-sm text-muted hover:text-ink">
        ← {courseTitle}
      </Link>
      <h1 className="text-3xl font-extrabold">{pick(locale).title || concept.key}</h1>
      <ConceptEditor
        conceptId={concept.id}
        uiLocale={locale}
        labels={{ concept: conceptLabels, history, practice, quiz, sim }}
        initial={{ minutes: concept.estimatedMinutes, translations: { es: pick('es'), en: pick('en') }, practiceYaml: draft ? (draft.source ?? stringify(draft.authoring, { lineWidth: 0 })) : '' }}
      />
    </div>
  );
}
