'use client';

import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Search, X } from 'lucide-react';
import { fmt, type Messages } from '@/i18n';

export interface SequenceOption {
  key: string;
  title: string;
  minutes: number;
  meta?: string;
}

interface Props {
  name?: string;
  initialKeys: string[];
  options: SequenceOption[];
  labels: Messages['studio']['paths'];
}

/**
 * Constructor visual ordenado para rutas (cursos por día) y especializaciones (rutas).
 * Mantiene un `<input type="hidden" name="items">` con las claves separadas por comas.
 */
export function SequenceBuilder({ name = 'items', initialKeys, options, labels: t }: Props) {
  const [selected, setSelected] = useState<string[]>(initialKeys);
  const [query, setQuery] = useState('');

  const byKey = useMemo(() => new Map(options.map((o) => [o.key, o])), [options]);
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const available = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options.filter((o) => {
      if (selectedSet.has(o.key)) return false;
      if (!q) return true;
      return o.title.toLowerCase().includes(q) || o.key.toLowerCase().includes(q);
    });
  }, [options, selectedSet, query]);

  const move = (index: number, to: number) => {
    if (to < 0 || to >= selected.length) return;
    const next = [...selected];
    const [item] = next.splice(index, 1);
    next.splice(to, 0, item!);
    setSelected(next);
  };

  const totalMinutes = selected.reduce((sum, key) => sum + (byKey.get(key)?.minutes ?? 0), 0);

  return (
    <div className="space-y-3 rounded-xl border border-line bg-paper/50 p-3">
      <input type="hidden" name={name} value={selected.join(',')} />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold uppercase text-muted">
          {fmt(t.selectedItems, { n: selected.length })}
        </span>
        {selected.length ? (
          <span className="font-semibold text-ink-soft">
            {fmt(t.totalDuration, { days: selected.length, minutes: totalMinutes })}
          </span>
        ) : null}
      </div>

      {!selected.length ? (
        <p className="text-xs text-muted">{t.emptyItems}</p>
      ) : (
        <ol className="space-y-1.5">
          {selected.map((key, idx) => {
            const opt = byKey.get(key);
            return (
              <li
                key={key}
                className="flex items-center gap-2 rounded-lg border border-line bg-card px-2.5 py-1.5 text-sm"
              >
                <span className="rounded-full bg-sun-soft px-2 py-0.5 text-[0.7rem] font-bold text-sun-strong">
                  {fmt(t.day, { n: idx + 1 })}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{opt?.title ?? key}</p>
                  <p className="truncate font-mono text-[0.7rem] text-muted">
                    {key} {opt?.minutes ? `· ${opt.minutes} min` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => move(idx, idx - 1)}
                  aria-label="Subir"
                  className="grid size-7 place-items-center rounded hover:bg-paper disabled:opacity-30"
                >
                  <ArrowUp className="size-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === selected.length - 1}
                  onClick={() => move(idx, idx + 1)}
                  aria-label="Bajar"
                  className="grid size-7 place-items-center rounded hover:bg-paper disabled:opacity-30"
                >
                  <ArrowDown className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelected((all) => all.filter((k) => k !== key))}
                  aria-label="Quitar"
                  className="grid size-7 place-items-center rounded text-danger hover:bg-danger-soft"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            );
          })}
        </ol>
      )}

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-muted"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchItems}
          className="input !py-1.5 !pl-8 text-xs"
        />
      </div>

      <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
        {available.slice(0, 20).map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => setSelected((all) => [...all, opt.key])}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-card"
          >
            <Plus className="size-3.5 shrink-0 text-sky-strong" aria-hidden />
            <span className="min-w-0 flex-1 truncate font-medium">{opt.title}</span>
            <span className="shrink-0 font-mono text-[0.7rem] text-muted">
              {opt.meta ?? `${opt.minutes} min`}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
