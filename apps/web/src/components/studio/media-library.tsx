'use client';

import { useState } from 'react';
import { Copy, FileText, Film, Pencil, Search, Sparkles, Trash2, Upload } from 'lucide-react';
import { createVideoUpload } from '@/app/actions/studio';
import {
  deleteAsset,
  listAssets,
  updateAsset,
  type StudioAssetItem,
} from '@/app/actions/studio-media';
import { fmt, type Messages } from '@/i18n';
import { assetDirective } from '@/lib/asset-directive';
import { ConfirmDialog, Dialog } from './dialog';
import { useToast } from './toast';
import { EmptyState, Field } from './ui';

type KindFilter = 'ALL' | 'IMAGE' | 'PDF' | 'VIDEO' | 'LOTTIE' | 'RIVE';

interface Props {
  locale: string;
  initialItems: StudioAssetItem[];
  initialCursor: string | null;
  labels: Messages['studio']['media'];
  common: Messages['studio']['common'];
}

function formatBytes(size: number | null): string {
  if (!size) return '—';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

/** Biblioteca visual de recursos de Studio con subida múltiple, filtros, edición de alt/título y borrado protegido. */
export function MediaLibrary({ locale, initialItems, initialCursor, labels: t, common }: Props) {
  const { notify } = useToast();
  const [items, setItems] = useState<StudioAssetItem[]>(initialItems);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [kind, setKind] = useState<KindFilter>('ALL');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ done: number; total: number } | null>(
    null,
  );
  const [dropActive, setDropActive] = useState(false);

  const [editing, setEditing] = useState<StudioAssetItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAlt, setEditAlt] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);

  const [deleting, setDeleting] = useState<StudioAssetItem | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const reload = async (nextKind: KindFilter, nextQ: string) => {
    setLoading(true);
    try {
      const res = await listAssets({ kind: nextKind, q: nextQ, take: 48 });
      setItems(res.items);
      setCursor(res.nextCursor);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = async () => {
    if (!cursor) return;
    setLoading(true);
    try {
      const res = await listAssets({ kind, q, cursor, take: 48 });
      setItems((prev) => [...prev, ...res.items]);
      setCursor(res.nextCursor);
    } finally {
      setLoading(false);
    }
  };

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (!files.length) return;
    setUploadProgress({ done: 0, total: files.length });
    let uploaded = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i]!;
      try {
        if (file.type.startsWith('video/')) {
          const prep = await createVideoUpload(file.name);
          if (!('error' in prep)) {
            const form = new FormData();
            form.set('file', file);
            const up = await fetch(prep.uploadURL, { method: 'POST', body: form });
            if (up.ok) uploaded++;
          }
        } else {
          const form = new FormData();
          form.set('file', file);
          form.set('alt', file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
          const res = await fetch('/api/studio/upload', { method: 'POST', body: form });
          if (res.ok) uploaded++;
        }
      } catch {
        // Continúa con el resto del lote.
      }
      setUploadProgress({ done: i + 1, total: files.length });
    }

    setUploadProgress(null);
    if (uploaded > 0) {
      notify(fmt(t.uploadedCount, { n: uploaded }), 'ok');
      await reload(kind, q);
    } else {
      notify(common.error, 'error');
    }
  };

  const copyDirective = async (asset: StudioAssetItem) => {
    await navigator.clipboard.writeText(assetDirective(asset));
    notify(common.copied, 'ok');
  };

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingMeta(true);
    try {
      const res = await updateAsset({ id: editing.id, title: editTitle, alt: editAlt });
      if (res.ok) {
        setItems((prev) =>
          prev.map((a) =>
            a.id === editing.id ? { ...a, title: editTitle || null, alt: editAlt || null } : a,
          ),
        );
        setEditing(null);
        notify(common.saved, 'ok');
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setSavingMeta(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeletingBusy(true);
    try {
      const res = await deleteAsset(deleting.id);
      if (res.ok) {
        setItems((prev) => prev.filter((a) => a.id !== deleting.id));
        setDeleting(null);
        notify(t.deleted, 'ok');
      } else if (res.error === 'in-use') {
        setDeleting(null);
        notify(fmt(t.inUseError, { courses: (res.courses ?? []).join(', ') }), 'error');
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setDeletingBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDropActive(true);
        }}
        onDragLeave={() => setDropActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDropActive(false);
          if (e.dataTransfer.files?.length) void uploadFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-line-strong bg-card px-6 py-7 text-center transition hover:border-ink ${
          dropActive ? 'ring-2 ring-sky' : ''
        }`}
      >
        <Upload className="size-7 text-sun-strong" aria-hidden />
        <span className="mt-2 font-display font-bold">{t.dropTitle}</span>
        <span className="mt-1 text-xs text-muted">{t.dropHint}</span>
        {uploadProgress ? (
          <span className="mt-2 rounded-full bg-sky-soft px-3 py-1 text-xs font-semibold text-sky-strong">
            {fmt(t.uploadingProgress, uploadProgress)}
          </span>
        ) : null}
        <input
          type="file"
          multiple
          accept="image/*,application/pdf,.json,.lottie,.riv,video/*"
          className="sr-only"
          onChange={(e) => {
            if (e.target.files?.length) void uploadFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </label>

      <div className="card flex flex-wrap items-center gap-2.5 p-3">
        <div className="relative min-w-52 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              void reload(kind, e.target.value);
            }}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="input !py-1.5 !pl-9 text-sm"
          />
        </div>
        <select
          value={kind}
          onChange={(e) => {
            const next = e.target.value as KindFilter;
            setKind(next);
            void reload(next, q);
          }}
          className="input !w-auto !py-1.5 text-sm"
        >
          <option value="ALL">{common.all}</option>
          <option value="IMAGE">IMAGE</option>
          <option value="PDF">PDF</option>
          <option value="VIDEO">VIDEO</option>
          <option value="LOTTIE">LOTTIE</option>
          <option value="RIVE">RIVE</option>
        </select>
      </div>

      {!items.length ? (
        <EmptyState title={t.empty} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <article key={item.id} className="card flex flex-col overflow-hidden">
              <div className="grid aspect-video w-full place-items-center overflow-hidden bg-paper">
                {item.kind === 'IMAGE' ? (
                  <img
                    src={item.url}
                    alt={item.alt ?? item.title ?? ''}
                    className="size-full object-cover"
                    loading="lazy"
                  />
                ) : item.kind === 'PDF' ? (
                  <FileText className="size-10 text-sun-strong" aria-hidden />
                ) : item.kind === 'VIDEO' ? (
                  <Film className="size-10 text-sky-strong" aria-hidden />
                ) : (
                  <Sparkles className="size-10 text-sprout-strong" aria-hidden />
                )}
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <p className="truncate font-semibold text-sm">
                  {item.title || item.alt || item.id}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {item.kind} · {formatBytes(item.size)} ·{' '}
                  {new Date(item.createdAt).toLocaleDateString(locale)}
                </p>
                {item.alt ? (
                  <p className="mt-1 line-clamp-2 text-xs text-ink-soft">{item.alt}</p>
                ) : null}
                <div className="mt-auto flex items-center gap-1 pt-3">
                  <button
                    type="button"
                    onClick={() => void copyDirective(item)}
                    className="btn btn-ghost flex-1 !px-2.5 !py-1.5 text-xs"
                  >
                    <Copy className="size-3.5" aria-hidden /> {t.copyDirective}
                  </button>
                  <button
                    type="button"
                    aria-label={common.edit}
                    onClick={() => {
                      setEditing(item);
                      setEditTitle(item.title ?? '');
                      setEditAlt(item.alt ?? '');
                    }}
                    className="grid size-8 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink"
                  >
                    <Pencil className="size-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label={common.delete}
                    onClick={() => setDeleting(item)}
                    className="grid size-8 place-items-center rounded-lg text-danger hover:bg-danger-soft"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {cursor ? (
        <div className="flex justify-center">
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadMore()}
            className="btn btn-ghost"
          >
            {t.loadMore}
          </button>
        </div>
      ) : null}

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={t.editTitle}
        closeLabel={common.close}
      >
        <form onSubmit={(e) => void handleSaveMeta(e)} className="space-y-4">
          <Field label={t.fieldTitle}>
            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="input"
            />
          </Field>
          <Field label={t.fieldAlt}>
            <textarea
              rows={2}
              value={editAlt}
              onChange={(e) => setEditAlt(e.target.value)}
              className="input"
            />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
              {common.cancel}
            </button>
            <button type="submit" disabled={savingMeta} className="btn btn-primary">
              {savingMeta ? common.saving : t.saveMeta}
            </button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title={t.deleteTitle}
        description={t.deleteDesc}
        confirmLabel={common.delete}
        cancelLabel={common.cancel}
        closeLabel={common.close}
        busy={deletingBusy}
      />
    </div>
  );
}
