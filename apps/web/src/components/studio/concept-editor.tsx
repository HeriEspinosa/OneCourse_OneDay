'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  CircleAlert,
  Copy,
  FileUp,
  History,
  Image as ImageIcon,
  Save,
  Wand2,
} from 'lucide-react';
import {
  checkObjective,
  createVideoUpload,
  importHtml,
  previewNotion,
  saveConcept,
} from '@/app/actions/studio';
import { fmt, type Messages } from '@/i18n';
import { assetDirective } from '@/lib/asset-directive';
import { ConfirmDialog, Dialog } from './dialog';
import { MediaPicker } from './media-picker';
import { PracticeEditor } from './practice/practice-editor';
import { DIRECTIVE_SNIPPETS, SLASH_COMMANDS } from './practice-templates';
import { RevisionHistory } from './revision-history';
import type { SourceEditorHandle } from './source-editor';

const SourceEditor = dynamic(() => import('./source-editor'), {
  ssr: false,
  loading: () => <div className="h-[360px] animate-pulse rounded-xl bg-paper" />,
});

type Locale = 'es' | 'en';
type Translation = { title: string; slug: string; objective: string; source: string };

/** Grupos de textos de Studio que usa el editor del concepto y sus piezas (historial, práctica). */
export type ConceptEditorLabels = Pick<
  Messages['studio'],
  'concept' | 'history' | 'practice' | 'quiz' | 'sim' | 'common'
>;

export interface SiblingConcept {
  id: string;
  index: number;
  title: string;
  href: string;
}

interface Props {
  conceptId: string;
  uiLocale: Locale;
  siblings?: SiblingConcept[];
  initial: { minutes: number; translations: Record<Locale, Translation>; practiceYaml: string };
  labels: ConceptEditorLabels;
}

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

function serializeSnapshot(
  minutes: number,
  translations: Record<Locale, Translation>,
  practiceYaml: string,
): string {
  return JSON.stringify({ minutes, translations, practiceYaml });
}

export function ConceptEditor({ conceptId, uiLocale, siblings = [], initial, labels }: Props) {
  const router = useRouter();
  const t = labels.concept;
  const common = labels.common;

  const [tab, setTab] = useState<Locale>(uiLocale);
  const [minutes, setMinutes] = useState(initial.minutes);
  const [translations, setTranslations] = useState(initial.translations);
  const [practiceYaml, setPracticeYaml] = useState(initial.practiceYaml);
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    serializeSnapshot(initial.minutes, initial.translations, initial.practiceYaml),
  );
  const [saving, setSaving] = useState(false);
  const [status, showStatus] = useState<string | null>(null);
  const statusTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  /** Un mensaje nuevo cancela el borrado programado del anterior (si no, «Guardado ✓» borraría el siguiente aviso). */
  const setStatus = useCallback((message: string | null, clearAfterMs?: number) => {
    clearTimeout(statusTimer.current);
    showStatus(message);
    if (clearAfterMs) statusTimer.current = setTimeout(() => showStatus(null), clearAfterMs);
  }, []);

  const [preview, setPreview] = useState<Awaited<ReturnType<typeof previewNotion>> | null>(null);
  const [objectiveCheck, setObjectiveCheck] = useState<Awaited<
    ReturnType<typeof checkObjective>
  > | null>(null);
  const editor = useRef<SourceEditorHandle | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  // Al restaurar o copiar contenido, el editor de Markdown se vuelve a montar con el texto actualizado.
  const [restored, setRestored] = useState(0);

  // Opciones y diálogos limpios (reemplazan window.prompt y window.confirm).
  const [autoPdfText, setAutoPdfText] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pendingImage, setPendingImage] = useState<File | null>(null);
  const [imageAlt, setImageAlt] = useState('');
  const [htmlDialogOpen, setHtmlDialogOpen] = useState(false);
  const [htmlInput, setHtmlInput] = useState('');
  const [copyConfirmOpen, setCopyConfirmOpen] = useState(false);
  const [dropActive, setDropActive] = useState(false);

  const current = translations[tab];
  const otherLocale: Locale = tab === 'es' ? 'en' : 'es';
  const set = (patch: Partial<Translation>) =>
    setTranslations((all) => ({ ...all, [tab]: { ...all[tab], ...patch } }));

  const currentSnapshot = useMemo(
    () => serializeSnapshot(minutes, translations, practiceYaml),
    [minutes, translations, practiceYaml],
  );
  const dirty = currentSnapshot !== savedSnapshot;

  const source = useDebounced(current.source, 600);
  const objective = useDebounced(current.objective, 400);

  useEffect(() => {
    if (!source.trim()) return setPreview(null);
    previewNotion(source, uiLocale).then(setPreview);
  }, [source, uiLocale]);

  useEffect(() => {
    checkObjective(objective, tab).then(setObjectiveCheck);
  }, [objective, tab]);

  const save = useCallback(async () => {
    setSaving(true);
    const res = await saveConcept(conceptId, { minutes, translations, practiceYaml });
    setSaving(false);
    if (res.ok) {
      setSavedSnapshot(serializeSnapshot(minutes, translations, practiceYaml));
      setStatus(t.saved, 3000);
    } else {
      setStatus(res.error);
    }
  }, [conceptId, minutes, translations, practiceYaml, setStatus, t.saved]);

  // Atajo Ctrl/⌘+S para guardar sin soltar el teclado.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!saving) void save();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [save, saving]);

  // Avisa antes de abandonar la pestaña si hay cambios sin guardar.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const performUpload = async (file: File, alt: string) => {
    const form = new FormData();
    form.set('file', file);
    form.set('alt', alt);
    setStatus(t.uploading);
    const res = await fetch('/api/studio/upload', { method: 'POST', body: form });
    const data = (await res.json()) as { directive?: string; markdown?: string; error?: string };
    if (!res.ok || !data.directive)
      return setStatus(fmt(t.uploadFailed, { error: data.error ?? res.status }));
    editor.current?.insert(`\n${data.directive}\n`);
    if (data.markdown && autoPdfText) editor.current?.insert(`\n${data.markdown}`);
    setStatus(t.resourceAdded);
  };

  const handleFileUpload = (file: File) => {
    if (file.type.startsWith('video/')) {
      void uploadVideo(file);
      return;
    }
    if (file.type.startsWith('image/')) {
      setPendingImage(file);
      setImageAlt(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
      return;
    }
    void performUpload(file, '');
  };

  const uploadVideo = async (file: File) => {
    setStatus(t.preparingVideo);
    const res = await createVideoUpload(file.name);
    if ('error' in res) return setStatus(t.streamMissing);
    const form = new FormData();
    form.set('file', file);
    setStatus(t.uploadingVideo);
    const up = await fetch(res.uploadURL, { method: 'POST', body: form });
    if (!up.ok) return setStatus(t.videoFailed);
    editor.current?.insert(`\n::video[${file.name}]{asset="${res.assetId}"}\n`);
    setStatus(t.videoAdded);
  };

  const applyCopyFromOther = (includeNotion: boolean) => {
    const from = translations[otherLocale];
    set({
      title: from.title,
      objective: from.objective,
      ...(includeNotion ? { source: from.source } : {}),
    });
    if (includeNotion) setRestored((v) => v + 1);
  };

  const handleCopyFromOther = () => {
    if (current.source.trim()) {
      setCopyConfirmOpen(true);
    } else {
      applyCopyFromOther(true);
    }
  };

  const localeComplete = (l: Locale) => {
    const tr = translations[l];
    return Boolean(tr.title.trim() && tr.objective.trim() && tr.source.trim());
  };

  const wordCount = preview?.wordCount ?? 0;
  const wordBadge =
    wordCount >= 200
      ? { text: t.wordsRich, tone: 'bg-sprout-soft text-sprout-strong' }
      : wordCount >= 40
        ? { text: t.wordsGood, tone: 'bg-sky-soft text-sky-strong' }
        : { text: t.wordsMin, tone: 'bg-warn-soft text-warn' };

  return (
    <div className="space-y-6">
      <div className="sticky top-14 z-10 -mx-1 flex flex-wrap items-center gap-3 bg-paper/95 px-1 py-3 backdrop-blur">
        <div
          className="flex rounded-full border border-line bg-card p-1"
          role="tablist"
          aria-label={t.contentLanguage}
        >
          {(['es', 'en'] as const).map((l) => (
            <button
              key={l}
              role="tab"
              aria-selected={tab === l}
              type="button"
              onClick={() => setTab(l)}
              title={localeComplete(l) ? t.completeHint : t.incompleteHint}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold uppercase ${
                tab === l ? 'bg-ink text-paper' : 'text-muted'
              }`}
            >
              {l}
              <span
                aria-hidden
                className={`size-1.5 rounded-full ${localeComplete(l) ? 'bg-sprout' : 'bg-warn'}`}
              />
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm">
          {t.duration}
          <input
            type="number"
            min={1}
            max={60}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="input !w-20 !py-1.5"
          />{' '}
          min
        </label>

        {siblings.length > 1 ? (
          <select
            aria-label={t.jumpConcept}
            value={conceptId}
            onChange={(e) => {
              const target = siblings.find((s) => s.id === e.target.value);
              if (target && target.id !== conceptId) router.push(target.href);
            }}
            className="input !w-auto max-w-52 !py-1.5 text-xs"
          >
            {siblings.map((s) => (
              <option key={s.id} value={s.id}>
                {s.index}. {s.title}
              </option>
            ))}
          </select>
        ) : null}

        <button
          type="button"
          onClick={handleCopyFromOther}
          className="btn btn-ghost !px-3 !py-1.5 text-xs"
        >
          <Copy className="size-3.5" aria-hidden />{' '}
          {fmt(t.copyFromLocale, { locale: otherLocale.toUpperCase() })}
        </button>

        {dirty ? (
          <span className="rounded-full bg-warn-soft px-2.5 py-0.5 text-xs font-semibold text-warn">
            {t.unsaved}
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => setHistoryOpen((v) => !v)}
          className="btn btn-ghost ml-auto"
          aria-expanded={historyOpen}
        >
          <History className="size-4" aria-hidden /> {t.history}
        </button>
        <button
          type="button"
          onClick={() => void save()}
          className="btn btn-primary"
          disabled={saving}
        >
          <Save className="size-4" aria-hidden /> {saving ? t.saving : t.save}
        </button>
        {status ? (
          <span className="basis-full text-sm font-medium sm:basis-auto">{status}</span>
        ) : null}
      </div>

      {historyOpen ? (
        <RevisionHistory
          conceptId={conceptId}
          locale={tab}
          uiLocale={uiLocale}
          labels={labels.history}
          current={{ objective: current.objective, source: current.source }}
          onClose={() => setHistoryOpen(false)}
          onRestore={(revision) => {
            set(revision);
            setRestored((v) => v + 1);
            setStatus(t.restored);
          }}
        />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">{t.title}</span>
          <input
            value={current.title}
            onChange={(e) => set({ title: e.target.value })}
            className="input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">{t.slug}</span>
          <input
            value={current.slug}
            onChange={(e) => set({ slug: e.target.value })}
            className="input mt-1.5 font-mono text-sm"
            placeholder={t.slugPlaceholder}
          />
        </label>
      </div>

      {/* O */}
      <section className="rounded-2xl border border-sun/40 bg-sun-soft p-5">
        <label className="block">
          <span className="font-display font-bold">{t.objective}</span>
          <span className="ml-2 text-xs text-muted">{t.objectiveHint}</span>
          <input
            value={current.objective}
            onChange={(e) => set({ objective: e.target.value })}
            className="input mt-2"
            placeholder={t.objectivePlaceholder}
          />
        </label>
        {current.objective && objectiveCheck ? (
          <p
            className={`mt-2 flex items-center gap-1.5 text-sm ${objectiveCheck.ok ? 'text-sprout-strong' : 'text-danger'}`}
          >
            {objectiveCheck.ok ? (
              <CheckCircle2 className="size-4" />
            ) : (
              <CircleAlert className="size-4" />
            )}
            {objectiveCheck.ok
              ? fmt(t.objectiveOk, { verb: objectiveCheck.verb ?? '' })
              : objectiveCheck.reason === 'vague-verb'
                ? fmt(t.objectiveVague, { verb: objectiveCheck.verb ?? '' })
                : objectiveCheck.reason === 'too-long'
                  ? t.objectiveTooLong
                  : t.objectiveNoVerb}
          </p>
        ) : null}
      </section>

      {/* N */}
      <section
        className={`rounded-2xl border border-sky/40 bg-sky-soft/40 p-5 transition ${
          dropActive ? 'ring-2 ring-sky' : ''
        }`}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('Files')) {
            e.preventDefault();
            setDropActive(true);
          }
        }}
        onDragLeave={() => setDropActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDropActive(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFileUpload(file);
        }}
      >
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="font-display font-bold">{t.notion}</span>
          <span className="text-xs text-muted">
            {t.notionHintBefore}{' '}
            <kbd className="rounded border border-line bg-card px-1 font-mono">/</kbd>{' '}
            {t.notionHintAfter}
          </span>
          <span
            className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-semibold ${wordBadge.tone}`}
          >
            {wordCount} · {wordBadge.text}
          </span>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          {DIRECTIVE_SNIPPETS[tab].map((s) => (
            <button
              key={s.label}
              type="button"
              className="chip hover:border-ink"
              onClick={() => editor.current?.insert(s.text)}
            >
              + {s.label}
            </button>
          ))}
          <label className="chip cursor-pointer hover:border-ink">
            <FileUp className="size-3.5" aria-hidden /> {t.uploadMedia}
            <input
              type="file"
              accept="image/*,application/pdf,.json,.lottie,.riv"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
                e.target.value = '';
              }}
            />
          </label>
          <label className="chip cursor-pointer hover:border-ink">
            <FileUp className="size-3.5" aria-hidden /> {t.uploadVideo}
            <input
              type="file"
              accept="video/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadVideo(file);
                e.target.value = '';
              }}
            />
          </label>
          <button
            type="button"
            className="chip hover:border-ink"
            onClick={() => setPickerOpen(true)}
          >
            <ImageIcon className="size-3.5" aria-hidden /> {t.library}
          </button>
          <button
            type="button"
            className="chip hover:border-ink"
            onClick={() => setHtmlDialogOpen(true)}
          >
            <Wand2 className="size-3.5" aria-hidden /> {t.importHtml}
          </button>
          <label className="ml-auto flex items-center gap-1.5 text-xs text-muted">
            <input
              type="checkbox"
              checked={autoPdfText}
              onChange={(e) => setAutoPdfText(e.target.checked)}
              className="size-3.5 accent-[var(--sky)]"
            />
            {t.autoPdfText}
          </label>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <SourceEditor
            key={`md-${tab}-${restored}`}
            value={current.source}
            language="markdown"
            label={t.notionEditor}
            onChange={(v) => set({ source: v })}
            handleRef={editor}
            slashCommands={SLASH_COMMANDS[tab]}
          />
          <div className="max-h-[640px] overflow-y-auto rounded-xl border border-line bg-card p-5">
            {preview ? (
              <>
                <p className="mb-3 text-xs text-muted">
                  {fmt(t.previewStats, {
                    words: preview.wordCount,
                    minutes: preview.readingMinutes,
                  })}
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
              <p className="text-sm text-muted">{t.previewEmpty}</p>
            )}
          </div>
        </div>
      </section>

      {/* E */}
      <section className="rounded-2xl border border-sprout/40 bg-sprout-soft/40 p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="font-display font-bold">{t.execution}</span>
          <span className="text-xs text-muted">{t.executionHint}</span>
        </div>
        <PracticeEditor
          yaml={practiceYaml}
          locale={tab}
          labels={labels}
          onChange={setPracticeYaml}
        />
      </section>

      {/* Diálogos accesibles (solo se montan abiertos) */}
      <Dialog
        open={Boolean(pendingImage)}
        onClose={() => setPendingImage(null)}
        title={t.altDialogTitle}
        description={t.altDialogDesc}
        closeLabel={common.close}
      >
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const file = pendingImage;
            setPendingImage(null);
            if (file) await performUpload(file, imageAlt.trim());
          }}
        >
          <input
            value={imageAlt}
            onChange={(e) => setImageAlt(e.target.value)}
            placeholder={t.altPlaceholder}
            className="input"
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-ghost" onClick={() => setPendingImage(null)}>
              {common.cancel}
            </button>
            <button type="submit" className="btn btn-primary">
              {t.insertImage}
            </button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={htmlDialogOpen}
        onClose={() => setHtmlDialogOpen(false)}
        title={t.htmlDialogTitle}
        description={t.htmlDialogDesc}
        closeLabel={common.close}
        size="lg"
      >
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!htmlInput.trim()) return;
            const md = await importHtml(htmlInput);
            editor.current?.insert(`\n${md}\n`);
            setHtmlInput('');
            setHtmlDialogOpen(false);
          }}
        >
          <textarea
            value={htmlInput}
            onChange={(e) => setHtmlInput(e.target.value)}
            rows={8}
            placeholder={t.htmlPlaceholder}
            className="input font-mono text-xs"
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setHtmlDialogOpen(false)}
            >
              {common.cancel}
            </button>
            <button type="submit" className="btn btn-primary">
              {t.insertHtml}
            </button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={copyConfirmOpen}
        onClose={() => setCopyConfirmOpen(false)}
        onConfirm={() => {
          applyCopyFromOther(true);
          setCopyConfirmOpen(false);
        }}
        title={fmt(t.copyReplaceTitle, { locale: tab.toUpperCase() })}
        description={t.copyReplaceDesc}
        confirmLabel={t.copyConfirm}
        cancelLabel={common.cancel}
        closeLabel={common.close}
        tone="primary"
      />

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title={t.library}
        searchPlaceholder={common.search}
        emptyLabel="—"
        closeLabel={common.close}
        allLabel={common.all}
        onSelect={(asset) => {
          editor.current?.insert(`\n${assetDirective(asset)}\n`);
          setStatus(t.resourceAdded);
        }}
      />
    </div>
  );
}
