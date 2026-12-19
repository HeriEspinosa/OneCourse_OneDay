'use client';

import { useRef, useTransition } from 'react';
import { Plus } from 'lucide-react';
import { addConcept } from '@/app/actions/studio';

interface Props {
  courseId: string;
  locale: string;
  placeholder: string;
  addLabel: string;
  addingLabel: string;
}

/** Formulario con estado de carga para añadir un concepto nuevo al curso. */
export function AddConceptForm({ courseId, locale, placeholder, addLabel, addingLabel }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      ref={formRef}
      action={(formData) => {
        startTransition(async () => {
          await addConcept(courseId, formData);
          formRef.current?.reset();
        });
      }}
      className="mt-4 flex gap-2"
    >
      <input type="hidden" name="locale" value={locale} />
      <input name="title" required className="input" placeholder={placeholder} disabled={pending} />
      <button type="submit" className="btn btn-primary" disabled={pending}>
        <Plus className="size-4" aria-hidden /> {pending ? addingLabel : addLabel}
      </button>
    </form>
  );
}
