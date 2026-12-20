'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import type { Locale } from '@one/core';

interface Hit {
  type: 'COURSE' | 'CONCEPT' | 'TERM' | 'PATH' | 'SPECIALIZATION';
  title: string;
  summary: string;
  href: string;
}

interface Props {
  locale: Locale;
  searchPage: string;
  labels: {
    button: string;
    placeholder: string;
    hint: string;
    shortcut: string;
    close: string;
    empty: string;
    typesLabels: Record<Hit['type'], string>;
  };
}

/** Buscador instantáneo (Ctrl/⌘ + K) con <dialog> nativo: cero dependencias. */
export function SearchPalette({ locale, searchPage, labels }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<Hit[]>([]);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);

  const open = useCallback(() => {
    dialog.current?.showModal();
    requestAnimationFrame(() => input.current?.focus());
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setHits([]);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?locale=${locale}&q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        const data = (await res.json()) as { hits: Hit[] };
        setHits(data.hits);
        setActive(0);
      } catch {
        // búsqueda cancelada o sin red
      } finally {
        setLoading(false);
      }
    }, 140);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, locale]);

  const go = (href: string) => {
    dialog.current?.close();
    setQuery('');
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, hits.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const hit = hits[active];
      go(hit ? hit.href : `${searchPage}?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="flex h-10 items-center gap-2 rounded-full border border-line bg-card px-3 text-sm text-muted hover:border-line-strong hover:text-ink"
        aria-label={labels.button}
        title={labels.shortcut}
      >
        <Search className="size-4" aria-hidden />
        <span className="hidden md:inline">{labels.button}</span>
        <kbd className="hidden md:inline" aria-hidden>
          Ctrl K
        </kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label={labels.button}
        className="m-auto mt-[12vh] w-[min(40rem,calc(100vw-2rem))] rounded-2xl border border-line bg-card p-0 text-ink shadow-one backdrop:bg-ink/40 backdrop:backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-5 text-muted" aria-hidden />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={labels.placeholder}
            className="h-14 w-full bg-transparent text-lg outline-none placeholder:text-muted"
            role="combobox"
            aria-expanded={hits.length > 0}
            aria-controls="one-search-results"
            aria-activedescendant={hits[active] ? `one-hit-${active}` : undefined}
          />
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="text-sm text-muted hover:text-ink"
          >
            {labels.close}
          </button>
        </div>
        <ul id="one-search-results" role="listbox" className="max-h-[60vh] overflow-y-auto p-2">
          {query.trim().length < 2 ? (
            <li className="px-3 py-6 text-center text-sm text-muted">{labels.hint}</li>
          ) : hits.length === 0 && !loading ? (
            <li className="px-3 py-6 text-center text-sm text-muted">
              {labels.empty.replace('{q}', query)}
            </li>
          ) : (
            hits.map((hit, i) => (
              <li key={hit.href} id={`one-hit-${i}`} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(hit.href)}
                  className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left ${i === active ? 'bg-paper' : ''}`}
                >
                  <span className="mt-0.5 shrink-0 rounded-full bg-sun-soft px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wide text-sun-strong">
                    {labels.typesLabels[hit.type]}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{hit.title}</span>
                    {hit.summary ? (
                      <span className="block truncate text-sm text-muted">{hit.summary}</span>
                    ) : null}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </dialog>
    </>
  );
}
