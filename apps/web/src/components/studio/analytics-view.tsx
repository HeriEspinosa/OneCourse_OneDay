'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { Locale } from '@one/core';
import type { CourseAnalyticsRow, HardConceptRow } from '@one/db';
import type { Messages } from '@/i18n';
import { routes } from '@/lib/routes';
import { usePagination } from '@/lib/use-pagination';
import { Pagination } from '@/components/shared/pagination';
import { EmptyState, Panel, ProgressMeter, StatusBadge } from './ui';

interface Props {
  locale: Locale;
  courses: CourseAnalyticsRow[];
  hardConcepts: HardConceptRow[];
  labels: Messages['studio']['analytics'];
  statusLabels: Messages['studio']['status'];
  paginationLabels: Messages['common']['pagination'];
}

type SortBy = 'enrolled' | 'passRate' | 'attempts';

/**
 * Tabla ordenable y paginada de rendimiento por curso y listado de conceptos con menor tasa de aprobación.
 * Ambas secciones se pueden contraer; cambiar el orden vuelve a la página 1.
 */
export function AnalyticsView({
  locale,
  courses,
  hardConcepts,
  labels: t,
  statusLabels,
  paginationLabels,
}: Props) {
  const [sortBy, setSortBy] = useState<SortBy>('enrolled');

  const sortedCourses = useMemo(() => {
    const list = [...courses];
    list.sort((a, b) => {
      if (sortBy === 'passRate') {
        if (a.attempts === 0 && b.attempts > 0) return 1;
        if (b.attempts === 0 && a.attempts > 0) return -1;
        return a.passRate - b.passRate;
      }
      if (sortBy === 'attempts') return b.attempts - a.attempts;
      return b.enrollments - a.enrollments;
    });
    return list;
  }, [courses, sortBy]);

  const { info, pageItems, setPage, setPageSize, anchorRef } = usePagination(sortedCourses, {
    resetKey: sortBy,
  });

  return (
    <div className="space-y-6">
      <Panel
        collapsible
        id="analytics-courses"
        title={t.courseTableTitle}
        actions={
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            aria-label={t.courseTableTitle}
            className="input !w-auto !py-1.5 text-xs"
          >
            <option value="enrolled">{t.sortEnrolled}</option>
            <option value="attempts">{t.sortAttempts}</option>
            <option value="passRate">{t.sortPassRate}</option>
          </select>
        }
      >
        <div ref={anchorRef} className="scroll-mt-20 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase text-muted">
                <th className="py-2.5 pr-4">{t.colCourse}</th>
                <th className="py-2.5 pr-4">{t.colEnrolled}</th>
                <th className="py-2.5 pr-4">{t.colCompleted}</th>
                <th className="py-2.5 pr-4">{t.colAttempts}</th>
                <th className="py-2.5 pr-4">{t.colPassRate}</th>
                <th className="py-2.5">{t.colAvgScore}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {pageItems.map((c) => {
                const passPct = Math.round(c.passRate * 100);
                const avgPct = Math.round(c.avgScore * 100);
                return (
                  <tr key={c.id} className="hover:bg-paper/40">
                    <td className="py-3 pr-4">
                      <Link
                        href={routes.studio(locale, 'courses', c.id)}
                        className="font-semibold hover:underline"
                      >
                        {c.title}
                      </Link>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="font-mono text-xs text-muted">{c.key}</span>
                        <StatusBadge status={c.status} labels={statusLabels} />
                      </div>
                    </td>
                    <td className="py-3 pr-4 tabular-nums">{c.enrollments}</td>
                    <td className="py-3 pr-4 tabular-nums">{c.completions}</td>
                    <td className="py-3 pr-4 tabular-nums">{c.attempts}</td>
                    <td className="py-3 pr-4">
                      <div className="w-32 space-y-1">
                        <span className="text-xs font-semibold tabular-nums">
                          {c.attempts ? `${passPct} %` : '—'}
                        </span>
                        <ProgressMeter
                          value={c.attempts ? passPct : 0}
                          max={100}
                          low={50}
                          high={80}
                          optimum={90}
                          label={`${c.title}: ${passPct}%`}
                        />
                      </div>
                    </td>
                    <td className="py-3 font-semibold tabular-nums">
                      {c.attempts ? `${avgPct} %` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination
          info={info}
          labels={paginationLabels}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          className="mt-4 border-t border-line pt-4"
        />
      </Panel>

      <Panel collapsible id="analytics-hard" title={t.hardTitle} description={t.hardDesc}>
        {!hardConcepts.length ? (
          <EmptyState title={t.hardEmpty} />
        ) : (
          <ul className="divide-y divide-line text-sm">
            {hardConcepts.map((hc) => {
              const passPct = Math.round(hc.passRate * 100);
              return (
                <li key={hc.conceptId} className="flex flex-wrap items-center gap-4 py-3">
                  <div className="min-w-0 flex-1">
                    <Link
                      href={routes.studio(locale, 'courses', hc.courseId, 'concepts', hc.conceptId)}
                      className="font-semibold hover:underline"
                    >
                      {hc.conceptTitle}
                    </Link>
                    <p className="text-xs text-muted">{hc.courseTitle}</p>
                  </div>
                  <div className="w-36 space-y-1">
                    <p className="text-xs font-semibold tabular-nums">
                      {passPct} % ({hc.passed}/{hc.attempts})
                    </p>
                    <ProgressMeter
                      value={passPct}
                      max={100}
                      low={50}
                      high={80}
                      optimum={90}
                      label={`${hc.conceptTitle}: ${passPct}%`}
                      tone={passPct < 50 ? 'danger' : 'sun'}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
