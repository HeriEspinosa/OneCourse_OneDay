'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Copy, Download, Trash2 } from 'lucide-react';
import { deleteCourseAction, duplicateCourseAction } from '@/app/actions/studio-courses';
import { fmt, type Messages } from '@/i18n';
import { ConfirmDialog } from './dialog';
import { useToast } from './toast';

interface Props {
  courseId: string;
  courseKey: string;
  courseTitle: string;
  studioHomeHref: string;
  courseEditorBase: string;
  directoryLabels: Messages['studio']['home']['directory'];
  common: Messages['studio']['common'];
}

/** Acciones rápidas de cabecera del curso: duplicar, exportar (YAML/JSON) y eliminar con confirmación por clave. */
export function CourseHeaderActions({
  courseId,
  courseKey,
  courseTitle,
  studioHomeHref,
  courseEditorBase,
  directoryLabels: t,
  common,
}: Props) {
  const router = useRouter();
  const { notify } = useToast();
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDuplicate = async () => {
    setBusy(true);
    try {
      const res = await duplicateCourseAction(courseId);
      if (res.ok) {
        notify(t.duplicated, 'ok');
        router.push(`${courseEditorBase}/${res.courseId}`);
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      const res = await deleteCourseAction(courseId, courseKey);
      if (res.ok) {
        setConfirmDelete(false);
        notify(t.deleted, 'ok');
        router.push(studioHomeHref);
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ml-auto flex flex-wrap items-center gap-1.5">
      <a
        href={`/api/studio/courses/${courseId}/export?format=yaml`}
        download
        className="btn btn-ghost !px-3 !py-1.5 text-xs"
      >
        <Download className="size-3.5" aria-hidden /> YAML
      </a>
      <a
        href={`/api/studio/courses/${courseId}/export?format=json`}
        download
        className="btn btn-ghost !px-3 !py-1.5 text-xs"
      >
        <Download className="size-3.5" aria-hidden /> JSON
      </a>
      <button
        type="button"
        disabled={busy}
        onClick={() => void handleDuplicate()}
        className="btn btn-ghost !px-3 !py-1.5 text-xs"
      >
        <Copy className="size-3.5" aria-hidden /> {common.duplicate}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => setConfirmDelete(true)}
        className="btn !px-3 !py-1.5 text-xs text-danger hover:bg-danger-soft"
      >
        <Trash2 className="size-3.5" aria-hidden /> {common.delete}
      </button>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title={fmt(t.deleteTitle, { title: courseTitle })}
        description={t.deleteDesc}
        requireText={courseKey}
        requireTextLabel={fmt(t.deleteConfirmLabel, { key: courseKey })}
        confirmLabel={t.deleteConfirmButton}
        cancelLabel={common.cancel}
        closeLabel={common.close}
        busy={busy}
      />
    </div>
  );
}
