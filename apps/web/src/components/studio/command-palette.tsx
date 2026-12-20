'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BookOpen, CornerDownLeft, Search } from 'lucide-react';
import type { Locale } from '@one/core';
import { searchStudioCourses, type StudioCourseHit } from '@/app/actions/studio-courses';
import type { Messages } from '@/i18n';
import { routes } from '@/lib/routes';
import { Dialog } from './dialog';
import { StatusBadge } from './ui';

export interface CommandSection {
  href: string;
  label: string;
}

interface Props {
  locale: Locale;
  sections: CommandSection[];
  labels: Messages['studio']['command'];
  statusLabels: Messages['studio']['status'];
  closeLabel: string;
}

/** Paleta de comandos (Ctrl/⌘+K) para saltar rápido a secciones y cursos de Studio. */
export function CommandPalette({ locale, sections, labels, statusLabels, closeLabel }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [courses, setCourses] = useState<StudioCourseHit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchStudioCourses(query, locale);
        if (alive) setCourses(res);
      } finally {
        if (alive) setLoading(false);
      }
    }, 150);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [open, query, locale]);

  const filteredSections = sections.filter((s) =>
    s.label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 items-center gap-2 rounded-full border border-line-strong bg-paper px-3 text-sm text-muted hover:border-ink hover:text-ink"
      >
        <Search className="size-4" aria-hidden />
        <span className="hidden sm:inline">{labels.button}</span>
        <kbd className="hidden text-xs sm:inline">Ctrl K</kbd>
      </button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={labels.title}
        closeLabel={closeLabel}
      >
        <div className="space-y-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-3 size-4 text-muted"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.placeholder}
              className="input !pl-9"
              autoFocus
            />
          </div>

          {filteredSections.length ? (
            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                {labels.sections}
              </p>
              <ul className="space-y-1">
                {filteredSections.map((section) => (
                  <li key={section.href}>
                    <Link
                      href={section.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium hover:bg-paper"
                    >
                      <span>{section.label}</span>
                      <CornerDownLeft className="size-3.5 text-muted" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div>
            <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted">
              {labels.courses}
            </p>
            {loading ? (
              <p className="px-3 py-2 text-sm text-muted">{labels.loading}</p>
            ) : courses.length ? (
              <ul className="space-y-1">
                {courses.map((course) => (
                  <li key={course.id}>
                    <Link
                      href={routes.studio(locale, 'courses', course.id)}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-paper"
                    >
                      <BookOpen className="size-4 shrink-0 text-muted" aria-hidden />
                      <span className="min-w-0 flex-1 truncate font-medium">{course.title}</span>
                      <StatusBadge status={course.status} labels={statusLabels} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-3 py-2 text-sm text-muted">{labels.empty}</p>
            )}
          </div>
        </div>
      </Dialog>
    </>
  );
}
