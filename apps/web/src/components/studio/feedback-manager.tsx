'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import type { Locale } from '@one/core';
import { resolveFeedbackAction } from '@/app/actions/learner-tools';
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

const KIND_BADGE: Record<FeedbackRow['kind'], { es: string; en: string; cls: string }> = {
  HELPFUL: { es: 'Útil', en: 'Helpful', cls: 'bg-sprout-soft text-sprout-strong' },
  UNCLEAR: { es: 'Confuso', en: 'Unclear', cls: 'bg-sky-soft text-sky-strong' },
  ERROR: { es: 'Error', en: 'Error', cls: 'bg-sun-soft text-sun-strong' },
  OUTDATED: { es: 'Desactualizado', en: 'Outdated', cls: 'bg-warn-soft text-warn' },
};

/** Gestor editorial de reportes y feedback de conceptos en Studio. */
export function FeedbackManager({ items, locale }: { items: FeedbackRow[]; locale: Locale }) {
  const isEn = locale === 'en';
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED' | 'DISMISSED'>('OPEN');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const visible = filter === 'ALL' ? items : items.filter((item) => item.status === filter);

  const updateStatus = (id: string, status: 'OPEN' | 'RESOLVED' | 'DISMISSED') => {
    startTransition(async () => {
      await resolveFeedbackAction({ id, status, resolutionNote: notes[id] });
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['OPEN', 'RESOLVED', 'DISMISSED', 'ALL'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${
              filter === tab
                ? 'border-ink bg-ink text-paper'
                : 'border-line bg-card text-muted hover:text-ink'
            }`}
          >
            {tab === 'OPEN'
              ? isEn
                ? 'Open'
                : 'Abiertos'
              : tab === 'RESOLVED'
                ? isEn
                  ? 'Resolved'
                  : 'Resueltos'
                : tab === 'DISMISSED'
                  ? isEn
                    ? 'Dismissed'
                    : 'Descartados'
                  : isEn
                    ? 'All'
                    : 'Todos'}
          </button>
        ))}
      </div>

      {!visible.length ? (
        <div className="card p-8 text-center text-muted">
          {isEn ? 'No feedback items in this view.' : 'No hay reportes en esta vista.'}
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((item) => {
            const badge = KIND_BADGE[item.kind];
            return (
              <li key={item.id} className="card p-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}>
                    {isEn ? badge.en : badge.es}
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
                    {new Date(item.createdAt).toLocaleDateString(isEn ? 'en-US' : 'es-DO')}
                  </span>
                </div>

                <p className="whitespace-pre-wrap text-sm text-ink-soft">{item.message}</p>

                {item.resolutionNote ? (
                  <p className="rounded-lg bg-paper px-3 py-2 text-xs text-muted">
                    <strong>{isEn ? 'Editorial note:' : 'Nota editorial:'}</strong>{' '}
                    {item.resolutionNote}
                  </p>
                ) : null}

                {item.status === 'OPEN' ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={notes[item.id] ?? ''}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))}
                      placeholder={
                        isEn ? 'Optional resolution note…' : 'Nota de resolución opcional…'
                      }
                      className="min-w-56 flex-1 rounded-lg border border-line bg-paper px-3 py-1.5 text-xs text-ink"
                    />
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => updateStatus(item.id, 'RESOLVED')}
                      className="inline-flex items-center gap-1 rounded-full bg-sprout px-3 py-1.5 text-xs font-bold text-on-sprout"
                    >
                      <CheckCircle2 className="size-3.5" aria-hidden />
                      {isEn ? 'Resolve' : 'Resolver'}
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => updateStatus(item.id, 'DISMISSED')}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-muted hover:text-ink"
                    >
                      <XCircle className="size-3.5" aria-hidden />
                      {isEn ? 'Dismiss' : 'Descartar'}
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
