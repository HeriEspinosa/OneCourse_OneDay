'use client';

import { useEffect, useState } from 'react';
import { FileText, Film, Image as ImageIcon, Search, Sparkles } from 'lucide-react';
import { listAssets, type StudioAssetItem } from '@/app/actions/studio-media';
import { Dialog } from './dialog';

type KindFilter = 'ALL' | 'IMAGE' | 'PDF' | 'VIDEO' | 'LOTTIE' | 'RIVE';

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: StudioAssetItem) => void;
  /** Si se fija, restringe el selector a un solo tipo (p. ej. IMAGE para portada). */
  onlyKind?: Exclude<KindFilter, 'ALL'>;
  title: string;
  searchPlaceholder: string;
  emptyLabel: string;
  closeLabel: string;
  allLabel?: string;
}

/**
 * Selector reutilizable de la Biblioteca de Recursos.
 * Solo se monta cuando está abierto y NO contiene inputs de archivo para no interferir con otros formularios.
 */
export function MediaPicker({
  open,
  onClose,
  onSelect,
  onlyKind,
  title,
  searchPlaceholder,
  emptyLabel,
  closeLabel,
  allLabel = 'Todos',
}: Props) {
  const [kind, setKind] = useState<KindFilter>(onlyKind ?? 'ALL');
  const [q, setQ] = useState('');
  const [items, setItems] = useState<StudioAssetItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await listAssets({ kind: onlyKind ?? kind, q, take: 36 });
        if (alive) setItems(res.items);
      } finally {
        if (alive) setLoading(false);
      }
    }, 150);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [open, kind, onlyKind, q]);

  if (!open) return null;

  return (
    <Dialog open={open} onClose={onClose} title={title} closeLabel={closeLabel} size="lg">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-52 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted"
              aria-hidden
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={searchPlaceholder}
              className="input !py-1.5 !pl-9 text-sm"
              autoFocus
            />
          </div>
          {!onlyKind ? (
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as KindFilter)}
              className="input !w-auto !py-1.5 text-sm"
            >
              <option value="ALL">{allLabel}</option>
              <option value="IMAGE">IMAGE</option>
              <option value="PDF">PDF</option>
              <option value="VIDEO">VIDEO</option>
              <option value="LOTTIE">LOTTIE</option>
              <option value="RIVE">RIVE</option>
            </select>
          ) : null}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-xl bg-paper" />
            ))}
          </div>
        ) : !items.length ? (
          <p className="py-8 text-center text-sm text-muted">{emptyLabel}</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className="group flex flex-col overflow-hidden rounded-xl border border-line bg-paper text-left transition hover:border-ink"
              >
                <div className="grid aspect-video w-full place-items-center overflow-hidden bg-card">
                  {item.kind === 'IMAGE' ? (
                    <img
                      src={item.url}
                      alt={item.alt ?? item.title ?? ''}
                      className="size-full object-cover"
                      loading="lazy"
                    />
                  ) : item.kind === 'PDF' ? (
                    <FileText className="size-8 text-sun-strong" aria-hidden />
                  ) : item.kind === 'VIDEO' ? (
                    <Film className="size-8 text-sky-strong" aria-hidden />
                  ) : item.kind === 'LOTTIE' || item.kind === 'RIVE' ? (
                    <Sparkles className="size-8 text-sprout-strong" aria-hidden />
                  ) : (
                    <ImageIcon className="size-8 text-muted" aria-hidden />
                  )}
                </div>
                <div className="p-2.5">
                  <p className="truncate text-xs font-semibold group-hover:underline">
                    {item.title || item.alt || item.id}
                  </p>
                  <p className="mt-0.5 font-mono text-[0.7rem] text-muted">{item.kind}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </Dialog>
  );
}
