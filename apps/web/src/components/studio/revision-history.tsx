'use client';

import { useEffect, useState } from 'react';
import { History, RotateCcw, X } from 'lucide-react';
import { diffLines, diffStats, type DiffLine } from '@one/core';
import { getRevision, listRevisions } from '@/app/actions/studio';
import { fmt, type Messages } from '@/i18n';

type Locale = 'es' | 'en';
type Revision = Awaited<ReturnType<typeof getRevision>>;
type Entry = Awaited<ReturnType<typeof listRevisions>>[number];

interface Props {
  conceptId: string;
  /** Idioma del contenido cuyas versiones se listan (pestaña ES/EN del editor). */
  locale: Locale;
  /** Idioma de la interfaz: textos y formato de fechas. */
  uiLocale: Locale;
  labels: Messages['studio']['history'];
  current: { objective: string; source: string };
  onRestore: (revision: { objective: string; source: string }) => void;
  onClose: () => void;
}

const CONTEXT = 2;

/** Colapsa los tramos largos sin cambios, dejando contexto alrededor de cada cambio. */
function withContext(diff: DiffLine[]): Array<DiffLine | { op: 'skip'; count: number }> {
  const keep = diff.map((d) => d.op !== 'same');
  diff.forEach((d, i) => {
    if (d.op === 'same') return;
    for (let k = Math.max(0, i - CONTEXT); k <= Math.min(diff.length - 1, i + CONTEXT); k++)
      keep[k] = true;
  });
  const out: Array<DiffLine | { op: 'skip'; count: number }> = [];
  diff.forEach((d, i) => {
    if (keep[i]) out.push(d);
    else {
      const last = out.at(-1);
      if (last?.op === 'skip') last.count++;
      else out.push({ op: 'skip', count: 1 });
    }
  });
  return out;
}

/**
 * Historial de la Noción (N) y el Objetivo (O): cada guardado con cambios es una revisión.
 * Se compara con lo que hay ahora en el editor y se puede restaurar (hay que guardar para confirmarlo).
 */
export function RevisionHistory({
  conceptId,
  locale,
  uiLocale,
  labels: t,
  current,
  onRestore,
  onClose,
}: Props) {
  const when = new Intl.DateTimeFormat(uiLocale, { dateStyle: 'medium', timeStyle: 'short' });
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [selected, setSelected] = useState<Revision | null>(null);

  useEffect(() => {
    let alive = true;
    listRevisions(conceptId, locale).then((rows) => {
      if (!alive) return;
      setEntries(rows);
      setSelected(null);
    });
    return () => {
      alive = false;
    };
  }, [conceptId, locale]);

  const diff = selected ? diffLines(current.source, selected.source) : null;
  const stats = diff ? diffStats(diff) : null;
  const same =
    selected && selected.source === current.source && selected.objective === current.objective;

  return (
    <section aria-labelledby="history-title" className="rounded-2xl border border-line bg-card p-5">
      <div className="mb-4 flex items-center gap-2">
        <History className="size-5" aria-hidden />
        <h2 id="history-title" className="font-display font-bold">
          {fmt(t.title, { locale: locale.toUpperCase() })}
        </h2>
        <span className="text-xs text-muted">{t.lead}</span>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto grid size-8 place-items-center rounded-lg hover:bg-paper"
          aria-label={t.close}
        >
          <X className="size-4" />
        </button>
      </div>

      {!entries ? (
        <p className="text-sm text-muted">{t.loading}</p>
      ) : !entries.length ? (
        <p className="text-sm text-muted">{t.empty}</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
          <ol className="max-h-[480px] space-y-1 overflow-y-auto" aria-label={t.versions}>
            {entries.map((entry, i) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={async () => setSelected(await getRevision(entry.id))}
                  aria-pressed={selected?.id === entry.id}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm ${selected?.id === entry.id ? 'bg-ink text-paper' : 'hover:bg-paper'}`}
                >
                  <span className="block font-semibold">
                    {when.format(new Date(entry.createdAt))}
                  </span>
                  <span
                    className={`block text-xs ${selected?.id === entry.id ? 'text-paper/70' : 'text-muted'}`}
                  >
                    {entry.author ?? t.import}
                    {i === 0 ? t.latest : ''}
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className="min-w-0">
            {!selected || !diff ? (
              <p className="text-sm text-muted">{t.pick}</p>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  {same ? (
                    <span className="font-semibold text-sprout-strong">{t.same}</span>
                  ) : (
                    <>
                      <span>
                        {stats!.added || stats!.removed ? (
                          <>
                            <span className="font-mono text-sprout-strong">+{stats!.added}</span>{' '}
                            {t.added} ·{' '}
                            <span className="font-mono text-danger">−{stats!.removed}</span>{' '}
                            {t.removed}
                          </>
                        ) : (
                          t.objectiveOnly
                        )}
                      </span>
                      <button
                        type="button"
                        className="btn btn-primary ml-auto !py-1.5 text-sm"
                        onClick={() =>
                          onRestore({ objective: selected.objective, source: selected.source })
                        }
                      >
                        <RotateCcw className="size-4" aria-hidden /> {t.restore}
                      </button>
                    </>
                  )}
                </div>

                {selected.objective !== current.objective ? (
                  <div className="rounded-lg border border-line p-3 text-sm">
                    <p className="mb-1 text-xs font-bold uppercase text-muted">{t.objective}</p>
                    <p className="text-danger line-through">{current.objective || '—'}</p>
                    <p className="text-sprout-strong">{selected.objective || '—'}</p>
                  </div>
                ) : null}

                <pre
                  className="max-h-[420px] overflow-auto rounded-lg border border-line bg-paper py-2 font-mono text-xs leading-relaxed"
                  aria-label={t.diff}
                >
                  {withContext(diff).map((line, i) =>
                    line.op === 'skip' ? (
                      <div key={i} className="px-3 py-0.5 text-muted">
                        {fmt(t.unchanged, { n: line.count })}
                      </div>
                    ) : (
                      <div
                        key={i}
                        className={`whitespace-pre-wrap px-3 ${line.op === 'add' ? 'bg-sprout-soft text-sprout-strong' : line.op === 'del' ? 'bg-danger-soft text-danger' : 'text-ink-soft'}`}
                      >
                        <span aria-hidden className="mr-2 select-none opacity-60">
                          {line.op === 'add' ? '+' : line.op === 'del' ? '−' : ' '}
                        </span>
                        {line.text || ' '}
                      </div>
                    ),
                  )}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
