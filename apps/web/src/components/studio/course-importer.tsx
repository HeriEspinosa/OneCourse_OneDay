'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  CircleAlert,
  Download,
  FileCode2,
  FileText,
  FolderUp,
  Rocket,
  TriangleAlert,
  Upload,
} from 'lucide-react';
import type { Locale } from '@one/core';
import type {
  ImportCourseCommitItem,
  ImportCoursePreviewItem,
} from '@/app/api/studio/import/route';
import { fmt, type Messages } from '@/i18n';
import { routes } from '@/lib/routes';
import { useToast } from './toast';
import { Field, Panel } from './ui';

type Mode = 'folder' | 'package' | 'documents';
type ConflictMode = 'error' | 'overwrite' | 'copy';

interface Props {
  locale: Locale;
  labels: Messages['studio']['import'];
  levels: Messages['course']['level'];
  common: Messages['studio']['common'];
}

interface TextFile {
  path: string;
  content: string;
}

const ALLOWED_FOLDER_EXT = /\.(ya?ml|md|markdown|json)$/i;

/**
 * Importador de cursos desde Studio en tres modos:
 * 1) Carpeta nativa (`content/`), 2) Paquete único YAML/JSON, 3) Borrador rápido desde .md/.pdf.
 */
export function CourseImporter({ locale, labels: t, levels, common }: Props) {
  const router = useRouter();
  const { notify } = useToast();
  const [mode, setMode] = useState<Mode>('folder');

  // Carpeta
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [folderFiles, setFolderFiles] = useState<TextFile[]>([]);

  // Paquete único
  const [pkgFormat, setPkgFormat] = useState<'yaml' | 'json'>('yaml');
  const [pkgText, setPkgText] = useState('');

  // Comunes (carpeta y paquete)
  const [onConflict, setOnConflict] = useState<ConflictMode>('error');
  const [publishAfter, setPublishAfter] = useState(false);
  const [busy, setBusy] = useState(false);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [preview, setPreview] = useState<ImportCoursePreviewItem[] | null>(null);
  const [results, setResults] = useState<ImportCourseCommitItem[] | null>(null);

  // Documentos (.md / .pdf)
  const [docTitle, setDocTitle] = useState('');
  const [docLevel, setDocLevel] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('BEGINNER');
  const [docLocale, setDocLocale] = useState<Locale>(locale);
  const [docFiles, setDocFiles] = useState<File[]>([]);
  const [docError, setDocError] = useState<string | null>(null);

  // Asigna `webkitdirectory` mediante ref para mantener tipado estricto de React sin @ts-ignore.
  useEffect(() => {
    const el = folderInputRef.current;
    if (el) {
      el.setAttribute('webkitdirectory', '');
      el.setAttribute('directory', '');
    }
  }, [mode]);

  const readFolderSelection = async (fileList: FileList | null) => {
    if (!fileList) return;
    const picked: TextFile[] = [];
    for (const file of Array.from(fileList)) {
      const rel = file.webkitRelativePath || file.name;
      if (!ALLOWED_FOLDER_EXT.test(rel)) continue;
      picked.push({ path: rel, content: await file.text() });
    }
    setFolderFiles(picked);
    setPreview(null);
    setResults(null);
    setParseErrors([]);
  };

  const readPackageFile = async (file: File | undefined) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    setPkgFormat(lower.endsWith('.json') ? 'json' : 'yaml');
    setPkgText(await file.text());
    setPreview(null);
    setResults(null);
    setParseErrors([]);
  };

  const callImportApi = async (action: 'preview' | 'commit') => {
    setBusy(true);
    setParseErrors([]);
    if (action === 'preview') setResults(null);
    try {
      const res = await fetch('/api/studio/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: mode === 'folder' ? 'folder' : 'package',
          action,
          locale,
          onConflict,
          publish: publishAfter,
          files: mode === 'folder' ? folderFiles : undefined,
          text: mode === 'package' ? pkgText : undefined,
          format: mode === 'package' ? pkgFormat : undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        details?: string[];
        parseErrors?: string[];
        items?: ImportCoursePreviewItem[];
        results?: ImportCourseCommitItem[];
      };
      if (!res.ok) {
        setParseErrors(data.details ?? [data.error ?? common.error]);
        notify(common.error, 'error');
        return;
      }
      setParseErrors(data.parseErrors ?? []);
      if (action === 'preview') {
        setPreview(data.items ?? []);
      } else {
        setResults(data.results ?? []);
        const okCount = (data.results ?? []).filter((r) => r.ok).length;
        if (okCount > 0) notify(fmt(t.importedCount, { n: okCount }), 'ok');
      }
    } finally {
      setBusy(false);
    }
  };

  const submitDocuments = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docFiles.length) return;
    setBusy(true);
    setDocError(null);
    try {
      const form = new FormData();
      form.set('title', docTitle.trim());
      form.set('level', docLevel);
      form.set('locale', docLocale);
      for (const file of docFiles) form.append('files', file);
      const res = await fetch('/api/studio/import/documents', { method: 'POST', body: form });
      const data = (await res.json()) as { id?: string; error?: string; file?: string };
      if (!res.ok || !data.id) {
        setDocError(data.file ? `${data.error}: ${data.file}` : (data.error ?? common.error));
        return;
      }
      notify(t.docsCreated, 'ok');
      router.push(routes.studio(locale, 'courses', data.id));
    } finally {
      setBusy(false);
    }
  };

  const tabs: Array<{ id: Mode; label: string; icon: typeof FolderUp }> = [
    { id: 'folder', label: t.tabs.folder, icon: FolderUp },
    { id: 'package', label: t.tabs.package, icon: FileCode2 },
    { id: 'documents', label: t.tabs.documents, icon: FileText },
  ];

  const canRunStructured = mode === 'folder' ? folderFiles.length > 0 : pkgText.trim().length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t.modeLabel}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setMode(tab.id);
                setPreview(null);
                setResults(null);
                setParseErrors([]);
              }}
              className={`btn ${active ? 'btn-primary' : 'btn-ghost'}`}
            >
              <Icon className="size-4" aria-hidden /> {tab.label}
            </button>
          );
        })}
      </div>

      {mode === 'folder' ? (
        <Panel title={t.folderTitle} description={t.folderDesc}>
          <div className="space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-line-strong bg-paper/70 px-6 py-8 text-center transition hover:border-ink">
              <FolderUp className="size-8 text-sun-strong" aria-hidden />
              <span className="mt-2 font-display font-bold">{t.folderPick}</span>
              <span className="mt-1 text-xs text-muted">{t.folderHint}</span>
              <input
                ref={folderInputRef}
                type="file"
                multiple
                className="sr-only"
                onChange={(e) => void readFolderSelection(e.target.files)}
              />
            </label>
            {folderFiles.length ? (
              <p className="text-sm font-medium text-sprout-strong">
                {fmt(t.filesLoaded, { n: folderFiles.length })}
              </p>
            ) : null}
          </div>
        </Panel>
      ) : null}

      {mode === 'package' ? (
        <Panel
          title={t.packageTitle}
          description={t.packageDesc}
          actions={
            <>
              <a
                href="/api/studio/import/template?format=yaml"
                download
                className="btn btn-ghost !py-1.5 text-sm"
              >
                <Download className="size-4" aria-hidden /> {t.downloadYaml}
              </a>
              <a
                href="/api/studio/import/template?format=json"
                download
                className="btn btn-ghost !py-1.5 text-sm"
              >
                <Download className="size-4" aria-hidden /> {t.downloadJson}
              </a>
            </>
          }
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="btn btn-ghost cursor-pointer !py-2 text-sm">
                <Upload className="size-4" aria-hidden /> {t.pickPackageFile}
                <input
                  type="file"
                  accept=".yaml,.yml,.json,application/json,text/yaml"
                  className="sr-only"
                  onChange={(e) => void readPackageFile(e.target.files?.[0])}
                />
              </label>
              <div className="flex items-center gap-2 text-sm">
                <span className="font-semibold">{t.format}:</span>
                {(['yaml', 'json'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setPkgFormat(f)}
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                      pkgFormat === f
                        ? 'bg-ink text-paper'
                        : 'border border-line bg-paper text-muted'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <Field label={t.packageContent}>
              <textarea
                value={pkgText}
                onChange={(e) => {
                  setPkgText(e.target.value);
                  setPreview(null);
                  setResults(null);
                }}
                rows={12}
                placeholder={t.packagePlaceholder}
                className="input font-mono text-xs"
              />
            </Field>
          </div>
        </Panel>
      ) : null}

      {mode !== 'documents' ? (
        <Panel title={t.optionsTitle}>
          <div className="flex flex-wrap items-end gap-4">
            <Field label={t.conflictLabel} className="min-w-60">
              <select
                value={onConflict}
                onChange={(e) => setOnConflict(e.target.value as ConflictMode)}
                className="input text-sm"
              >
                <option value="error">{t.conflictError}</option>
                <option value="overwrite">{t.conflictOverwrite}</option>
                <option value="copy">{t.conflictCopy}</option>
              </select>
            </Field>
            <label className="flex items-center gap-2 pb-2.5 text-sm font-medium">
              <input
                type="checkbox"
                checked={publishAfter}
                onChange={(e) => setPublishAfter(e.target.checked)}
                className="size-4 accent-[var(--sprout)]"
              />
              {t.publishOption}
            </label>
            <div className="ml-auto flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!canRunStructured || busy}
                onClick={() => void callImportApi('preview')}
                className="btn btn-ghost"
              >
                {t.previewButton}
              </button>
              <button
                type="button"
                disabled={!canRunStructured || busy}
                onClick={() => void callImportApi('commit')}
                className="btn btn-sun"
              >
                <Rocket className="size-4" aria-hidden /> {busy ? t.importing : t.importButton}
              </button>
            </div>
          </div>

          {parseErrors.length ? (
            <ul className="mt-4 space-y-1 rounded-xl border border-danger/30 bg-danger-soft p-3 text-sm text-danger">
              {parseErrors.map((err, i) => (
                <li key={i} className="flex gap-2">
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>{err}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {preview ? (
            <div className="mt-5 overflow-x-auto">
              <p className="mb-2 text-sm font-bold">{t.previewHeading}</p>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs uppercase text-muted">
                    <th className="py-2 pr-3">{t.colCourse}</th>
                    <th className="py-2 pr-3">{t.colLangs}</th>
                    <th className="py-2 pr-3">{t.colConcepts}</th>
                    <th className="py-2 pr-3">{t.colMinutes}</th>
                    <th className="py-2">{t.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {preview.map((item) => (
                    <tr key={`${item.key}-${item.index}`}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold">{item.title}</p>
                        <p className="font-mono text-xs text-muted">{item.key}</p>
                      </td>
                      <td className="py-2.5 pr-3 font-semibold uppercase">
                        {item.locales.join(' · ') || '—'}
                      </td>
                      <td className="py-2.5 pr-3">{item.concepts}</td>
                      <td className="py-2.5 pr-3">{item.minutes} min</td>
                      <td className="py-2.5">
                        {item.errors.length ? (
                          <ul className="space-y-0.5 text-xs text-danger">
                            {item.errors.map((e, idx) => (
                              <li key={idx}>• {e}</li>
                            ))}
                          </ul>
                        ) : item.missingTerms.length ? (
                          <p className="text-xs font-semibold text-danger">
                            {fmt(t.missingTerms, { terms: item.missingTerms.join(', ') })}
                          </p>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-sprout-strong">
                            <CheckCircle2 className="size-3.5" aria-hidden />
                            {item.exists ? t.existsNote : t.readyNote}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {results ? (
            <div className="mt-5 space-y-2">
              <p className="text-sm font-bold">{t.resultsHeading}</p>
              {results.map((r, i) => (
                <div
                  key={`${r.key}-${i}`}
                  className={`rounded-xl border p-3 text-sm ${
                    r.ok
                      ? 'border-sprout/40 bg-sprout-soft/50'
                      : 'border-danger/30 bg-danger-soft/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold">{r.key}</span>
                    {r.ok && r.courseId ? (
                      <Link
                        href={routes.studio(locale, 'courses', r.courseId)}
                        className="ml-auto font-semibold text-sky-strong hover:underline"
                      >
                        {t.openCourse} →
                      </Link>
                    ) : null}
                  </div>
                  {r.conflict ? (
                    <p className="mt-1 text-xs text-danger">{t.conflictSkipped}</p>
                  ) : null}
                  {r.missingTerms.length ? (
                    <p className="mt-1 text-xs text-danger">
                      {fmt(t.missingTerms, { terms: r.missingTerms.join(', ') })}
                    </p>
                  ) : null}
                  {r.errors.map((e, idx) => (
                    <p key={idx} className="mt-1 text-xs text-danger">
                      • {e}
                    </p>
                  ))}
                  {r.warnings.map((w, idx) => (
                    <p key={idx} className="mt-1 flex items-center gap-1 text-xs text-warn">
                      <TriangleAlert className="size-3.5 shrink-0" aria-hidden /> {w}
                    </p>
                  ))}
                  {r.published ? (
                    <p className="mt-1 text-xs font-semibold text-sprout-strong">{t.publishedOk}</p>
                  ) : null}
                  {r.publishErrors?.length ? (
                    <div className="mt-1 text-xs text-warn">
                      <p className="font-semibold">{t.savedNotPublished}</p>
                      <ul className="mt-0.5 space-y-0.5">
                        {r.publishErrors.map((pe, idx) => (
                          <li key={idx}>• {pe}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}
        </Panel>
      ) : (
        <Panel title={t.docsTitle} description={t.docsDesc}>
          <form onSubmit={(e) => void submitDocuments(e)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label={t.docCourseTitle} className="sm:col-span-2">
                <input
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  required
                  minLength={3}
                  className="input"
                  placeholder={t.docCoursePlaceholder}
                />
              </Field>
              <Field label={t.docLevel}>
                <select
                  value={docLevel}
                  onChange={(e) =>
                    setDocLevel(e.target.value as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED')
                  }
                  className="input"
                >
                  {(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {levels[lvl]}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label={t.docLocale}>
              <select
                value={docLocale}
                onChange={(e) => setDocLocale(e.target.value as Locale)}
                className="input !w-auto"
              >
                <option value="es">Español (es)</option>
                <option value="en">English (en)</option>
              </select>
            </Field>
            <Field label={t.docFiles} hint={t.docFilesHint}>
              <input
                type="file"
                multiple
                accept=".md,.markdown,application/pdf,text/markdown"
                onChange={(e) => setDocFiles(Array.from(e.target.files ?? []).slice(0, 8))}
                className="input"
                required
              />
            </Field>
            {docFiles.length ? (
              <ul className="space-y-1 text-xs text-muted">
                {docFiles.map((f, i) => (
                  <li key={`${f.name}-${i}`}>
                    {i + 1}. {f.name} ({Math.max(1, Math.round(f.size / 1024))} KB)
                  </li>
                ))}
              </ul>
            ) : null}
            {docError ? <p className="text-sm font-semibold text-danger">{docError}</p> : null}
            <button
              type="submit"
              disabled={busy || !docFiles.length || docTitle.trim().length < 3}
              className="btn btn-sun"
            >
              <Upload className="size-4" aria-hidden /> {busy ? t.importing : t.docsSubmit}
            </button>
          </form>
        </Panel>
      )}
    </div>
  );
}
