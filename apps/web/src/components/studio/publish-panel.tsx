'use client';

import { useState } from 'react';
import { BadgeCheck, CircleAlert, MessageSquareWarning, Rocket, Send, TriangleAlert } from 'lucide-react';
import { checkCourse, publish, requestCourseChanges, submitReview, unpublish, type DescribedReport } from '@/app/actions/studio';

const CATEGORY: Record<string, string> = { one: 'ONE', graph: 'Grafo', practice: 'Práctica', content: 'Contenido', a11y: 'Accesibilidad', seo: 'SEO', i18n: 'Idiomas' };

interface Props {
  courseId: string;
  locale: string;
  status: string;
  /** Hay una versión publicada en línea. */
  live: boolean;
  /** El borrador cambió desde la última publicación. */
  hasChanges: boolean;
  publicUrl?: string;
}

type Busy = 'check' | 'submit' | 'publish' | 'changes' | 'unpublish' | null;

/**
 * Publicación del equipo: editores y administradores publican directamente.
 * La revisión es opcional: «Enviar a revisión» pide una segunda mirada y cualquier miembro del equipo
 * puede aprobarla o pedir cambios. El ONE Check se ejecuta en cada paso: lo que incumple ONE no avanza.
 */
export function PublishPanel({ courseId, locale, status, live, hasChanges, publicUrl }: Props) {
  const [report, setReport] = useState<DescribedReport | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [note, setNote] = useState('');
  const [asking, setAsking] = useState(false);
  const inReview = status === 'REVIEW';

  const run = async (kind: Exclude<Busy, null>, action: () => Promise<void>) => {
    setBusy(kind);
    setMessage(null);
    try {
      await action();
    } finally {
      setBusy(null);
    }
  };

  const check = () => run('check', async () => setReport(await checkCourse(courseId, locale)));

  const submit = () =>
    run('submit', async () => {
      const res = await submitReview(courseId, note, locale);
      if (!res.ok) return setMessage({ tone: 'error', text: 'El curso ya está en revisión.' });
      setReport(res.report);
      if (res.submitted) {
        setNote('');
        setAsking(false);
      }
      setMessage(res.submitted ? { tone: 'ok', text: 'Enviado a revisión. Avisamos al equipo.' } : { tone: 'error', text: 'No se envió: corrige los errores del ONE Check.' });
    });

  const publishNow = () =>
    run('publish', async () => {
      const res = await publish(courseId, locale, note);
      setReport(res.report);
      if (res.published) setNote('');
      setMessage(res.published ? { tone: 'ok', text: '¡Publicado! Caché invalidada y buscadores notificados.' } : { tone: 'error', text: 'No se publicó: corrige los errores del ONE Check.' });
    });

  const askChanges = () =>
    run('changes', async () => {
      if (!note.trim()) return setMessage({ tone: 'error', text: 'Escribe qué hay que cambiar: la nota llega al autor.' });
      const res = await requestCourseChanges(courseId, note);
      if (!res.ok) return setMessage({ tone: 'error', text: 'El curso ya no está en revisión.' });
      setNote('');
      setMessage({ tone: 'ok', text: 'Cambios pedidos. El curso vuelve a borrador y avisamos al autor.' });
    });

  const takeDown = () =>
    run('unpublish', async () => {
      if (!confirm('¿Despublicar el curso? Dejará de estar visible en el sitio, la API y el MCP.')) return;
      await unpublish(courseId);
    });

  const canSubmit = !inReview && (hasChanges || !live);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {live ? <span className="chip border-sprout/50 bg-sprout-soft text-sprout-strong">En línea</span> : <span className="chip">Sin publicar</span>}
        {live && hasChanges ? <span className="chip border-sun/60 bg-sun-soft">Cambios sin publicar</span> : null}
        {inReview ? <span className="text-muted">Pendiente de revisión: apruébalo o pide cambios.</span> : null}
        {publicUrl ? (
          <a href={publicUrl} className="ml-auto font-semibold hover:underline" target="_blank" rel="noreferrer">
            Ver publicado ↗
          </a>
        ) : null}
      </div>

      {inReview || asking ? (
        <label className="block">
          <span className="text-sm font-semibold">{inReview ? 'Nota para el autor' : 'Nota para quien revise (opcional)'}</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            maxLength={2000}
            className="input mt-1"
            placeholder={inReview ? 'Qué está bien y qué hay que cambiar…' : 'Qué cambiaste y en qué fijarse…'}
          />
        </label>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-ghost" onClick={check} disabled={busy !== null}>
          <BadgeCheck className="size-4" aria-hidden /> {busy === 'check' ? 'Verificando…' : 'Ejecutar ONE Check'}
        </button>

        {inReview ? (
          <>
            <button type="button" className="btn btn-sun" onClick={publishNow} disabled={busy !== null}>
              <Rocket className="size-4" aria-hidden /> {busy === 'publish' ? 'Publicando…' : 'Aprobar y publicar'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={askChanges} disabled={busy !== null}>
              <MessageSquareWarning className="size-4" aria-hidden /> {busy === 'changes' ? 'Enviando…' : 'Pedir cambios'}
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-sun" onClick={publishNow} disabled={busy !== null}>
              <Rocket className="size-4" aria-hidden /> {busy === 'publish' ? 'Publicando…' : !live ? 'Publicar' : hasChanges ? 'Publicar cambios' : 'Volver a publicar'}
            </button>
            {asking ? (
              <button type="button" className="btn btn-ghost" onClick={submit} disabled={busy !== null}>
                <Send className="size-4" aria-hidden /> {busy === 'submit' ? 'Enviando…' : 'Enviar'}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setAsking(true)}
                disabled={busy !== null || !canSubmit}
                title={canSubmit ? 'Pide una segunda mirada antes de publicar' : 'Sin cambios desde la última publicación'}
              >
                <Send className="size-4" aria-hidden /> Enviar a revisión
              </button>
            )}
          </>
        )}

        {live ? (
          <button type="button" className="btn text-sm text-danger hover:bg-danger-soft" disabled={busy !== null} onClick={takeDown}>
            Despublicar
          </button>
        ) : null}
      </div>

      {message ? (
        <p role="status" className={`text-sm font-semibold ${message.tone === 'ok' ? 'text-sprout-strong' : 'text-danger'}`}>
          {message.text}
        </p>
      ) : null}

      {report ? (
        <div className={`rounded-2xl border p-4 ${report.ok ? 'border-sprout/40 bg-sprout-soft/60' : 'border-danger/30 bg-danger-soft/50'}`}>
          <p className="font-display font-bold">
            {report.ok ? 'El curso cumple el Método ONE' : `${report.errors} errores bloquean la publicación`} · {report.warnings} avisos · {report.totalMinutes} min
          </p>
          {report.issues.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {report.issues.map((issue, i) => (
                <li key={i} className="flex gap-2">
                  {issue.severity === 'error' ? <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden /> : <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />}
                  <span>
                    <span className="font-semibold">{CATEGORY[issue.category] ?? issue.category}</span>
                    {issue.concept || issue.locale ? <span className="text-muted"> [{[issue.locale, issue.concept].filter(Boolean).join(' · ')}]</span> : null}: {issue.message}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
