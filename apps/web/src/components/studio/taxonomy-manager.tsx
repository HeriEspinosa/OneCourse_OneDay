'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActionState, useMemo, useState } from 'react';
import { Plus, Save, Search, Trash2 } from 'lucide-react';
import { LOCALES, TAXONOMY_KINDS, type Locale, type TaxonomyKind } from '@one/core';
import { deleteTerm, saveTerm } from '@/app/actions/studio';
import { fmt, type Messages } from '@/i18n';
import { usePagination } from '@/lib/use-pagination';
import { ConfirmDialog, Dialog } from './dialog';
import { Pagination } from '@/components/shared/pagination';
import { useToast } from './toast';
import { Field, Panel } from './ui';

export interface TermManagerItem {
  id: string;
  key: string;
  kind: TaxonomyKind;
  parentId: string | null;
  parentKey: string | null;
  parentName: string | null;
  order: number;
  icon: string | null;
  courseCount: number;
  displayName: string;
  translations: Record<
    Locale,
    { name: string; slug: string; description: string; seoTitle: string; seoDescription: string }
  >;
}

interface Props {
  baseHref: string;
  terms: TermManagerItem[];
  editingId?: string;
  labels: Messages['studio']['taxonomy'];
  termLabels: Messages['terms'];
  common: Messages['studio']['common'];
  paginationLabels: Messages['common']['pagination'];
}

/** Términos visibles por página dentro de cada tipo. */
const TERMS_PAGE_SIZE = 30;

/**
 * Sección plegable de un tipo de término (ramas, tecnologías…) con sus etiquetas paginadas.
 * Una búsqueda nueva vuelve a la página 1.
 */
function TermKindPanel({
  kind,
  title,
  list,
  editingId,
  baseHref,
  resetKey,
  paginationLabels,
}: {
  kind: TaxonomyKind;
  title: string;
  list: TermManagerItem[];
  editingId?: string;
  baseHref: string;
  resetKey: string;
  paginationLabels: Messages['common']['pagination'];
}) {
  const { info, pageItems, setPage } = usePagination(list, {
    initialPageSize: TERMS_PAGE_SIZE,
    resetKey,
  });

  return (
    <Panel collapsible id={`taxonomy-${kind.toLowerCase()}`} title={`${title} (${list.length})`}>
      <ul className="flex flex-wrap gap-2">
        {pageItems.map((term) => {
          const selected = editingId === term.id;
          return (
            <li key={term.id}>
              <Link
                href={`${baseHref}?edit=${term.id}`}
                title={term.key}
                aria-current={selected ? 'true' : undefined}
                className={`chip ${
                  selected ? 'border-ink bg-ink text-paper' : 'hover:border-ink hover:text-ink'
                }`}
              >
                <span>{term.displayName}</span>
                <span className={selected ? 'text-paper/70' : 'text-muted'}>
                  · {term.courseCount}
                </span>
                {term.parentName ? (
                  <span className={selected ? 'text-paper/70' : 'text-muted'}>
                    ↳ {term.parentName}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
      {info.totalPages > 1 ? (
        <Pagination
          info={info}
          labels={paginationLabels}
          onPageChange={setPage}
          className="mt-4 border-t border-line pt-4"
        />
      ) : null}
    </Panel>
  );
}

/**
 * Gestor completo del grafo de aprendizaje: búsqueda, edición en un clic y eliminación segura.
 * Los tipos de nodo se muestran en dos columnas en pantallas grandes y el formulario de
 * alta/edición se abre en un diálogo (botón «Nuevo nodo» o clic sobre un nodo, vía `?edit=`).
 */
export function TaxonomyManager({
  baseHref,
  terms,
  editingId,
  labels: st,
  termLabels,
  common,
  paginationLabels,
}: Props) {
  const router = useRouter();
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'ALL' | TaxonomyKind>('ALL');
  const [deleting, setDeleting] = useState<TermManagerItem | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  // Alta nueva abierta desde el botón; la edición la gobierna la URL (?edit=…).
  const [creating, setCreating] = useState(false);

  const editing = useMemo(() => terms.find((t) => t.id === editingId) ?? null, [terms, editingId]);
  const branches = useMemo(() => terms.filter((t) => t.kind === 'BRANCH'), [terms]);

  /** Cierra el diálogo; si se estaba editando, limpia `?edit=` de la URL sin desplazar la página. */
  const closeEditor = () => {
    setCreating(false);
    if (editing) router.replace(baseHref, { scroll: false });
  };

  // El aviso y el cierre se hacen en la propia acción: el formulario se desmonta al cerrar el diálogo.
  const [, formAction, pending] = useActionState<null, FormData>(async (_prev, formData) => {
    const res = await saveTerm(formData);
    if (res.ok) {
      notify(common.saved, 'ok');
      closeEditor();
    } else {
      notify(res.error ?? common.error, 'error');
    }
    return null;
  }, null);

  const normQ = query.trim().toLowerCase();
  const filteredTerms = useMemo(
    () =>
      terms.filter((term) => {
        if (kindFilter !== 'ALL' && term.kind !== kindFilter) return false;
        if (!normQ) return true;
        return (
          term.displayName.toLowerCase().includes(normQ) ||
          term.key.toLowerCase().includes(normQ) ||
          term.translations.es.name.toLowerCase().includes(normQ) ||
          term.translations.en.name.toLowerCase().includes(normQ)
        );
      }),
    [terms, kindFilter, normQ],
  );

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const res = await deleteTerm(deleting.id);
      if (res.ok) {
        setDeleting(null);
        notify(st.deleted, 'ok');
        if (editing?.id === deleting.id) router.push(baseHref);
        else router.refresh();
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-2.5 p-3">
        <div className="relative min-w-48 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={st.searchPlaceholder}
            aria-label={st.searchPlaceholder}
            className="input !py-1.5 !pl-9 text-sm"
          />
        </div>
        <select
          value={kindFilter}
          onChange={(e) => setKindFilter(e.target.value as 'ALL' | TaxonomyKind)}
          aria-label={st.kind}
          className="input !w-auto !py-1.5 text-sm"
        >
          <option value="ALL">{common.all}</option>
          {TAXONOMY_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {termLabels.plural[kind]}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="btn btn-primary !px-3 !py-1.5 text-sm"
        >
          <Plus className="size-4" aria-hidden /> {st.newNode}
        </button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        {TAXONOMY_KINDS.filter((k) => kindFilter === 'ALL' || kindFilter === k).map((kind) => {
          const list = filteredTerms.filter((term) => term.kind === kind);
          if (!list.length && normQ) return null;
          return (
            <TermKindPanel
              key={kind}
              kind={kind}
              title={termLabels.plural[kind]}
              list={list}
              editingId={editing?.id}
              baseHref={baseHref}
              resetKey={normQ}
              paginationLabels={paginationLabels}
            />
          );
        })}
      </div>

      <Dialog
        open={creating || Boolean(editing)}
        onClose={closeEditor}
        title={editing ? fmt(st.editing, { key: editing.key }) : st.form}
        closeLabel={common.close}
        size="lg"
      >
        <form key={editing?.id ?? 'new'} action={formAction} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={st.kind}>
              <select
                name="kind"
                defaultValue={editing?.kind ?? 'TECHNOLOGY'}
                className="input"
                required
              >
                {TAXONOMY_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {termLabels[kind]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={st.key} hint={editing ? undefined : st.keyHint}>
              <input
                name="key"
                defaultValue={editing?.key ?? ''}
                readOnly={Boolean(editing)}
                className={`input font-mono text-sm ${editing ? 'bg-paper text-muted' : ''}`}
                placeholder="tec/python"
              />
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={st.parent} hint={st.parentHint} className="sm:col-span-2">
              <select name="parent" defaultValue={editing?.parentKey ?? ''} className="input">
                <option value="">—</option>
                {branches
                  .filter((b) => b.id !== editing?.id)
                  .map((term) => (
                    <option key={term.id} value={term.key}>
                      {term.displayName}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label={st.order}>
              <input
                name="order"
                type="number"
                min={0}
                defaultValue={editing?.order ?? 0}
                className="input"
              />
            </Field>
          </div>

          <Field label={st.icon} hint={st.iconHint}>
            <input
              name="icon"
              defaultValue={editing?.icon ?? ''}
              className="input font-mono text-sm"
              placeholder="code-2"
            />
          </Field>

          {LOCALES.map((l) => {
            const tr = editing?.translations[l];
            return (
              <fieldset key={l} className="space-y-2 rounded-xl border border-line p-3">
                <legend className="px-1 text-xs font-bold uppercase">{l}</legend>
                <input
                  name={`name.${l}`}
                  defaultValue={tr?.name ?? ''}
                  className="input"
                  placeholder={st.namePlaceholder}
                  required={l === 'es'}
                />
                <input
                  name={`slug.${l}`}
                  defaultValue={tr?.slug ?? ''}
                  className="input font-mono text-sm"
                  placeholder={st.slugPlaceholder}
                />
                <textarea
                  name={`description.${l}`}
                  defaultValue={tr?.description ?? ''}
                  className="input"
                  rows={2}
                  placeholder={st.descriptionPlaceholder}
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    name={`seoTitle.${l}`}
                    defaultValue={tr?.seoTitle ?? ''}
                    className="input text-sm"
                    placeholder={st.seoTitlePlaceholder}
                  />
                  <input
                    name={`seoDescription.${l}`}
                    defaultValue={tr?.seoDescription ?? ''}
                    className="input text-sm"
                    placeholder={st.seoDescriptionPlaceholder}
                  />
                </div>
              </fieldset>
            );
          })}

          <div className="flex items-center gap-2 pt-1">
            {editing ? (
              <button
                type="button"
                onClick={() => setDeleting(editing)}
                aria-label={common.delete}
                title={common.delete}
                className="grid size-10 shrink-0 place-items-center rounded-lg text-danger hover:bg-danger-soft"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            ) : null}
            <button type="submit" disabled={pending} className="btn btn-primary flex-1">
              <Save className="size-4" aria-hidden /> {pending ? common.saving : st.save}
            </button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title={deleting ? fmt(st.deleteTitle, { name: deleting.displayName }) : ''}
        description={deleting ? fmt(st.deleteDesc, { courses: deleting.courseCount }) : ''}
        confirmLabel={common.delete}
        cancelLabel={common.cancel}
        closeLabel={common.close}
        busy={deleteBusy}
      />
    </div>
  );
}
