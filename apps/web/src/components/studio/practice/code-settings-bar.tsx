'use client';

import type { Messages } from '@/i18n';
import type { Locale, PracticeDraft } from './model';

const CODE_LANGUAGES = [
  'javascript',
  'typescript',
  'python',
  'sql',
  'html',
  'rust',
  'go',
  'csharp',
] as const;

interface Props {
  draft: PracticeDraft;
  locale: Locale;
  labels: Messages['studio']['practice'];
  onChange: (next: PracticeDraft) => void;
}

/**
 * Barra de ajustes rápidos para ejercicios de código, SQL y HTML/CSS.
 * Sincroniza lenguaje, modo estricto, título e instrucciones directamente con el borrador YAML.
 */
export function CodeSettingsBar({ draft, locale, labels: t, onChange }: Props) {
  const shared = draft.shared ?? {};
  const language = typeof shared.language === 'string' ? shared.language : 'javascript';
  const strictMode = Boolean(draft.settings?.strictMode);
  const content = (draft.content[locale] ?? {}) as { title?: string; instructions?: string };

  const setShared = (patch: Record<string, unknown>) =>
    onChange({ ...draft, shared: { ...shared, ...patch } });

  const setLocaleContent = (patch: Record<string, unknown>) =>
    onChange({
      ...draft,
      content: { ...draft.content, [locale]: { ...content, ...patch } },
    });

  return (
    <div className="space-y-3 rounded-xl border border-line bg-card p-3.5 text-sm">
      <div className="flex flex-wrap items-end gap-4">
        <label className="block">
          <span className="font-semibold">{t.codeLanguage}</span>
          <select
            value={language}
            onChange={(e) => setShared({ language: e.target.value })}
            className="input mt-1 !w-auto !py-1.5 text-sm"
          >
            {CODE_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </label>

        <label className="min-w-52 flex-1">
          <span className="font-semibold">
            {t.codeTitle} ({locale.toUpperCase()})
          </span>
          <input
            value={content.title ?? ''}
            onChange={(e) => setLocaleContent({ title: e.target.value })}
            className="input mt-1 !py-1.5 text-sm"
          />
        </label>

        <label className="flex items-center gap-2 pb-2 font-medium">
          <input
            type="checkbox"
            checked={strictMode}
            onChange={(e) =>
              onChange({ ...draft, settings: { ...draft.settings, strictMode: e.target.checked } })
            }
            className="size-4 accent-[var(--sprout)]"
          />
          {t.strictMode}
        </label>
      </div>

      <label className="block">
        <span className="font-semibold">
          {t.codeInstructions} ({locale.toUpperCase()})
        </span>
        <textarea
          rows={2}
          value={content.instructions ?? ''}
          onChange={(e) => setLocaleContent({ instructions: e.target.value })}
          className="input mt-1 text-sm"
        />
      </label>
    </div>
  );
}
