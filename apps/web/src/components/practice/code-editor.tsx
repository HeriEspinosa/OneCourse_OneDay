'use client';

import { useEffect, useRef } from 'react';
import type { Extension } from '@codemirror/state';
import type { EditorView } from '@codemirror/view';
import type { CodeLanguage } from '@one/practice';

interface Props {
  value: string;
  language: CodeLanguage;
  strict: boolean;
  label: string;
  onChange: (value: string) => void;
  onPaste: (chars: number, blocked: boolean) => void;
  onKey: () => void;
}

/**
 * Carga bajo demanda el modo de resaltado del lenguaje del ejercicio.
 * C# no tiene paquete oficial de CodeMirror 6: se usa el modo clásico `clike` a través de StreamLanguage.
 */
async function loadLanguage(language: CodeLanguage): Promise<Extension> {
  switch (language) {
    case 'python':
      return import('@codemirror/lang-python').then((m) => m.python());
    case 'sql':
      return import('@codemirror/lang-sql').then((m) => m.sql({ dialect: m.PostgreSQL }));
    case 'html':
      return import('@codemirror/lang-html').then((m) => m.html());
    case 'rust':
      return import('@codemirror/lang-rust').then((m) => m.rust());
    case 'go':
      return import('@codemirror/lang-go').then((m) => m.go());
    case 'csharp': {
      const [{ StreamLanguage }, { csharp }] = await Promise.all([
        import('@codemirror/language'),
        import('@codemirror/legacy-modes/mode/clike'),
      ]);
      return StreamLanguage.define(csharp);
    }
    case 'javascript':
    case 'typescript':
      return import('@codemirror/lang-javascript').then((m) =>
        m.javascript({ typescript: language === 'typescript' }),
      );
  }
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
          loadLanguage(language),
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
