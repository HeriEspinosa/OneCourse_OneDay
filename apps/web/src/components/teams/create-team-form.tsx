'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Plus } from 'lucide-react';
import type { Locale } from '@one/core';
import { createTeamAction } from '@/app/actions/teams';
import { routes } from '@/lib/routes';

/** Formulario para crear un equipo/organización B2B desde `/equipos`. */
export function CreateTeamForm({ locale }: { locale: Locale }) {
  const isEn = locale === 'en';
  const router = useRouter();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await createTeamAction({ name });
      if (res.ok) {
        setName('');
        router.push(routes.team(locale, res.slug));
      } else {
        setError(
          res.error === 'slug-taken'
            ? isEn
              ? 'An organization with that name already exists.'
              : 'Ya existe una organización con ese nombre.'
            : isEn
              ? 'Enter a valid team name (at least 2 characters).'
              : 'Escribe un nombre válido (al menos 2 caracteres).',
        );
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="card p-6 space-y-4">
      <div>
        <h2 className="text-lg font-bold">
          {isEn ? 'Create a new team' : 'Crear un nuevo equipo'}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {isEn
            ? 'Assign ONE learning paths to your team and track verified progress and certificates.'
            : 'Asigna rutas ONE a tu equipo y sigue el progreso real y certificados obtenidos.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          required
          minLength={2}
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={isEn ? 'e.g. Acme Engineering' : 'ej. Ingeniería Acme'}
          className="min-w-60 flex-1 rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink focus:border-ink focus:outline-none"
        />
        <button type="submit" disabled={pending} className="btn btn-sun text-sm">
          <Plus className="size-4" aria-hidden />
          {isEn ? 'Create team' : 'Crear equipo'}
        </button>
      </div>
      {error ? <p className="text-sm text-warn">{error}</p> : null}
    </form>
  );
}
