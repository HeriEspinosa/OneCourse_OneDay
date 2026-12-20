import { getDb, listConceptFeedback } from '@one/db';
import { FeedbackManager, type FeedbackRow } from '@/components/studio/feedback-manager';
import { getLocale } from '@/i18n/server';

/** Bandeja editorial de reportes de errores y valoraciones de conceptos en Studio. */
export default async function StudioFeedbackPage() {
  const locale = await getLocale();
  const isEn = locale === 'en';
  const { items, counts } = await listConceptFeedback(getDb(), { take: 150 });

  const rows: FeedbackRow[] = items.map((item) => {
    const courseTitle =
      item.concept.course.translations.find((t) => t.locale === locale)?.title ??
      item.concept.course.translations[0]?.title ??
      item.concept.course.key;
    const conceptTitle =
      item.concept.translations.find((t) => t.locale === locale)?.title ??
      item.concept.translations[0]?.title ??
      item.concept.key;
    return {
      id: item.id,
      kind: item.kind,
      status: item.status,
      rating: item.rating,
      message: item.message,
      resolutionNote: item.resolutionNote,
      locale: item.locale,
      createdAt: item.createdAt.toISOString(),
      authorLabel: item.user ? item.user.name || item.user.email : isEn ? 'Anonymous' : 'Anónimo',
      courseId: item.courseId,
      courseTitle,
      conceptId: item.conceptId,
      conceptTitle,
    };
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold">
          {isEn ? 'Concept feedback' : 'Feedback de conceptos'}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {isEn
            ? 'Student error reports and clarity ratings linked directly to the concept editor.'
            : 'Reportes de errores y valoraciones de estudiantes enlazados directo al editor del concepto.'}
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            {isEn ? 'Open' : 'Abiertos'}
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold text-sun-strong">{counts.OPEN}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            {isEn ? 'Resolved' : 'Resueltos'}
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold text-sprout-strong">
            {counts.RESOLVED}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            {isEn ? 'Dismissed' : 'Descartados'}
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold">{counts.DISMISSED}</p>
        </div>
      </div>

      <FeedbackManager items={rows} locale={locale} />
    </div>
  );
}
