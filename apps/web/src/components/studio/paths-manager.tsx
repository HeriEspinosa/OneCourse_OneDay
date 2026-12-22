'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActionState, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { LOCALES, type Locale } from '@one/core';
import { deletePath, deleteSpecialization, saveSequence } from '@/app/actions/studio';
import { fmt, type Messages } from '@/i18n';
import { usePagination } from '@/lib/use-pagination';
import { ConfirmDialog, Dialog } from './dialog';
import { Pagination } from '@/components/shared/pagination';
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
  paginationLabels: Messages['common']['pagination'];
}

/** Rutas o especializaciones visibles por página en cada sección. */
const SEQUENCE_PAGE_SIZE = 6;

type SequenceKind = 'path' | 'specialization';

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
  paginationLabels: Messages['common']['pagination'];
}) {
  // Si se abre la pantalla editando un elemento (?edit=…), la lista arranca en su página.
  const activeIndex = records.findIndex((record) => record.id === activeId);
  const { info, pageItems, setPage } = usePagination(records, {
    initialPageSize: SEQUENCE_PAGE_SIZE,
    initialPage: activeIndex > 0 ? Math.floor(activeIndex / SEQUENCE_PAGE_SIZE) + 1 : 1,
  });

  return (
    <div className="space-y-3">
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

/**
 * Formulario de alta/edición de una ruta o especialización. Vive dentro de un diálogo:
 * al guardar con éxito notifica y llama a `onSaved` para que el diálogo se cierre.
 * El aviso se lanza desde la propia acción (no desde un efecto) porque el formulario
 * se desmonta en el mismo commit en que se cierra el diálogo.
 */
function SequenceEditorForm({
  kind,
  editing,
  options,
  labels: t,
  common,
  onRequestDelete,
  onSaved,
}: {
  kind: SequenceKind;
  editing: SequenceRecord | null;
  options: SequenceOption[];
  labels: Messages['studio']['paths'];
  common: Messages['studio']['common'];
  onRequestDelete: (record: SequenceRecord) => void;
  onSaved: () => void;
}) {
  const { notify } = useToast();
  const [, formAction, pending] = useActionState<null, FormData>(async (_prev, formData) => {
    const res = await saveSequence(kind, formData);
    if (res.ok) {
      notify(common.saved, 'ok');
      onSaved();
    } else {
      notify(res.error ?? common.error, 'error');
    }
    return null;
  }, null);

  return (
    <form key={editing?.id ?? `new-${kind}`} action={formAction} className="space-y-3">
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

      <div className="flex items-center gap-2 pt-1">
        {editing ? (
          <button
            type="button"
            onClick={() => onRequestDelete(editing)}
            aria-label={common.delete}
            title={common.delete}
            className="grid size-10 shrink-0 place-items-center rounded-lg text-danger hover:bg-danger-soft"
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        ) : null}
        <button type="submit" disabled={pending} className="btn btn-primary flex-1">
          <Save className="size-4" aria-hidden /> {pending ? common.saving : t.save}
        </button>
      </div>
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
    kind: SequenceKind;
    record: SequenceRecord;
  } | null>(null);
  // Alta nueva abierta desde el botón de cada panel; la edición la gobierna la URL (?edit=…).
  const [creating, setCreating] = useState<SequenceKind | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const editingPath = editingParam?.startsWith('path:')
    ? (paths.find((p) => p.id === editingParam.slice(5)) ?? null)
    : null;
  const editingSpec = editingParam?.startsWith('spec:')
    ? (specializations.find((s) => s.id === editingParam.slice(5)) ?? null)
    : null;
  const editingRecord = editingPath ?? editingSpec;
  const editorKind: SequenceKind | null = editingPath
    ? 'path'
    : editingSpec
      ? 'specialization'
      : creating;

  /** Cierra el diálogo; si se estaba editando, limpia `?edit=` de la URL sin desplazar la página. */
  const closeEditor = () => {
    setCreating(null);
    if (editingRecord) router.replace(baseHref, { scroll: false });
  };

  const newButton = (kind: SequenceKind) => (
    <button
      type="button"
      onClick={() => setCreating(kind)}
      className="btn btn-primary !px-3 !py-1.5 text-xs"
    >
      <Plus className="size-3.5" aria-hidden /> {kind === 'path' ? t.newPath : t.newSpec}
    </button>
  );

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
      <Panel
        collapsible
        id="paths-list"
        title={`${t.paths} (${paths.length})`}
        actions={newButton('path')}
      >
        <SequenceList
          records={paths}
          activeId={editingPath?.id}
          hrefFor={(p) => `${baseHref}?edit=path:${p.id}`}
          describe={(p) =>
            `${p.key}: ${p.items.map((k, i) => `${fmt(t.day, { n: i + 1 })} ${k}`).join(' → ')}`
          }
          paginationLabels={paginationLabels}
        />
      </Panel>

      <Panel
        collapsible
        id="specializations-list"
        title={`${t.specializations} (${specializations.length})`}
        actions={newButton('specialization')}
      >
        <SequenceList
          records={specializations}
          activeId={editingSpec?.id}
          hrefFor={(s) => `${baseHref}?edit=spec:${s.id}`}
          describe={(s) => `${s.key}: ${s.items.join(' → ')}`}
          paginationLabels={paginationLabels}
        />
      </Panel>

      <Dialog
        open={editorKind !== null}
        onClose={closeEditor}
        title={
          editingRecord
            ? fmt(t.editing, { key: editingRecord.key })
            : editorKind === 'specialization'
              ? t.newSpec
              : t.newPath
        }
        closeLabel={common.close}
        size="lg"
      >
        {editorKind ? (
          <SequenceEditorForm
            kind={editorKind}
            editing={editingRecord}
            options={editorKind === 'path' ? courseOptions : pathOptions}
            labels={t}
            common={common}
            onRequestDelete={(record) => setDeleting({ kind: editorKind, record })}
            onSaved={closeEditor}
          />
        ) : null}
      </Dialog>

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
