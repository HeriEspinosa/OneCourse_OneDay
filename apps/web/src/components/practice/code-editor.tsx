'use client';

import { useEffect, useRef } from 'react';
import type { EditorView } from '@codemirror/view';
import type { CodeLanguage } from '@one/practice';
import { isCompiledLanguage } from '@one/practice/browser';

interface Props {
  value: string;
  language: CodeLanguage;
  strict: boolean;
  label: string;
  onChange: (value: string) => void;
  onPaste: (chars: number, blocked: boolean) => void;
  onKey: () => void;
}

/** CodeMirror 6 cargado bajo demanda: no pesa en las páginas que no tienen ejercicio de código. */
export default function CodeEditor({
  value,
  language,
  strict,
  label,
  onChange,
  onPaste,
  onKey,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onChange, onPaste, onKey });
  handlers.current = { onChange, onPaste, onKey };

  useEffect(() => {
    let view: EditorView | undefined;
    let cancelled = false;

    (async () => {
      const [{ basicSetup }, { EditorView: View, keymap }, { indentWithTab }, lang, { oneDark }] =
        await Promise.all([
          import('codemirror'),
          import('@codemirror/view'),
          import('@codemirror/commands'),
          // Rust, Go y C#: texto sin resaltado hasta incorporar sus modos de lenguaje.
          isCompiledLanguage(language)
            ? Promise.resolve([])
            : language === 'python'
              ? import('@codemirror/lang-python').then((m) => m.python())
              : language === 'sql'
                ? import('@codemirror/lang-sql').then((m) => m.sql({ dialect: m.PostgreSQL }))
                : language === 'html'
                  ? import('@codemirror/lang-html').then((m) => m.html())
                  : import('@codemirror/lang-javascript').then((m) =>
                      m.javascript({ typescript: language === 'typescript' }),
                    ),
          import('@codemirror/theme-one-dark'),
        ]);
      if (cancelled || !host.current) return;
      const dark =
        document.documentElement.dataset.theme === 'dark' ||
        (!document.documentElement.dataset.theme &&
          matchMedia('(prefers-color-scheme: dark)').matches);

      view = new View({
        doc: value,
        parent: host.current,
        extensions: [
          basicSetup,
          keymap.of([indentWithTab]),
          lang,
          // En HTML las líneas de texto son largas: mejor ajustarlas que desplazar en horizontal.
          ...(language === 'html' ? [View.lineWrapping] : []),
          ...(dark ? [oneDark] : []),
          View.contentAttributes.of({ 'aria-label': label }),
          View.theme({
            '&': { fontSize: '14px', borderRadius: '14px', minHeight: '220px' },
            '.cm-scroller': {
              fontFamily: 'var(--font-mono), ui-monospace, monospace',
              lineHeight: '1.6',
            },
            '.cm-gutters': { borderRight: '1px solid var(--line)' },
          }),
          View.updateListener.of((update) => {
            if (update.docChanged) handlers.current.onChange(update.state.doc.toString());
          }),
          View.domEventHandlers({
            paste: (event) => {
              const chars = event.clipboardData?.getData('text').length ?? 0;
              handlers.current.onPaste(chars, strict);
              if (strict) {
                event.preventDefault();
                return true;
              }
              return false;
            },
            drop: (event) => {
              if (strict) {
                event.preventDefault();
                return true;
              }
              return false;
            },
            keydown: () => {
              handlers.current.onKey();
              return false;
            },
          }),
        ],
      });
    })();

    return () => {
      cancelled = true;
      view?.destroy();
    };
    // El documento inicial solo se fija al montar; los cambios fluyen por onChange.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, strict]);

  return (
    <div
      ref={host}
      className="overflow-hidden rounded-2xl border border-line-strong bg-card [&_.cm-editor]:outline-none"
    />
  );
}
