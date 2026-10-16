'use client';

import { useState } from 'react';
import { BadgeCheck, CircleAlert, Rocket, TriangleAlert } from 'lucide-react';
import { checkCourse, publish, unpublish, type DescribedReport } from '@/app/actions/studio';

const CATEGORY: Record<string, string> = { one: 'ONE', graph: 'Grafo', practice: 'Práctica', content: 'Contenido', a11y: 'Accesibilidad', seo: 'SEO', i18n: 'Idiomas' };

export function PublishPanel({ courseId, locale, published, publicUrl }: { courseId: string; locale: string; published: boolean; publicUrl?: string }) {
  const [report, setReport] = useState<DescribedReport | null>(null);
  const [busy, setBusy] = useState<'check' | 'publish' | 'unpublish' | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const run = async (kind: 'check' | 'publish') => {
    setBusy(kind);
    setMessage(null);
    if (kind === 'check') setReport(await checkCourse(courseId, locale));
    else {
      const res = await publish(courseId, locale);
      setReport(res.report);
      setMessage(res.published ? '¡Publicado! Caché invalidada y buscadores notificados.' : 'No se publicó: corrige los errores del ONE Check.');
    }
    setBusy(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-ghost" onClick={() => run('check')} disabled={busy !== null}>
          <BadgeCheck className="size-4" aria-hidden /> {busy === 'check' ? 'Verificando…' : 'Ejecutar ONE Check'}
        </button>
        <button type="button" className="btn btn-sun" onClick={() => run('publish')} disabled={busy !== null}>
          <Rocket className="size-4" aria-hidden /> {busy === 'publish' ? 'Publicando…' : published ? 'Publicar cambios' : 'Publicar'}
        </button>
        {published ? (
          <button
            type="button"
            className="btn text-sm text-danger hover:bg-danger-soft"
            disabled={busy !== null}
            onClick={async () => {
              if (!confirm('¿Despublicar el curso? Dejará de estar visible en el sitio, la API y el MCP.')) return;
              setBusy('unpublish');
              await unpublish(courseId);
              setBusy(null);
            }}
          >
            Despublicar
          </button>
        ) : null}
        {publicUrl ? (
          <a href={publicUrl} className="ml-auto self-center text-sm font-semibold hover:underline" target="_blank" rel="noreferrer">
            Ver publicado ↗
          </a>
        ) : null}
      </div>

      {message ? <p className="text-sm font-semibold">{message}</p> : null}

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
