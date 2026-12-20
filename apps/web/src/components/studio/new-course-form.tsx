'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { createCourse } from '@/app/actions/studio';
import type { Messages } from '@/i18n';

interface Props {
  locale: string;
  editorBase: string;
  /** Textos del formulario en el idioma de la interfaz. */
  labels: Messages['studio']['newCourse'];
  /** Nombres de los niveles (los mismos que ve el estudiante en el catálogo). */
  levels: Messages['course']['level'];
}

const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;

export function NewCourseForm({ locale, editorBase, labels, levels }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      action={async (form) => {
        setPending(true);
        form.set('locale', locale);
        const res = await createCourse(form);
        setPending(false);
        if ('error' in res)
          setError(res.error === 'key-taken' ? labels.keyTaken : labels.titleTooShort);
        else router.push(`${editorBase}/${res.id}`);
      }}
    >
      <label className="min-w-64 flex-1">
        <span className="text-sm font-semibold">{labels.title}</span>
        <input
          name="title"
          required
          minLength={3}
          className="input mt-1.5"
          placeholder={labels.placeholder}
        />
      </label>
      <label>
        <span className="text-sm font-semibold">{labels.level}</span>
        <select name="level" className="input mt-1.5">
          {LEVELS.map((level) => (
            <option key={level} value={level}>
              {levels[level]}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn btn-primary" disabled={pending}>
        <Plus className="size-4" aria-hidden /> {labels.create}
      </button>
      {error ? <p className="basis-full text-sm text-danger">{error}</p> : null}
    </form>
  );
}
