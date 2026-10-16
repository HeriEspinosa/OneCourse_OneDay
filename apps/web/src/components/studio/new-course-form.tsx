'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { createCourse } from '@/app/actions/studio';

export function NewCourseForm({ locale, editorBase }: { locale: string; editorBase: string }) {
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
        if ('error' in res) setError(res.error === 'key-taken' ? 'Ya existe un curso con esa clave.' : 'El título debe tener al menos 3 caracteres.');
        else router.push(`${editorBase}/${res.id}`);
      }}
    >
      <label className="min-w-64 flex-1">
        <span className="text-sm font-semibold">Título del nuevo curso</span>
        <input name="title" required minLength={3} className="input mt-1.5" placeholder="Ej.: SQL esencial en un día" />
      </label>
      <label>
        <span className="text-sm font-semibold">Nivel</span>
        <select name="level" className="input mt-1.5">
          <option value="BEGINNER">Inicial</option>
          <option value="INTERMEDIATE">Intermedio</option>
          <option value="ADVANCED">Avanzado</option>
        </select>
      </label>
      <button type="submit" className="btn btn-primary" disabled={pending}>
        <Plus className="size-4" aria-hidden /> Crear curso
      </button>
      {error ? <p className="basis-full text-sm text-danger">{error}</p> : null}
    </form>
  );
}
