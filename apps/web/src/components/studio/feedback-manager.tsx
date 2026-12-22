'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import type { Locale } from '@one/core';
import { resolveFeedbackAction } from '@/app/actions/learner-tools';
import { fmt, type Messages } from '@/i18n';
import { routes } from '@/lib/routes';

export interface FeedbackRow {
  id: string;
  kind: 'HELPFUL' | 'UNCLEAR' | 'ERROR' | 'OUTDATED';
  status: 'OPEN' | 'RESOLVED' | 'DISMISSED';
  rating: number | null;
  message: string;
  resolutionNote: string | null;
  locale: string;
  createdAt: string;
  authorLabel: string;
  courseId: string;
  courseTitle: string;
  conceptId: string;
  conceptTitle: string;
}

/** Colores de la insignia por tipo de reporte; las etiquetas llegan del diccionario del idioma. */
const KIND_STYLE: Record<FeedbackRow['kind'], string> = {
  HELPFUL: 'bg-sprout-soft text-sprout-strong',
  UNCLEAR: 'bg-sky-soft text-sky-strong',
  ERROR: 'bg-sun-soft text-sun-strong',
  OUTDATED: 'bg-warn-soft text-warn',
};

/**
 * Gestor editorial de reportes y feedback de conceptos en Studio.
 * Recibe ya filtrada y paginada la página actual (el filtro por estado vive en la URL).
 */
export function FeedbackManager({
  items,
  locale,
  labels: t,
}: {
  items: FeedbackRow[];
  locale: Locale;
  labels: Messages['studio']['feedback'];
}) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const updateStatus = (id: string, status: 'OPEN' | 'RESOLVED' | 'DISMISSED') => {
    startTransition(async () => {
      await resolveFeedbackAction({ id, status, resolutionNote: notes[id] });
    });
  };

  return (
    <div className="space-y-4">
      {!items.length ? (
        <div className="card p-8 text-center text-muted">{t.empty}</div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            return (
              <li key={item.id} className="card p-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${KIND_STYLE[item.kind]}`}
                  >
                    {t.kinds[item.kind]}
                  </span>
                  {item.rating ? (
                    <span className="text-xs font-semibold text-muted">{item.rating} ★</span>
                  ) : null}
                  <span className="text-xs uppercase text-muted">{item.locale}</span>
                  <Link
                    href={routes.studio(
                      locale,
                      'courses',
                      item.courseId,
                      'concepts',
                      item.conceptId,
                    )}
                    className="inline-flex items-center gap-1 text-sm font-bold text-ink hover:text-sun-strong"
                  >
                    {item.courseTitle} · {item.conceptTitle}
                    <ExternalLink className="size-3.5" aria-hidden />
                  </Link>
                  <span className="ml-auto text-xs text-muted">
                    {item.authorLabel} ·{' '}
                    {new Date(item.createdAt).toLocaleDateString(
                      locale === 'en' ? 'en-US' : 'es-DO',
                    )}
                  </span>
                </div>

                <p className="whitespace-pre-wrap text-sm text-ink-soft">{item.message}</p>

                {item.resolutionNote ? (
                  <p className="rounded-lg bg-paper px-3 py-2 text-xs text-muted">
                    <strong>{t.editorialNote}</strong> {item.resolutionNote}
                  </p>
                ) : null}

                {item.status === 'OPEN' ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={notes[item.id] ?? ''}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))}
                      placeholder={t.notePlaceholder}
                      aria-label={fmt(t.noteLabel, { title: item.conceptTitle })}
                      className="min-w-56 flex-1 rounded-lg border border-line bg-paper px-3 py-1.5 text-xs text-ink"
                    />
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => updateStatus(item.id, 'RESOLVED')}
                      className="inline-flex items-center gap-1 rounded-full bg-sprout px-3 py-1.5 text-xs font-bold text-on-sprout"
                    >
                      <CheckCircle2 className="size-3.5" aria-hidden />
                      {t.resolve}
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => updateStatus(item.id, 'DISMISSED')}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-muted hover:text-ink"
                    >
                      <XCircle className="size-3.5" aria-hidden />
                      {t.dismiss}
                    </button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
