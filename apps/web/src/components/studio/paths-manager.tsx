'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { LOCALES, type Locale } from '@one/core';
import { deletePath, deleteSpecialization, saveSequence } from '@/app/actions/studio';
import { fmt, type Messages } from '@/i18n';
import { usePagination } from '@/lib/use-pagination';
import { ConfirmDialog } from './dialog';
import { Pagination } from './pagination';
import { SequenceBuilder, type SequenceOption } from './sequence-builder';
import { useToast } from './toast';
import { Field, Panel } from './ui';

export interface SequenceRecord {
  id: string;
  key: string;
  order: number;
  title: string;
  items: string[];
  certificatesCount: number;
  translations: Record<
    Locale,
    {
      title: string;
      slug: string;
      summary: string;
      outcomes: string;
      seoTitle: string;
      seoDescription: string;
    }
  >;
}

interface Props {
  baseHref: string;
  paths: SequenceRecord[];
  specializations: SequenceRecord[];
  courseOptions: SequenceOption[];
  pathOptions: SequenceOption[];
  editingParam?: string;
  labels: Messages['studio']['paths'];
  common: Messages['studio']['common'];
  paginationLabels: Messages['studio']['pagination'];
}

/** Rutas o especializaciones visibles por página en cada sección. */
const SEQUENCE_PAGE_SIZE = 6;

/** Lista paginada de rutas o especializaciones; cada elemento abre su edición con un clic. */
function SequenceList({
  records,
  activeId,
  hrefFor,
  describe,
  paginationLabels,
}: {
  records: SequenceRecord[];
  activeId?: string;
  hrefFor: (record: SequenceRecord) => string;
  describe: (record: SequenceRecord) => string;
  paginationLabels: Messages['studio']['pagination'];
}) {
  // Si se abre la pantalla editando un elemento (?edit=…), la lista arranca en su página.
  const activeIndex = records.findIndex((record) => record.id === activeId);
  const { info, pageItems, setPage } = usePagination(records, {
    initialPageSize: SEQUENCE_PAGE_SIZE,
    initialPage: activeIndex > 0 ? Math.floor(activeIndex / SEQUENCE_PAGE_SIZE) + 1 : 1,
  });

  return (
    <div className="mb-5 space-y-3">
      <ul className="space-y-2 text-sm">
        {pageItems.map((record) => {
          const active = record.id === activeId;
          return (
            <li key={record.id}>
              <Link
                href={hrefFor(record)}
                aria-current={active ? 'true' : undefined}
                className={`block rounded-xl border p-3 transition ${
                  active ? 'border-ink bg-paper' : 'border-line hover:border-ink'
                }`}
              >
                <p className="font-semibold">{record.title}</p>
                <p className="mt-0.5 font-mono text-xs text-muted">{describe(record)}</p>
              </Link>
            </li>
          );
        })}
      </ul>
      {info.totalPages > 1 ? (
        <Pagination info={info} labels={paginationLabels} onPageChange={setPage} />
      ) : null}
    </div>
  );
}

function SequenceEditorForm({
  kind,
  editing,
  baseHref,
  options,
  labels: t,
  common,
  onRequestDelete,
}: {
  kind: 'path' | 'specialization';
  editing: SequenceRecord | null;
  baseHref: string;
  options: SequenceOption[];
  labels: Messages['studio']['paths'];
  common: Messages['studio']['common'];
  onRequestDelete: (record: SequenceRecord) => void;
}) {
  const { notify } = useToast();
  const [state, formAction, pending] = useActionState<
    { ok: boolean; error?: string; seq: number },
    FormData
  >(
    async (_prev, formData) => {
      const res = await saveSequence(kind, formData);
      return { ok: res.ok, error: res.ok ? undefined : res.error, seq: Date.now() };
    },
    { ok: false, error: undefined, seq: 0 },
  );

  useEffect(() => {
    if (!state.seq) return;
    if (state.ok) notify(common.saved, 'ok');
    else notify(state.error ?? common.error, 'error');
  }, [state, notify, common.saved, common.error]);

  return (
    <form
      key={editing?.id ?? `new-${kind}`}
      action={formAction}
      className="space-y-3 border-t border-line pt-4"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold">
          {editing ? fmt(t.editing, { key: editing.key }) : kind === 'path' ? t.newPath : t.newSpec}
        </p>
        {editing ? (
          <div className="flex items-center gap-1.5">
            <Link href={baseHref} className="btn btn-ghost !px-2.5 !py-1 text-xs">
              <Plus className="size-3.5" aria-hidden /> {kind === 'path' ? t.newPath : t.newSpec}
            </Link>
            <button
              type="button"
              onClick={() => onRequestDelete(editing)}
              aria-label={common.delete}
              className="grid size-7 place-items-center rounded-lg text-danger hover:bg-danger-soft"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t.key} hint={editing ? undefined : t.keyHint} className="sm:col-span-2">
          <input
            name="key"
            defaultValue={editing?.key ?? ''}
            readOnly={Boolean(editing)}
            className={`input font-mono text-sm ${editing ? 'bg-paper text-muted' : ''}`}
          />
        </Field>
        <Field label={t.order}>
          <input
            name="order"
            type="number"
            min={0}
            defaultValue={editing?.order ?? 0}
            className="input"
          />
        </Field>
      </div>

      {LOCALES.map((l) => {
        const tr = editing?.translations[l];
        return (
          <fieldset key={l} className="space-y-2 rounded-xl border border-line p-3">
            <legend className="px-1 text-xs font-bold uppercase">{l}</legend>
            <input
              name={`title.${l}`}
              defaultValue={tr?.title ?? ''}
              className="input"
              placeholder={t.titlePlaceholder}
              required={l === 'es'}
            />
            <input
              name={`slug.${l}`}
              defaultValue={tr?.slug ?? ''}
              className="input font-mono text-sm"
              placeholder={t.slugPlaceholder}
            />
            <textarea
              name={`summary.${l}`}
              defaultValue={tr?.summary ?? ''}
              className="input"
              rows={2}
              placeholder={t.summaryPlaceholder}
            />
            {kind === 'specialization' ? (
              <textarea
                name={`outcomes.${l}`}
                defaultValue={tr?.outcomes ?? ''}
                className="input"
                rows={2}
                placeholder={t.outcomesPlaceholder}
              />
            ) : null}
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                name={`seoTitle.${l}`}
                defaultValue={tr?.seoTitle ?? ''}
                className="input text-sm"
                placeholder={t.seoTitlePlaceholder}
              />
              <input
                name={`seoDescription.${l}`}
                defaultValue={tr?.seoDescription ?? ''}
                className="input text-sm"
                placeholder={t.seoDescriptionPlaceholder}
              />
            </div>
          </fieldset>
        );
      })}

      <div>
        <span className="text-sm font-semibold">{kind === 'path' ? t.courses : t.paths}</span>
        <span className="ml-2 text-xs text-muted">{t.itemsHint}</span>
        <div className="mt-1.5">
          <SequenceBuilder initialKeys={editing?.items ?? []} options={options} labels={t} />
        </div>
      </div>

      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        <Save className="size-4" aria-hidden /> {pending ? common.saving : t.save}
      </button>
    </form>
  );
}

/** Gestor visual de rutas y especializaciones con edición en un clic, selector ordenado y borrado seguro. */
export function PathsManager({
  baseHref,
  paths,
  specializations,
  courseOptions,
  pathOptions,
  editingParam,
  labels: t,
  common,
  paginationLabels,
}: Props) {
  const router = useRouter();
  const { notify } = useToast();
  const [deleting, setDeleting] = useState<{
    kind: 'path' | 'specialization';
    record: SequenceRecord;
  } | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const editingPath = editingParam?.startsWith('path:')
    ? (paths.find((p) => p.id === editingParam.slice(5)) ?? null)
    : null;
  const editingSpec = editingParam?.startsWith('spec:')
    ? (specializations.find((s) => s.id === editingParam.slice(5)) ?? null)
    : null;

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const res =
        deleting.kind === 'path'
          ? await deletePath(deleting.record.id)
          : await deleteSpecialization(deleting.record.id);
      if (res.ok) {
        setDeleting(null);
        notify(t.deleted, 'ok');
        router.push(baseHref);
        router.refresh();
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Panel collapsible id="paths-list" title={`${t.paths} (${paths.length})`}>
        <SequenceList
          records={paths}
          activeId={editingPath?.id}
          hrefFor={(p) => `${baseHref}?edit=path:${p.id}`}
          describe={(p) =>
            `${p.key}: ${p.items.map((k, i) => `${fmt(t.day, { n: i + 1 })} ${k}`).join(' → ')}`
          }
          paginationLabels={paginationLabels}
        />
        <SequenceEditorForm
          kind="path"
          editing={editingPath}
          baseHref={baseHref}
          options={courseOptions}
          labels={t}
          common={common}
          onRequestDelete={(record) => setDeleting({ kind: 'path', record })}
        />
      </Panel>

      <Panel
        collapsible
        id="specializations-list"
        title={`${t.specializations} (${specializations.length})`}
      >
        <SequenceList
          records={specializations}
          activeId={editingSpec?.id}
          hrefFor={(s) => `${baseHref}?edit=spec:${s.id}`}
          describe={(s) => `${s.key}: ${s.items.join(' → ')}`}
          paginationLabels={paginationLabels}
        />
        <SequenceEditorForm
          kind="specialization"
          editing={editingSpec}
          baseHref={baseHref}
          options={pathOptions}
          labels={t}
          common={common}
          onRequestDelete={(record) => setDeleting({ kind: 'specialization', record })}
        />
      </Panel>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title={deleting ? fmt(t.deleteTitle, { title: deleting.record.title }) : ''}
        description={
          deleting
            ? fmt(deleting.kind === 'path' ? t.deletePathDesc : t.deleteSpecDesc, {
                certs: deleting.record.certificatesCount,
              })
            : ''
        }
        confirmLabel={common.delete}
        cancelLabel={common.cancel}
        closeLabel={common.close}
        busy={deleteBusy}
      />
    </div>
  );
}
