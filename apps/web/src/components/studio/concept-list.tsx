'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowDown, ArrowUp, Copy, GripVertical, Trash2 } from 'lucide-react';
import { deleteConcept, reorderConcepts } from '@/app/actions/studio';
import { duplicateConceptAction } from '@/app/actions/studio-courses';
import { fmt, type Messages } from '@/i18n';
import { useToast } from './toast';

export interface ConceptRow {
  id: string;
  title: string;
  href: string;
  objective: boolean;
  notion: boolean;
  practice: string | null;
  minutes: number;
  locales: string[];
}

/**
 * Conceptos del curso: se reordenan arrastrando (ratón) o con las flechas (teclado y pantallas táctiles).
 * Cada elemento de la lista mantiene un ÚNICO <a> (el título); las acciones secundarias son <button>.
 */
export function ConceptList({
  courseId,
  initial,
  labels: t,
}: {
  courseId: string;
  initial: ConceptRow[];
  labels: Messages['studio']['conceptList'];
}) {
  const { notify } = useToast();
  const [rows, setRows] = useState(initial);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [announce, setAnnounce] = useState('');
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  const commit = async (next: ConceptRow[], moved: ConceptRow) => {
    const previous = rows;
    setRows(next);
    setAnnounce(t.saving);
    const res = await reorderConcepts(
      courseId,
      next.map((r) => r.id),
    );
    if (!res.ok) {
      setRows(previous);
      setAnnounce(t.saveFailed);
      return;
    }
    setAnnounce(
      fmt(t.moved, { title: moved.title, position: next.indexOf(moved) + 1, total: next.length }),
    );
  };

  const moveTo = (id: string, target: number) => {
    const from = rows.findIndex((r) => r.id === id);
    if (from === -1) return;
    const next = [...rows];
    const [moved] = next.splice(from, 1);
    const index = Math.max(0, Math.min(next.length, target > from ? target - 1 : target));
    if (index === from) return;
    next.splice(index, 0, moved!);
    void commit(next, moved!);
  };

  return (
    <>
      <ol className="space-y-2" aria-describedby="concept-order-help">
        {rows.map((row, i) => (
          <li
            key={row.id}
            draggable
            onDragStart={(e) => {
              setDragging(row.id);
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', row.id);
            }}
            onDragEnd={() => {
              setDragging(null);
              setOver(null);
            }}
            onDragOver={(e) => {
              if (!dragging) return;
              e.preventDefault();
              const rect = e.currentTarget.getBoundingClientRect();
              setOver(e.clientY < rect.top + rect.height / 2 ? i : i + 1);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragging && over !== null) moveTo(dragging, over);
              setDragging(null);
              setOver(null);
            }}
            className={`relative flex items-center gap-3 rounded-xl border bg-card p-3 ${
              dragging === row.id ? 'border-dashed border-ink opacity-50' : 'border-line'
            }`}
          >
            {over === i && dragging !== row.id ? (
              <span aria-hidden className="absolute -top-1.5 left-2 right-2 h-0.5 rounded bg-sun" />
            ) : null}
            {over === i + 1 && i === rows.length - 1 && dragging !== row.id ? (
              <span
                aria-hidden
                className="absolute -bottom-1.5 left-2 right-2 h-0.5 rounded bg-sun"
              />
            ) : null}
            <GripVertical className="size-4 shrink-0 cursor-grab text-muted" aria-hidden />
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper font-display font-bold">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <Link href={row.href} className="font-semibold hover:underline" draggable={false}>
                {row.title}
              </Link>
              <p className="mt-0.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-xs text-muted">
                <span className={row.objective ? 'font-semibold text-sun-strong' : 'text-danger'}>
                  O {row.objective ? '✓' : '✗'}
                </span>
                <span className={row.notion ? 'font-semibold text-sky-strong' : 'text-danger'}>
                  N {row.notion ? '✓' : '✗'}
                </span>
                <span className={row.practice ? 'font-semibold text-sprout-strong' : 'text-danger'}>
                  E {row.practice ?? '✗'}
                </span>
                <span>{row.minutes} min</span>
                <span className="uppercase">{row.locales.join(' · ')}</span>
              </p>
            </div>
            <button
              type="button"
              className="grid size-8 place-items-center rounded-lg hover:bg-paper disabled:opacity-30"
              aria-label={fmt(t.moveUp, { title: row.title })}
              disabled={i === 0}
              onClick={() => moveTo(row.id, i - 1)}
            >
              <ArrowUp className="size-4" />
            </button>
            <button
              type="button"
              className="grid size-8 place-items-center rounded-lg hover:bg-paper disabled:opacity-30"
              aria-label={fmt(t.moveDown, { title: row.title })}
              disabled={i === rows.length - 1}
              onClick={() => moveTo(row.id, i + 2)}
            >
              <ArrowDown className="size-4" />
            </button>
            <button
              type="button"
              className="grid size-8 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink disabled:opacity-30"
              aria-label={fmt(t.duplicate, { title: row.title })}
              disabled={duplicatingId === row.id}
              onClick={async () => {
                setDuplicatingId(row.id);
                try {
                  const res = await duplicateConceptAction(row.id);
                  if (res.ok) notify(t.duplicated, 'ok');
                } finally {
                  setDuplicatingId(null);
                }
              }}
            >
              <Copy className="size-4" />
            </button>
            <button
              type="button"
              className="grid size-8 place-items-center rounded-lg text-danger hover:bg-danger-soft"
              aria-label={fmt(t.remove, { title: row.title })}
              onClick={async () => {
                if (!confirm(fmt(t.confirmRemove, { title: row.title }))) return;
                setRows((all) => all.filter((r) => r.id !== row.id));
                await deleteConcept(row.id);
              }}
            >
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ol>
      <p id="concept-order-help" className="mt-2 text-xs text-muted">
        {t.help}
      </p>
      <p role="status" aria-live="polite" className="sr-only">
        {announce}
      </p>
    </>
  );
}
