'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { Check, EyeOff, FlaskConical, RotateCcw, ShieldAlert, X } from 'lucide-react';
import type { CodeResult, CodeView } from '@one/practice';
import {
  isCompiledLanguage,
  runHtmlChecks,
  sameOutput,
  type HtmlCheckFailure,
  type HtmlCheckResult,
} from '@one/practice/browser';
import type { Messages } from '@/i18n';
import { runInBrowser, type BrowserRunResult } from './browser-runner';
import { BlockMd } from './inline-md';

const CodeEditor = dynamic(() => import('./code-editor'), { ssr: false });

interface Props {
  view: CodeView;
  storageKey: string;
  strict: boolean;
  labels: Messages['practice'];
  result?: CodeResult;
  busy: boolean;
  integrity: { onPaste: (chars: number) => void; onKey: () => void };
  onSubmit: (code: string) => void;
  /**
   * Rust, Go y C# no se ejecutan en el navegador: «Probar» los envía al servidor.
   * Devuelve null si la petición falla (el panel ya muestra el error).
   */
  onRunServer?: (code: string) => Promise<BrowserRunResult | null>;
}

const show = (v: unknown) => JSON.stringify(v);

function describeFailure(f: HtmlCheckFailure, t: Messages['practice']['htmlFailure']): string {
  switch (f.code) {
    case 'count':
      return t.count.replace('{found}', String(f.found));
    case 'missing':
      return t.missing;
    case 'text':
      return t.text.replace('{value}', f.value);
    case 'attr':
      return f.value === null
        ? t.attrMissing.replace('{name}', f.name)
        : t.attr.replace('{name}', f.name).replace('{value}', f.value);
    case 'css-missing':
      return t.cssMissing.replace('{property}', f.property).replace('{selector}', f.selector);
    case 'css-value':
      return t.cssValue.replace('{property}', f.property).replace('{value}', f.value);
    case 'selector':
      return t.selector;
  }
}

export function CodePlayer({
  view,
  storageKey,
  strict,
  labels,
  result,
  busy,
  integrity,
  onSubmit,
  onRunServer,
}: Props) {
  const [code, setCode] = useState(view.starter);
  const [loaded, setLoaded] = useState(false);
  const [local, setLocal] = useState<BrowserRunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [pasteBlocked, setPasteBlocked] = useState(false);
  const isHtml = view.language === 'html';
  // HTML: la vista previa y los requisitos visibles se actualizan solos mientras escribes.
  const [page, setPage] = useState<{ html: string; checks: HtmlCheckResult[] } | null>(null);

  useEffect(() => {
    if (!isHtml || !loaded) return;
    const timer = setTimeout(() => {
      // DOMParser analiza sin ejecutar scripts; la vista previa va en un iframe sin permisos.
      const doc = new DOMParser().parseFromString(code, 'text/html');
      setPage({ html: code, checks: runHtmlChecks(doc, view.html?.checks ?? []) });
    }, 350);
    return () => clearTimeout(timer);
  }, [isHtml, loaded, code, view.html]);

  // Recupera el borrador del estudiante (solo en su navegador).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setCode(saved);
    } catch {
      // sin almacenamiento local: se empieza desde el código inicial
    }
    setLoaded(true);
  }, [storageKey]);

  const update = (value: string) => {
    setCode(value);
    try {
      localStorage.setItem(storageKey, value);
    } catch {
      // ignorado
    }
  };

  const runVisible = async () => {
    if (view.language === 'html') return;
    setRunning(true);
    if (isCompiledLanguage(view.language)) {
      const remote = onRunServer ? await onRunServer(code) : null;
      if (remote) setLocal(remote);
      setRunning(false);
      return;
    }
    setLocal(
      await runInBrowser({
        language: view.language,
        code,
        entry: view.entry,
        cases: view.visibleTests.map((t) => ({ args: t.args })),
        timeoutMs: view.timeoutMs,
        sql: view.sql,
      }),
    );
    setRunning(false);
  };

  return (
    <div className="space-y-5">
      <div className="text-ink-soft">
        <BlockMd text={view.instructions} />
      </div>

      {view.sql ? (
        <details className="rounded-xl border border-line bg-paper p-3 text-sm" open>
          <summary className="cursor-pointer font-semibold">{labels.sqlSchema}</summary>
          <pre className="mt-2 overflow-x-auto font-mono text-xs leading-relaxed text-ink-soft">
            {view.sql.schema.trim()}
          </pre>
          {!view.sql.orderMatters ? (
            <p className="mt-2 text-xs text-muted">{labels.sqlOrderFree}</p>
          ) : null}
        </details>
      ) : null}

      {strict ? (
        <p className="inline-flex items-center gap-2 rounded-full bg-warn-soft px-3 py-1 text-xs font-semibold text-warn">
          <ShieldAlert className="size-4" aria-hidden /> {labels.strictMode}
        </p>
      ) : null}

      {loaded ? (
        <CodeEditor
          value={code}
          language={view.language}
          strict={strict}
          label={view.title ?? view.entry}
          onChange={update}
          onKey={integrity.onKey}
          onPaste={(chars, blocked) => {
            integrity.onPaste(chars);
            if (blocked) setPasteBlocked(true);
          }}
        />
      ) : (
        <div className="grid h-56 place-items-center rounded-2xl border border-line bg-card text-sm text-muted">
          {labels.loadingEditor}
        </div>
      )}
      {pasteBlocked ? <p className="text-sm text-warn">{labels.pasteBlocked}</p> : null}

      {isHtml ? (
        <section className="space-y-3">
          <div className="overflow-hidden rounded-2xl border border-line-strong">
            <p className="border-b border-line bg-paper px-3 py-1.5 text-xs font-semibold text-muted">
              {labels.htmlPreview}
            </p>
            <iframe
              title={labels.htmlPreviewTitle}
              sandbox=""
              referrerPolicy="no-referrer"
              srcDoc={page?.html ?? ''}
              className="block h-72 w-full bg-white"
            />
          </div>
          <h4 className="font-display font-bold">{labels.htmlChecks}</h4>
          <ul className="grid gap-2" aria-live="polite">
            {(view.html?.checks ?? []).map((check, i) => {
              const state = (result?.checks ?? page?.checks)?.[i];
              const ok = Boolean(state?.ok);
              return (
                <li
                  key={i}
                  className={`rounded-xl border px-4 py-2.5 text-sm ${ok ? 'border-sprout/40 bg-sprout-soft/60' : 'border-line bg-card'}`}
                >
                  <p className="flex items-center gap-2 font-semibold">
                    {ok ? (
                      <Check className="size-4 shrink-0 text-sprout-strong" aria-hidden />
                    ) : (
                      <X className="size-4 shrink-0 text-muted" aria-hidden />
                    )}
                    {check.name}
                  </p>
                  {state?.failure ? (
                    <p className="mt-0.5 pl-6 text-xs text-ink-soft">
                      {describeFailure(state.failure, labels.htmlFailure)}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {!isHtml ? (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={runVisible}
            disabled={running || busy || Boolean(result)}
          >
            <FlaskConical className="size-4" aria-hidden />
            {running ? labels.running : labels.runTests}
          </button>
        ) : null}
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onSubmit(code)}
          disabled={busy || Boolean(result) || !code.trim()}
        >
          {busy ? labels.grading : labels.submitCode}
        </button>
        <button
          type="button"
          className="btn ml-auto text-sm text-muted hover:text-ink"
          onClick={() => update(view.starter)}
          disabled={busy}
        >
          <RotateCcw className="size-4" aria-hidden /> {labels.resetCode}
        </button>
      </div>

      {/* Tests visibles: resultado local (rápido) o del servidor (oficial) */}
      {!isHtml && (result || local) && (
        <section aria-live="polite" className="space-y-3">
          {result?.compileError || (!result && local?.compileError) ? (
            <div className="rounded-xl border border-danger/40 bg-danger-soft p-4 text-sm">
              <p className="font-semibold text-danger">{labels.compileError}</p>
              <pre className="mt-2 overflow-x-auto font-mono text-xs text-ink">
                {result?.compileError ?? local?.compileError}
              </pre>
            </div>
          ) : null}
          <h4 className="font-display font-bold">{labels.visibleTests}</h4>
          <ul className="grid gap-2">
            {view.visibleTests.map((test, i) => {
              const official = result?.visible[i];
              const mine = local?.cases[i];
              const ok = official
                ? official.ok
                : mine?.ok
                  ? sameOutput(view, mine.value, test.expected)
                  : false;
              const actual = official
                ? (official.error ?? show(official.actual))
                : mine
                  ? mine.ok
                    ? show(mine.value)
                    : mine.error
                  : '';
              return (
                <li
                  key={i}
                  className={`rounded-xl border px-4 py-3 text-sm ${ok ? 'border-sprout/40 bg-sprout-soft/60' : 'border-danger/30 bg-danger-soft/50'}`}
                >
                  <p className="flex items-center gap-2 font-semibold">
                    {ok ? (
                      <Check className="size-4 text-sprout-strong" aria-hidden />
                    ) : (
                      <X className="size-4 text-danger" aria-hidden />
                    )}
                    {test.name ??
                      (view.language === 'sql'
                        ? `#${i + 1}`
                        : `${view.entry}(${test.args.map(show).join(', ')})`)}
                  </p>
                  {!ok ? (
                    <p className="mt-1 font-mono text-xs text-ink-soft">
                      {labels.expected}: {show(test.expected)} · {labels.got}: {actual}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {result ? (
        <section className="rounded-2xl border border-line bg-paper p-4 text-sm">
          <p className="flex items-center gap-2 font-display font-bold">
            <EyeOff className="size-4" aria-hidden />{' '}
            {isHtml ? labels.htmlHiddenTitle : labels.hiddenTests}
          </p>
          <p className="mt-1 text-ink-soft">
            {(isHtml ? labels.htmlHiddenPassed : labels.hiddenPassed)
              .replace('{passed}', String(result.hidden.passed))
              .replace('{total}', String(result.hidden.total))}
          </p>
          {result.hidden.firstFailure?.check ? (
            <p className="mt-3 text-sm">
              {labels.htmlHiddenHint}: <strong>{result.hidden.firstFailure.check}</strong>
            </p>
          ) : result.hidden.firstFailure ? (
            <div className="mt-3 font-mono text-xs">
              <p>
                {labels.hiddenFirstFailure}:{' '}
                {view.language === 'sql'
                  ? labels.sqlHiddenDataset
                  : result.hidden.firstFailure.args.map(show).join(', ')}
              </p>
              <p className="mt-1 text-muted">
                {labels.yourOutput}:{' '}
                {result.hidden.firstFailure.error ?? show(result.hidden.firstFailure.actual)}
              </p>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
