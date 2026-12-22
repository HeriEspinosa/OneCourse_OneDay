'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Layers,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { ONE_LAWS } from '@one/core';
import { deleteCourseAction, duplicateCourseAction } from '@/app/actions/studio-courses';
import { fmt, type Messages } from '@/i18n';
import { usePagination } from '@/lib/use-pagination';
import { ConfirmDialog } from './dialog';
import { Pagination } from '@/components/shared/pagination';
import { useToast } from './toast';
import { EmptyState, StatusBadge } from './ui';

export interface CourseDirectoryRow {
  id: string;
  key: string;
  title: string;
  href: string;
  publicUrl?: string;
  status: 'DRAFT' | 'REVIEW' | 'PUBLISHED' | 'ARCHIVED';
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  version: number;
  updatedAt: string;
  updatedLabel: string;
  conceptCount: number;
  totalMinutes: number;
  enrollments: number;
  locales: string[];
}

interface Props {
  rows: CourseDirectoryRow[];
  editedLabel: string;
  emptyLabel: string;
  statusLabels: Messages['studio']['status'];
  levelLabels: Messages['course']['level'];
  labels: Messages['studio']['home']['directory'];
  common: Messages['studio']['common'];
  paginationLabels: Messages['common']['pagination'];
}

type SortKey = 'updated' | 'title' | 'concepts' | 'minutes';

/**
 * Directorio profesional de cursos con búsqueda, filtros combinados, acciones rápidas y paginación.
 * Al cambiar cualquier filtro u orden se vuelve a la página 1.
 */
export function CourseDirectory({
  rows,
  editedLabel,
  emptyLabel,
  statusLabels,
  levelLabels,
  labels: t,
  common,
  paginationLabels,
}: Props) {
  const router = useRouter();
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [langFilter, setLangFilter] = useState<'ALL' | 'COMPLETE' | 'INCOMPLETE'>('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('updated');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<CourseDirectoryRow | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter((row) => {
      if (q && !row.title.toLowerCase().includes(q) && !row.key.toLowerCase().includes(q))
        return false;
      if (statusFilter !== 'ALL' && row.status !== statusFilter) return false;
      if (levelFilter !== 'ALL' && row.level !== levelFilter) return false;
      const bilingual = row.locales.includes('es') && row.locales.includes('en');
      if (langFilter === 'COMPLETE' && !bilingual) return false;
      if (langFilter === 'INCOMPLETE' && bilingual) return false;
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'concepts') return b.conceptCount - a.conceptCount;
      if (sortBy === 'minutes') return b.totalMinutes - a.totalMinutes;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
    return list;
  }, [rows, query, statusFilter, levelFilter, langFilter, sortBy]);

  const { info, pageItems, setPage, setPageSize, anchorRef } = usePagination(filtered, {
    resetKey: [query.trim(), statusFilter, levelFilter, langFilter, sortBy].join('|'),
  });

  const handleDuplicate = async (row: CourseDirectoryRow) => {
    setBusyId(row.id);
    try {
      const res = await duplicateCourseAction(row.id);
      if (res.ok) {
        notify(t.duplicated, 'ok');
        router.refresh();
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      const res = await deleteCourseAction(deleting.id, deleting.key);
      if (res.ok) {
        setDeleting(null);
        notify(t.deleted, 'ok');
        router.refresh();
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setBusyId(null);
    }
  };

  if (!rows.length) {
    return (
      <div className="card p-6 text-center text-muted">
        {emptyLabel} <code>pnpm content:import</code>.
      </div>
    );
  }

  return (
    <div ref={anchorRef} className="scroll-mt-20 space-y-4">
      <div className="card flex flex-wrap items-center gap-2.5 p-3">
        <div className="relative min-w-56 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="input !py-1.5 !pl-9 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label={t.statusAll}
          className="input !w-auto !py-1.5 text-sm"
        >
          <option value="ALL">{t.statusAll}</option>
          <option value="PUBLISHED">{statusLabels.PUBLISHED}</option>
          <option value="DRAFT">{statusLabels.DRAFT}</option>
          <option value="REVIEW">{statusLabels.REVIEW}</option>
          <option value="ARCHIVED">{statusLabels.ARCHIVED}</option>
        </select>
        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          aria-label={t.levelAll}
          className="input !w-auto !py-1.5 text-sm"
        >
          <option value="ALL">{t.levelAll}</option>
          <option value="BEGINNER">{levelLabels.BEGINNER}</option>
          <option value="INTERMEDIATE">{levelLabels.INTERMEDIATE}</option>
          <option value="ADVANCED">{levelLabels.ADVANCED}</option>
        </select>
        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value as 'ALL' | 'COMPLETE' | 'INCOMPLETE')}
          aria-label={t.langAll}
          className="input !w-auto !py-1.5 text-sm"
        >
          <option value="ALL">{t.langAll}</option>
          <option value="COMPLETE">{t.langComplete}</option>
          <option value="INCOMPLETE">{t.langIncomplete}</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortKey)}
          aria-label={t.sortUpdated}
          className="input !w-auto !py-1.5 text-sm"
        >
          <option value="updated">{t.sortUpdated}</option>
          <option value="title">{t.sortTitle}</option>
          <option value="concepts">{t.sortConcepts}</option>
          <option value="minutes">{t.sortMinutes}</option>
        </select>
        <span className="ml-auto text-xs font-medium text-muted" aria-live="polite">
          {fmt(t.showing, { shown: filtered.length, total: rows.length })}
        </span>
      </div>

      {!filtered.length ? (
        <EmptyState title={t.noMatches} />
      ) : (
        <div className="card divide-y divide-line">
          {pageItems.map((row) => {
            const oneOk =
              row.conceptCount >= ONE_LAWS.minConcepts &&
              row.conceptCount <= ONE_LAWS.maxConcepts &&
              row.totalMinutes > 0 &&
              row.totalMinutes <= ONE_LAWS.maxCourseMinutes;
            return (
              <div key={row.id} className="flex flex-wrap items-center gap-3 p-4 hover:bg-paper/60">
                {/* Ancho mínimo de 16rem: en móvil la fila baja a otra línea en vez de cortar el título. */}
                <Link href={row.href} className="group min-w-[min(100%,16rem)] flex-1">
                  <p className="truncate font-semibold group-hover:underline">{row.title}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
                    <span className="font-mono">{row.key}</span>
                    <span>· v{row.version}</span>
                    <span>· {levelLabels[row.level]}</span>
                    <span>
                      · {editedLabel} {row.updatedLabel}
                    </span>
                  </p>
                </Link>

                <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                      oneOk ? 'bg-sprout-soft text-sprout-strong' : 'bg-paper text-muted'
                    }`}
                    title={fmt(t.oneDraft, {
                      concepts: row.conceptCount,
                      minutes: row.totalMinutes,
                    })}
                  >
                    {oneOk ? (
                      <CheckCircle2 className="size-3.5" aria-hidden />
                    ) : (
                      <Layers className="size-3.5" aria-hidden />
                    )}
                    {row.conceptCount}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" aria-hidden /> {row.totalMinutes} min
                  </span>
                  <span
                    className="inline-flex items-center gap-1"
                    title={fmt(t.enrolled, { n: row.enrollments })}
                  >
                    <Users className="size-3.5" aria-hidden /> {row.enrollments}
                  </span>
                  <span className="font-semibold uppercase">{row.locales.join(' · ') || '—'}</span>
                  <StatusBadge status={row.status} labels={statusLabels} />
                </div>

                <div className="flex items-center gap-1">
                  {row.publicUrl ? (
                    <a
                      href={row.publicUrl}
                      target="_blank"
                      rel="noreferrer"
                      title={`${t.viewLive} (${row.key})`}
                      aria-label={`${t.viewLive} (${row.key})`}
                      className="grid size-8 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink"
                    >
                      <ExternalLink className="size-4" aria-hidden />
                    </a>
                  ) : null}
                  <a
                    href={`/api/studio/courses/${row.id}/export?format=yaml`}
                    download
                    title={`${common.exportYaml} (${row.key})`}
                    aria-label={`${common.exportYaml} (${row.key})`}
                    className="grid size-8 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink"
                  >
                    <Download className="size-4" aria-hidden />
                  </a>
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    onClick={() => void handleDuplicate(row)}
                    title={common.duplicate}
                    aria-label={`${common.duplicate}: ${row.title}`}
                    className="grid size-8 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink disabled:opacity-40"
                  >
                    <Copy className="size-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    onClick={() => setDeleting(row)}
                    title={common.delete}
                    aria-label={`${common.delete}: ${row.title}`}
                    className="grid size-8 place-items-center rounded-lg text-danger hover:bg-danger-soft disabled:opacity-40"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Pagination
        info={info}
        labels={paginationLabels}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title={deleting ? fmt(t.deleteTitle, { title: deleting.title }) : ''}
        description={t.deleteDesc}
        requireText={deleting?.key}
        requireTextLabel={deleting ? fmt(t.deleteConfirmLabel, { key: deleting.key }) : ''}
        confirmLabel={t.deleteConfirmButton}
        cancelLabel={common.cancel}
        closeLabel={common.close}
        busy={Boolean(deleting && busyId === deleting.id)}
      />
    </div>
  );
}
