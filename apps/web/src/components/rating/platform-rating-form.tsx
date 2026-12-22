'use client';

import Link from 'next/link';
import { useId, useState, useTransition } from 'react';
import { CheckCircle2, LogIn, Pencil } from 'lucide-react';
import { PLATFORM_RATING_RULES, type Locale, type RatingSource, type RatingStars } from '@one/core';
import { savePlatformRatingAction } from '@/app/actions/platform-rating';
import type { Messages } from '@/i18n';
import { routes } from '@/lib/routes';
import { useSession } from '@/lib/use-session';
import { StarPicker, StarsDisplay, withCount } from './stars';
import { setMyPlatformRating, useMyPlatformRating } from './use-my-platform-rating';

export type RatingLabels = Messages['rating'];

interface PlatformRatingFormProps {
  locale: Locale;
  /** Ubicación desde la que se valora (se guarda para medir qué ubicación funciona mejor). */
  source: RatingSource;
  labels: RatingLabels;
  /** Se llama tras guardar con éxito (p. ej. para cerrar un diálogo). */
  onSaved?: () => void;
}

/**
 * Formulario para valorar la plataforma con 1–5 estrellas y un comentario opcional.
 *
 * Paso a paso (guion de video):
 * 1. Sin sesión: invita a entrar y vuelve a esta misma página después de iniciar sesión.
 * 2. Con sesión y sin valoración previa: muestra las estrellas y el comentario.
 * 3. Al enviar, el servidor valida y guarda; aparece «¡Gracias por tu valoración!».
 * 4. Si ya habías valorado, ves tus estrellas y el botón «Editar mi valoración» para cambiarlas.
 */
export function PlatformRatingForm({ locale, source, labels, onSaved }: PlatformRatingFormProps) {
  const { data: session, isPending: sessionPending } = useSession();
  const signedIn = Boolean(session?.user);
  const mine = useMyPlatformRating(signedIn);
  const commentId = useId();

  const [editing, setEditing] = useState(false);
  const [stars, setStars] = useState<RatingStars | null>(null);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  if (sessionPending || (signedIn && mine === undefined)) {
    return (
      <p aria-busy="true" className="text-sm text-muted">
        {labels.loading}
      </p>
    );
  }

  if (!signedIn) {
    // Esta rama solo se pinta en el navegador (en el servidor la sesión siempre está «pendiente»),
    // así que se lee la URL real sin `usePathname`, que suspendería el pie en rutas dinámicas
    // y no ve la URL que el navegador pidió cuando `proxy.ts` reescribe la ruta.
    const here = `${window.location.pathname}${window.location.search}`;
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted">{labels.signInLead}</p>
        <Link href={routes.signIn(locale, here)} className="btn btn-ink text-sm">
          <LogIn className="size-4" aria-hidden />
          {labels.signIn}
        </Link>
      </div>
    );
  }

  if (mine && !editing) {
    return (
      <div className="space-y-3" role="status">
        {justSaved ? (
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-sprout-strong">
            <CheckCircle2 className="size-4" aria-hidden />
            {labels.thanks}
          </p>
        ) : null}
        <StarsDisplay value={mine.stars} label={withCount(labels.yourRating, mine.stars)} />
        {mine.comment ? (
          <p className="whitespace-pre-line text-sm text-ink-soft">«{mine.comment}»</p>
        ) : null}
        <button
          type="button"
          className="btn btn-ghost text-sm"
          onClick={() => {
            setStars(mine.stars);
            setComment(mine.comment);
            setError(null);
            setJustSaved(false);
            setEditing(true);
          }}
        >
          <Pencil className="size-4" aria-hidden />
          {labels.edit}
        </button>
      </div>
    );
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!stars) {
      setError(labels.errorPickStars);
      return;
    }
    startTransition(async () => {
      const res = await savePlatformRatingAction({ stars, comment, locale, source });
      if (!res.ok) {
        setError(res.error === 'rate-limited' ? labels.errorRateLimited : labels.errorGeneric);
        return;
      }
      setMyPlatformRating(res.rating);
      setEditing(false);
      setJustSaved(true);
      onSaved?.();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <StarPicker
        value={stars}
        onChange={(value) => {
          setStars(value);
          setError(null);
        }}
        legend={labels.starsLegend}
        optionLabel={labels.starOption}
        disabled={pending}
      />
      <div>
        <label htmlFor={commentId} className="block text-sm font-semibold text-ink">
          {labels.commentLabel}
        </label>
        <textarea
          id={commentId}
          rows={3}
          maxLength={PLATFORM_RATING_RULES.commentMaxLength}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={labels.commentPlaceholder}
          disabled={pending}
          className="mt-1.5 w-full rounded-xl border border-line bg-paper p-3 text-sm text-ink focus:border-ink focus:outline-none"
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm font-medium text-warn">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="btn btn-sun text-sm">
        {pending ? labels.sending : mine ? labels.update : labels.submit}
      </button>
    </form>
  );
}
