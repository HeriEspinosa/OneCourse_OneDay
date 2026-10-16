'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, CircleAlert, FileUp, History, Save, Wand2 } from 'lucide-react';
import { checkObjective, createVideoUpload, importHtml, previewNotion, saveConcept } from '@/app/actions/studio';
import { PracticeEditor } from './practice/practice-editor';
import { DIRECTIVE_SNIPPETS, SLASH_COMMANDS } from './practice-templates';
import { RevisionHistory } from './revision-history';
import type { SourceEditorHandle } from './source-editor';

const SourceEditor = dynamic(() => import('./source-editor'), { ssr: false, loading: () => <div className="h-[360px] animate-pulse rounded-xl bg-paper" /> });

type Locale = 'es' | 'en';
type Translation = { title: string; slug: string; objective: string; source: string };

interface Props {
  conceptId: string;
  uiLocale: Locale;
  initial: { minutes: number; translations: Record<Locale, Translation>; practiceYaml: string };
}

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

export function ConceptEditor({ conceptId, uiLocale, initial }: Props) {
  const [tab, setTab] = useState<Locale>(uiLocale);
  const [minutes, setMinutes] = useState(initial.minutes);
  const [translations, setTranslations] = useState(initial.translations);
  const [practiceYaml, setPracticeYaml] = useState(initial.practiceYaml);
  const [saving, setSaving] = useState(false);
  const [status, showStatus] = useState<string | null>(null);
  const statusTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** Un mensaje nuevo cancela el borrado programado del anterior (si no, «Guardado ✓» borraría el siguiente aviso). */
  const setStatus = (message: string | null, clearAfterMs?: number) => {
    clearTimeout(statusTimer.current);
    showStatus(message);
    if (clearAfterMs) statusTimer.current = setTimeout(() => showStatus(null), clearAfterMs);
  };
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof previewNotion>> | null>(null);
  const [objectiveCheck, setObjectiveCheck] = useState<Awaited<ReturnType<typeof checkObjective>> | null>(null);
  const editor = useRef<SourceEditorHandle | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  // Al restaurar una versión, el editor de Markdown se vuelve a montar con el texto restaurado.
  const [restored, setRestored] = useState(0);

  const current = translations[tab];
  const set = (patch: Partial<Translation>) => setTranslations((all) => ({ ...all, [tab]: { ...all[tab], ...patch } }));

  const source = useDebounced(current.source, 600);
  const objective = useDebounced(current.objective, 400);

  useEffect(() => {
    if (!source.trim()) return setPreview(null);
    previewNotion(source, uiLocale).then(setPreview);
  }, [source, uiLocale]);

  useEffect(() => {
    checkObjective(objective, tab).then(setObjectiveCheck);
  }, [objective, tab]);

  const save = async () => {
    setSaving(true);
    const res = await saveConcept(conceptId, { minutes, translations, practiceYaml });
    setSaving(false);
    setStatus(res.ok ? 'Guardado ✓' : res.error, res.ok ? 3000 : undefined);
  };

  const upload = async (file: File) => {
    const alt = file.type.startsWith('image/') ? prompt('Texto alternativo (accesibilidad):') ?? '' : '';
    const form = new FormData();
    form.set('file', file);
    form.set('alt', alt);
    setStatus('Subiendo…');
    const res = await fetch('/api/studio/upload', { method: 'POST', body: form });
    const data = (await res.json()) as { directive?: string; markdown?: string; error?: string };
    if (!res.ok || !data.directive) return setStatus(`No se pudo subir: ${data.error ?? res.status}`);
    editor.current?.insert(`\n${data.directive}\n`);
    if (data.markdown && confirm('¿Añadir también el texto extraído del PDF como borrador?')) editor.current?.insert(`\n${data.markdown}`);
    setStatus('Recurso añadido ✓');
  };

  const uploadVideo = async (file: File) => {
    setStatus('Preparando subida a Stream…');
    const res = await createVideoUpload(file.name);
    if ('error' in res) return setStatus('Cloudflare Stream no está configurado: usa ::video{youtube="…"} o una URL.');
    const form = new FormData();
    form.set('file', file);
    setStatus('Subiendo video…');
    const up = await fetch(res.uploadURL, { method: 'POST', body: form });
    if (!up.ok) return setStatus('Falló la subida del video');
    editor.current?.insert(`\n::video[${file.name}]{asset="${res.assetId}"}\n`);
    setStatus('Video añadido ✓ (Stream lo procesa en segundo plano)');
  };

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-10 -mx-1 flex flex-wrap items-center gap-3 bg-paper/90 px-1 py-3 backdrop-blur">
        <div className="flex rounded-full border border-line bg-card p-1" role="tablist">
          {(['es', 'en'] as const).map((l) => (
            <button key={l} role="tab" aria-selected={tab === l} type="button" onClick={() => setTab(l)} className={`rounded-full px-4 py-1.5 text-sm font-bold uppercase ${tab === l ? 'bg-ink text-paper' : 'text-muted'}`}>
              {l}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm">
          Duración
          <input type="number" min={1} max={60} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="input !w-20 !py-1.5" /> min
        </label>
        <button type="button" onClick={() => setHistoryOpen((v) => !v)} className="btn btn-ghost ml-auto" aria-expanded={historyOpen}>
          <History className="size-4" aria-hidden /> Historial
        </button>
        <button type="button" onClick={save} className="btn btn-primary" disabled={saving}>
          <Save className="size-4" aria-hidden /> {saving ? 'Guardando…' : 'Guardar'}
        </button>
        {status ? <span className="basis-full text-sm font-medium sm:basis-auto">{status}</span> : null}
      </div>

      {historyOpen ? (
        <RevisionHistory
          conceptId={conceptId}
          locale={tab}
          current={{ objective: current.objective, source: current.source }}
          onClose={() => setHistoryOpen(false)}
          onRestore={(revision) => {
            set(revision);
            setRestored((v) => v + 1);
            setStatus('Versión restaurada en el editor: guarda para confirmarla.');
          }}
        />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">Título del concepto</span>
          <input value={current.title} onChange={(e) => set({ title: e.target.value })} className="input mt-1.5" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Slug</span>
          <input value={current.slug} onChange={(e) => set({ slug: e.target.value })} className="input mt-1.5 font-mono text-sm" placeholder="se genera del título" />
        </label>
      </div>

      {/* O */}
      <section className="rounded-2xl border border-sun/40 bg-sun-soft p-5">
        <label className="block">
          <span className="font-display font-bold">O · Objetivo</span>
          <span className="ml-2 text-xs text-muted">Una frase verificable con verbo de acción: qué podrá HACER el estudiante.</span>
          <input value={current.objective} onChange={(e) => set({ objective: e.target.value })} className="input mt-2" placeholder="Calcular… · Crear… · Resolver…" />
        </label>
        {current.objective && objectiveCheck ? (
          <p className={`mt-2 flex items-center gap-1.5 text-sm ${objectiveCheck.ok ? 'text-sprout-strong' : 'text-danger'}`}>
            {objectiveCheck.ok ? <CheckCircle2 className="size-4" /> : <CircleAlert className="size-4" />}
            {objectiveCheck.ok
              ? `Verbo de acción: «${objectiveCheck.verb}»`
              : objectiveCheck.reason === 'vague-verb'
                ? `«${objectiveCheck.verb}» no es observable: usa un verbo de acción.`
                : objectiveCheck.reason === 'too-long'
                  ? 'Demasiado largo: una sola frase.'
                  : 'Empieza con un verbo de acción en infinitivo.'}
          </p>
        ) : null}
      </section>

      {/* N */}
      <section className="rounded-2xl border border-sky/40 bg-sky-soft/40 p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="font-display font-bold">N · Noción</span>
          <span className="text-xs text-muted">
            Markdown + directivas: escribe <kbd className="rounded border border-line bg-card px-1 font-mono">/</kbd> para insertar. Mínimo 40 palabras (200+ recomendado para SEO).
          </span>
        </div>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {DIRECTIVE_SNIPPETS.map((s) => (
            <button key={s.label} type="button" className="chip hover:border-ink" onClick={() => editor.current?.insert(s.text)}>
              + {s.label}
            </button>
          ))}
          <label className="chip cursor-pointer hover:border-ink">
            <FileUp className="size-3.5" /> Imagen / PDF / Lottie / Rive
            <input type="file" accept="image/*,application/pdf,.json,.lottie,.riv" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          <label className="chip cursor-pointer hover:border-ink">
            <FileUp className="size-3.5" /> Video
            <input type="file" accept="video/*" className="sr-only" onChange={(e) => e.target.files?.[0] && uploadVideo(e.target.files[0])} />
          </label>
          <button
            type="button"
            className="chip hover:border-ink"
            onClick={async () => {
              const html = prompt('Pega el HTML a importar:');
              if (!html) return;
              const md = await importHtml(html);
              editor.current?.insert(`\n${md}\n`);
            }}
          >
            <Wand2 className="size-3.5" /> Importar HTML
          </button>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <SourceEditor
            key={`md-${tab}-${restored}`}
            value={current.source}
            language="markdown"
            label="Noción (Markdown)"
            onChange={(v) => set({ source: v })}
            handleRef={editor}
            slashCommands={SLASH_COMMANDS}
          />
          <div className="max-h-[640px] overflow-y-auto rounded-xl border border-line bg-card p-5">
            {preview ? (
              <>
                <p className="mb-3 text-xs text-muted">
                  {preview.wordCount} palabras · {preview.readingMinutes} min de lectura
                </p>
                {preview.issues.length ? (
                  <ul className="mb-4 space-y-1 text-sm">
                    {preview.issues.map((i, n) => (
                      <li key={n} className={i.severity === 'error' ? 'text-danger' : 'text-warn'}>
                        • {i.message}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {/* HTML ya saneado por el pipeline de publicación */}
                <div className="notion" dangerouslySetInnerHTML={{ __html: preview.html }} />
              </>
            ) : (
              <p className="text-sm text-muted">La vista previa aparece mientras escribes.</p>
            )}
          </div>
        </div>
      </section>

      {/* E */}
      <section className="rounded-2xl border border-sprout/40 bg-sprout-soft/40 p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="font-display font-bold">E · Ejecución</span>
          <span className="text-xs text-muted">Edita en visual o en YAML. Las respuestas se guardan aparte y nunca llegan al estudiante.</span>
        </div>
        <PracticeEditor yaml={practiceYaml} locale={tab} onChange={setPracticeYaml} />
      </section>
    </div>
  );
}
