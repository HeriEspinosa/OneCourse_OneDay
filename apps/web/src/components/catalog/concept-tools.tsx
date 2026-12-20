'use client';

import Link from 'next/link';
import { useEffect, useState, useTransition } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Flag,
  MessageSquarePlus,
  StickyNote,
} from 'lucide-react';
import type { Locale } from '@one/core';
import {
  getConceptNoteAction,
  saveConceptNoteAction,
  submitFeedbackAction,
} from '@/app/actions/learner-tools';
import { useSession } from '@/lib/use-session';

type FeedbackKind = 'HELPFUL' | 'UNCLEAR' | 'ERROR' | 'OUTDATED';

/**
 * Herramientas interactivas del estudiante en cada concepto:
 * - Marcador y notas personales (solo consulta al servidor si hay sesión activa; 0 peticiones a anónimos).
 * - Reporte rápido de errores y valoración del concepto (visible en Studio → Feedback).
 */
export function ConceptTools({
  conceptId,
  courseId,
  locale,
  signInHref,
}: {
  conceptId: string;
  courseId: string;
  locale: Locale;
  signInHref: string;
}) {
  const isEn = locale === 'en';
  const { data: session } = useSession();
  const user = session?.user ?? null;

  const [bookmarked, setBookmarked] = useState(false);
  const [note, setNote] = useState('');
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [kind, setKind] = useState<FeedbackKind>('ERROR');
  const [rating, setRating] = useState<number>(5);
  const [message, setMessage] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!user) return;
    let active = true;
    void getConceptNoteAction(conceptId).then((res) => {
      if (!active || !res) return;
      setBookmarked(res.bookmarked);
      setNote(res.content);
    });
    return () => {
      active = false;
    };
  }, [user, conceptId]);

  const toggleBookmark = () => {
    if (!user) return;
    const next = !bookmarked;
    setBookmarked(next);
    startTransition(async () => {
      const res = await saveConceptNoteAction({ conceptId, courseId, bookmarked: next });
      if (!res.ok) setBookmarked(!next);
    });
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setNoteSaved(false);
    startTransition(async () => {
      const res = await saveConceptNoteAction({ conceptId, courseId, content: note });
      if (res.ok) {
        setNoteSaved(true);
        setTimeout(() => setNoteSaved(false), 2500);
      }
    });
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackError(null);
    startTransition(async () => {
      const res = await submitFeedbackAction({ conceptId, locale, kind, rating, message });
      if (res.ok) {
        setFeedbackSent(true);
        setMessage('');
      } else {
        setFeedbackError(
          res.error === 'rate-limited'
            ? isEn
              ? 'Too many reports. Please try again in a few minutes.'
              : 'Demasiados envíos. Intenta de nuevo en unos minutos.'
            : isEn
              ? 'Please write at least 5 characters.'
              : 'Escribe al menos 5 caracteres.',
        );
      }
    });
  };

  const kinds: Array<{ value: FeedbackKind; label: string }> = isEn
    ? [
        { value: 'HELPFUL', label: 'Clear & helpful' },
        { value: 'UNCLEAR', label: 'Hard to follow' },
        { value: 'ERROR', label: 'Technical error / typo' },
        { value: 'OUTDATED', label: 'Outdated info' },
      ]
    : [
        { value: 'HELPFUL', label: 'Claro y útil' },
        { value: 'UNCLEAR', label: 'Confuso' },
        { value: 'ERROR', label: 'Error técnico o errata' },
        { value: 'OUTDATED', label: 'Desactualizado' },
      ];

  return (
    <section
      aria-label={isEn ? 'Study tools and feedback' : 'Herramientas de estudio y feedback'}
      className="mt-10 rounded-2xl border border-line bg-card p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        {user ? (
          <>
            <button
              type="button"
              onClick={toggleBookmark}
              disabled={pending}
              aria-pressed={bookmarked}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                bookmarked
                  ? 'border-sun bg-sun-soft text-sun-strong'
                  : 'border-line bg-paper text-ink hover:border-line-strong'
              }`}
            >
              {bookmarked ? (
                <BookmarkCheck className="size-4" aria-hidden />
              ) : (
                <Bookmark className="size-4" aria-hidden />
              )}
              {bookmarked ? (isEn ? 'Bookmarked' : 'Guardado') : isEn ? 'Bookmark' : 'Guardar'}
            </button>

            <button
              type="button"
              onClick={() => setNoteOpen((v) => !v)}
              aria-expanded={noteOpen}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm font-semibold text-ink hover:border-line-strong"
            >
              <StickyNote className="size-4" aria-hidden />
              {isEn ? 'Personal notes' : 'Notas personales'}
              {note.trim() ? <span className="size-2 rounded-full bg-sprout" aria-hidden /> : null}
            </button>
          </>
        ) : (
          <Link
            href={signInHref}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm font-medium text-muted hover:text-ink"
          >
            <Bookmark className="size-4" aria-hidden />
            {isEn ? 'Sign in to bookmark & take notes' : 'Entra para guardar y tomar notas'}
          </Link>
        )}

        <button
          type="button"
          onClick={() => {
            setFeedbackOpen((v) => !v);
            setFeedbackSent(false);
          }}
          aria-expanded={feedbackOpen}
          className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm font-semibold text-muted hover:border-line-strong hover:text-ink"
        >
          <Flag className="size-4" aria-hidden />
          {isEn ? 'Report issue / feedback' : 'Reportar error o feedback'}
        </button>
      </div>

      {noteOpen && user ? (
        <form onSubmit={handleSaveNote} className="mt-4 space-y-3 border-t border-line pt-4">
          <label
            htmlFor={`note-${conceptId}`}
            className="block text-xs font-bold uppercase tracking-wider text-muted"
          >
            {isEn
              ? 'Private note (visible only in My learning)'
              : 'Nota privada (solo visible en Mi aprendizaje)'}
          </label>
          <textarea
            id={`note-${conceptId}`}
            rows={4}
            maxLength={4000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              isEn
                ? 'Write key takeaways, commands or examples…'
                : 'Anota ideas clave, comandos o ejemplos…'
            }
            className="w-full rounded-xl border border-line bg-paper p-3 text-sm text-ink focus:border-ink focus:outline-none"
          />
          <div className="flex items-center gap-3">
            <button type="submit" disabled={pending} className="btn btn-ink text-sm">
              {isEn ? 'Save note' : 'Guardar nota'}
            </button>
            {noteSaved ? (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-sprout-strong">
                <CheckCircle2 className="size-4" aria-hidden />
                {isEn ? 'Saved' : 'Guardado'}
              </span>
            ) : null}
          </div>
        </form>
      ) : null}

      {feedbackOpen ? (
        <div className="mt-4 border-t border-line pt-4">
          {feedbackSent ? (
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-sprout-strong">
              <CheckCircle2 className="size-4" aria-hidden />
              {isEn
                ? 'Thanks! Our editorial team will review your feedback.'
                : '¡Gracias! El equipo editorial revisará tu reporte.'}
            </p>
          ) : (
            <form onSubmit={handleSendFeedback} className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                  <MessageSquarePlus className="size-4" aria-hidden />
                  {isEn ? 'Feedback type' : 'Tipo de reporte'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {kinds.map((k) => (
                    <button
                      key={k.value}
                      type="button"
                      onClick={() => setKind(k.value)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                        kind === k.value
                          ? 'border-ink bg-ink text-paper'
                          : 'border-line bg-paper text-muted hover:text-ink'
                      }`}
                    >
                      {k.label}
                    </button>
                  ))}
                </div>
                <label className="ml-auto flex items-center gap-2 text-xs font-semibold text-muted">
                  {isEn ? 'Clarity (1–5)' : 'Claridad (1–5)'}
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="rounded-lg border border-line bg-paper px-2 py-1 text-xs text-ink"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} ★
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <textarea
                rows={3}
                required
                minLength={5}
                maxLength={1500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isEn
                    ? 'Describe what worked well, what felt unclear, or the exact issue…'
                    : 'Cuéntanos qué te sirvió, qué parte fue confusa o cuál es el error exacto…'
                }
                className="w-full rounded-xl border border-line bg-paper p-3 text-sm text-ink focus:border-ink focus:outline-none"
              />
              {feedbackError ? <p className="text-sm text-warn">{feedbackError}</p> : null}
              <button type="submit" disabled={pending} className="btn btn-sun text-sm">
                {isEn ? 'Send feedback' : 'Enviar reporte'}
              </button>
            </form>
          )}
        </div>
      ) : null}
    </section>
  );
}
