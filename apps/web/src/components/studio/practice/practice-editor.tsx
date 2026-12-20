'use client';

import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { CheckCircle2, CircleAlert, Copy, Eye, EyeOff } from 'lucide-react';
import { compilePractice, DEFAULT_SETTINGS } from '@one/practice';
import { validatePractice } from '@/app/actions/studio';
import { fmt, type Messages } from '@/i18n';
import { PRACTICE_TEMPLATES } from '../practice-templates';
import { CodeSettingsBar } from './code-settings-bar';
import {
  parseDraft,
  stringifyDraft,
  type Locale,
  type PracticeDraft,
  type QuizContent,
  type Settings,
  type SimContent,
} from './model';
import { PracticePreview } from './practice-preview';
import { QuizBuilder } from './quiz-builder';
import { SimulationBuilder } from './simulation-builder';

const SourceEditor = dynamic(() => import('../source-editor'), {
  ssr: false,
  loading: () => <div className="h-[280px] animate-pulse rounded-xl bg-paper" />,
});

/** Textos de Studio que usan el editor de práctica y sus constructores visuales. */
export type PracticeEditorLabels = Pick<Messages['studio'], 'practice' | 'quiz' | 'sim'>;

interface Props {
  yaml: string;
  /** Idioma del contenido que se edita (pestaña ES/EN). */
  locale: Locale;
  labels: PracticeEditorLabels;
  onChange: (yaml: string) => void;
}

/**
 * Editor de la Ejecución (E): modo visual para quiz y simulación, YAML para todo.
 * La fuente de verdad es el YAML; el modo visual lo lee y lo reescribe.
 */
export function PracticeEditor({ yaml, locale, labels, onChange }: Props) {
  const t = labels.practice;
  const [mode, setMode] = useState<'visual' | 'yaml'>('visual');
  const [yamlVersion, setYamlVersion] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [serverCheck, setServerCheck] = useState<Awaited<
    ReturnType<typeof validatePractice>
  > | null>(null);
  const [validating, setValidating] = useState(false);

  const parsed = useMemo(() => parseDraft(yaml), [yaml]);
  const draft = parsed.ok ? parsed.draft : null;
  const visualSupported = draft?.type === 'QUIZ' || draft?.type === 'SIMULATION';
  const showVisual = mode === 'visual' && visualSupported;

  // Validación instantánea en el navegador (el mismo compilador que publica).
  const compiled = useMemo(() => (draft ? compilePractice(draft) : null), [draft]);
  const localeEntry = compiled?.locales[locale];

  const write = (next: PracticeDraft) => onChange(stringifyDraft(next));
  const setContent = (content: Record<string, unknown>) =>
    draft && write({ ...draft, content: { ...draft.content, [locale]: content } });
  const setSettings = (patch: Settings) =>
    draft && write({ ...draft, settings: { ...draft.settings, ...patch } });
  const settings = draft ? { ...DEFAULT_SETTINGS[draft.type], ...draft.settings } : null;
  const other: Locale = locale === 'es' ? 'en' : 'es';

  const switchMode = (next: 'visual' | 'yaml') => {
    if (next === 'yaml') setYamlVersion((v) => v + 1);
    setMode(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div
          className="flex rounded-full border border-line bg-card p-1 text-sm"
          role="tablist"
          aria-label={t.mode}
        >
          {(['visual', 'yaml'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => switchMode(m)}
              className={`rounded-full px-3 py-1 font-semibold ${mode === m ? 'bg-ink text-paper' : 'text-muted'}`}
            >
              {m === 'visual' ? t.visual : t.yaml}
            </button>
          ))}
        </div>
        <div className="ml-auto flex flex-wrap gap-1.5">
          {(Object.keys(PRACTICE_TEMPLATES) as Array<keyof typeof PRACTICE_TEMPLATES>).map(
            (type) => (
              <button
                key={type}
                type="button"
                className="chip hover:border-ink"
                onClick={() => {
                  if (!yaml.trim() || confirm(t.confirmTemplate)) {
                    onChange(PRACTICE_TEMPLATES[type]);
                    setYamlVersion((v) => v + 1);
                  }
                }}
              >
                {fmt(t.template, { name: t.templates[type] })}
              </button>
            ),
          )}
        </div>
      </div>

      {mode === 'visual' && !visualSupported ? (
        <p className="rounded-xl bg-paper px-3 py-2 text-sm text-muted">
          {!draft
            ? t.pickTemplate
            : draft.type === 'CODE'
              ? t.codeInYaml
              : parsed.ok
                ? ''
                : fmt(t.invalidYaml, { error: parsed.error })}
        </p>
      ) : null}

      {showVisual && draft && settings ? (
        <div className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-line bg-card p-3 text-sm sm:grid-cols-4">
            <label className="block">
              <span className="font-semibold">
                {fmt(t.passThreshold, { n: Math.round(settings.passThreshold * 100) })}
              </span>
              <input
                type="range"
                min={0.5}
                max={1}
                step={0.05}
                value={settings.passThreshold}
                onChange={(e) => setSettings({ passThreshold: Number(e.target.value) })}
                className="mt-2 w-full accent-[var(--sprout)]"
              />
            </label>
            <label className="block">
              <span className="font-semibold">{t.attemptsPerDay}</span>
              <input
                type="number"
                min={1}
                max={50}
                className="input mt-1 !py-1.5"
                value={settings.maxAttemptsPerDay}
                onChange={(e) => setSettings({ maxAttemptsPerDay: Number(e.target.value) })}
              />
            </label>
            <label className="block">
              <span className="font-semibold">{t.cooldown}</span>
              <input
                type="number"
                min={0}
                max={3600}
                className="input mt-1 !py-1.5"
                value={settings.cooldownSec}
                onChange={(e) => setSettings({ cooldownSec: Number(e.target.value) })}
              />
            </label>
            <label className="block">
              <span className="font-semibold">{t.minTime}</span>
              <input
                type="number"
                min={0}
                max={3600}
                className="input mt-1 !py-1.5"
                value={settings.minTimeSec}
                onChange={(e) => setSettings({ minTimeSec: Number(e.target.value) })}
              />
            </label>
          </div>

          {!draft.content[locale] && draft.content[other] ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setContent(structuredClone(draft.content[other]!))}
              title={t.copyFromHint}
            >
              <Copy className="size-4" /> {fmt(t.copyFrom, { locale: other.toUpperCase() })}
            </button>
          ) : null}

          {draft.type === 'QUIZ' ? (
            <QuizBuilder
              content={(draft.content[locale] ?? { items: [] }) as unknown as QuizContent}
              locale={locale}
              labels={labels.quiz}
              onChange={(c) => setContent(c as unknown as Record<string, unknown>)}
            />
          ) : (
            <SimulationBuilder
              content={(draft.content[locale] ?? { start: '', nodes: {} }) as unknown as SimContent}
              threshold={settings.passThreshold}
              labels={labels.sim}
              onChange={(c) => setContent(c as unknown as Record<string, unknown>)}
            />
          )}
        </div>
      ) : null}

      {draft?.type === 'CODE' ? (
        <CodeSettingsBar
          draft={draft}
          locale={locale}
          labels={t}
          onChange={(next) => {
            write(next);
            setYamlVersion((v) => v + 1);
          }}
        />
      ) : null}

      {mode === 'yaml' ? (
        <SourceEditor
          key={`yaml-${yamlVersion}`}
          value={yaml}
          language="yaml"
          label={t.yamlEditor}
          onChange={onChange}
          minHeight="280px"
        />
      ) : null}

      {/* Validación en vivo + vista del estudiante */}
      {draft ? (
        <div className="space-y-3">
          {compiled && compiled.issues.length ? (
            <ul className="space-y-1 rounded-xl bg-danger-soft p-3 text-sm text-danger">
              {compiled.issues.map((issue, i) => (
                <li key={i} className="flex gap-1.5">
                  <CircleAlert className="mt-0.5 size-4 shrink-0" /> {issue}
                </li>
              ))}
            </ul>
          ) : compiled ? (
            <p className="flex items-center gap-1.5 text-sm text-sprout-strong">
              <CheckCircle2 className="size-4" />{' '}
              {fmt(t.valid, { locales: Object.keys(compiled.locales).join(', ') || '—' })}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {(draft.type === 'QUIZ' || draft.type === 'SIMULATION') && localeEntry ? (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowPreview((v) => !v)}
              >
                {showPreview ? <EyeOff className="size-4" /> : <Eye className="size-4" />}{' '}
                {showPreview ? t.hidePreview : t.showPreview}
              </button>
            ) : null}
            {draft.type === 'CODE' ? (
              <button
                type="button"
                className="btn btn-ghost"
                disabled={validating}
                onClick={async () => {
                  setValidating(true);
                  setServerCheck(await validatePractice(yaml));
                  setValidating(false);
                }}
              >
                {validating ? t.runningReference : t.checkReference}
              </button>
            ) : null}
            {serverCheck ? (
              <span
                className={`self-center text-sm ${serverCheck.ok ? 'text-sprout-strong' : 'text-danger'}`}
              >
                {serverCheck.ok ? t.referenceOk : serverCheck.issues.join(' · ')}
              </span>
            ) : null}
          </div>

          {showPreview && localeEntry && (draft.type === 'QUIZ' || draft.type === 'SIMULATION') ? (
            <PracticePreview
              key={yaml.length}
              entry={localeEntry}
              locale={locale}
              title={fmt(t.studentView, { locale: locale.toUpperCase() })}
              anotherVariant={t.anotherVariant}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
