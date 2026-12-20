'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Bell, CheckCircle2, ExternalLink, Globe } from 'lucide-react';
import type { Locale } from '@one/core';
import { updateMyPreferences } from '@/app/actions/account';
import { routes } from '@/lib/routes';

/**
 * Panel de preferencias del estudiante en «Mi aprendizaje»:
 * - Recordatorios por correo (repaso espaciado a los 7 días para Especializaciones ONE).
 * - Portafolio público de certificados verificables (`/perfiles/<handle>`).
 */
export function PreferencesPanel({
  locale,
  initial,
}: {
  locale: Locale;
  initial: { emailReminders: boolean; publicProfile: boolean; handle: string | null };
}) {
  const isEn = locale === 'en';
  const [emailReminders, setEmailReminders] = useState(initial.emailReminders);
  const [publicProfile, setPublicProfile] = useState(initial.publicProfile);
  const [handle, setHandle] = useState(initial.handle ?? '');
  const [savedHandle, setSavedHandle] = useState<string | null>(initial.handle);
  const [status, setStatus] = useState<'idle' | 'saved' | string>('idle');
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('idle');
    startTransition(async () => {
      const res = await updateMyPreferences({ emailReminders, publicProfile, handle });
      if (res.ok) {
        setSavedHandle(res.handle);
        setHandle(res.handle ?? '');
        setStatus('saved');
      } else {
        setStatus(res.error);
      }
    });
  };

  const errorText =
    status === 'invalid-handle'
      ? isEn
        ? 'Use 3–30 lowercase letters, numbers, or hyphens.'
        : 'Usa entre 3 y 30 letras minúsculas, números o guiones.'
      : status === 'handle-taken'
        ? isEn
          ? 'That handle is already taken.'
          : 'Ese identificador ya está ocupado.'
        : status === 'handle-required'
          ? isEn
            ? 'Choose a handle before enabling your public portfolio.'
            : 'Elige un identificador antes de activar tu portafolio público.'
          : status !== 'idle' && status !== 'saved'
            ? isEn
              ? 'Could not save preferences.'
              : 'No se pudieron guardar las preferencias.'
            : null;

  return (
    <section className="card p-6">
      <h2 className="text-xl font-bold">
        {isEn ? 'Reminders & public portfolio' : 'Recordatorios y portafolio público'}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {isEn
          ? 'Get notified when your 7-day spaced review opens for Specialization certificates, and optionally share a public page of your earned credentials.'
          : 'Recibe un aviso cuando se abra tu ventana de repaso a los 7 días para Especializaciones ONE y, si quieres, comparte una página pública con tus certificados.'}
      </p>

      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <label className="flex items-start gap-3 rounded-xl border border-line bg-paper p-3.5">
          <input
            type="checkbox"
            checked={emailReminders}
            onChange={(e) => setEmailReminders(e.target.checked)}
            className="mt-1 size-4 accent-sun"
          />
          <span className="text-sm">
            <span className="flex items-center gap-1.5 font-semibold text-ink">
              <Bell className="size-4 text-sun-strong" aria-hidden />
              {isEn
                ? '7-day spaced review reminders (ONE-E)'
                : 'Recordatorios de repaso espaciado a los 7 días (ONE-E)'}
            </span>
            <span className="mt-0.5 block text-muted">
              {isEn
                ? 'One email per path when you become eligible to consolidate a Specialization.'
                : 'Un único correo por ruta cuando ya puedas completar el repaso de consolidación.'}
            </span>
          </span>
        </label>

        <div className="rounded-xl border border-line bg-paper p-3.5 space-y-3">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={publicProfile}
              onChange={(e) => setPublicProfile(e.target.checked)}
              className="mt-1 size-4 accent-sun"
            />
            <span className="text-sm">
              <span className="flex items-center gap-1.5 font-semibold text-ink">
                <Globe className="size-4 text-sky-strong" aria-hidden />
                {isEn
                  ? 'Enable public certificate portfolio'
                  : 'Activar portafolio público de certificados'}
              </span>
              <span className="mt-0.5 block text-muted">
                {isEn
                  ? 'Shows only your name, ONE days, completed courses count, and active certificates. Never your email.'
                  : 'Muestra solo tu nombre, días ONE, cursos completados y certificados vigentes. Nunca tu correo.'}
              </span>
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-2 pl-7">
            <label htmlFor="portfolio-handle" className="text-xs font-semibold text-muted">
              {isEn ? 'Public URL:' : 'URL pública:'}{' '}
              <span className="font-mono text-ink">{routes.profile(locale, '')}</span>
            </label>
            <input
              id="portfolio-handle"
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              placeholder="heri-espinosa"
              maxLength={30}
              className="w-48 rounded-lg border border-line bg-card px-2.5 py-1.5 font-mono text-sm text-ink focus:border-ink focus:outline-none"
            />
            {publicProfile && savedHandle ? (
              <Link
                href={routes.profile(locale, savedHandle)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sun-strong hover:underline"
              >
                {isEn ? 'View portfolio' : 'Ver portafolio'}{' '}
                <ExternalLink className="size-3.5" aria-hidden />
              </Link>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className="btn btn-ink text-sm">
            {isEn ? 'Save preferences' : 'Guardar preferencias'}
          </button>
          {status === 'saved' ? (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-sprout-strong">
              <CheckCircle2 className="size-4" aria-hidden />
              {isEn ? 'Preferences saved' : 'Preferencias guardadas'}
            </span>
          ) : null}
          {errorText ? <span className="text-sm text-warn">{errorText}</span> : null}
        </div>
      </form>
    </section>
  );
}
