'use client';

import { useEffect, useRef } from 'react';
import type { CompletionContext } from '@codemirror/autocomplete';
import type { EditorView } from '@codemirror/view';

export interface SourceEditorHandle {
  insert: (text: string) => void;
}

export interface SlashCommand {
  label: string;
  detail: string;
  snippet: string;
}

/** Editor CodeMirror para Markdown y YAML (Studio). Se carga bajo demanda. */
export default function SourceEditor({
  value,
  language,
  onChange,
  handleRef,
  minHeight = '360px',
  label,
  slashCommands,
}: {
  value: string;
  language: 'markdown' | 'yaml';
  onChange: (value: string) => void;
  handleRef?: React.RefObject<SourceEditorHandle | null>;
  minHeight?: string;
  label: string;
  /** Solo Markdown: «/» al empezar una palabra abre el menú de directivas. */
  slashCommands?: readonly SlashCommand[];
}) {
  const host = useRef<HTMLDivElement>(null);
  const change = useRef(onChange);
  change.current = onChange;

  useEffect(() => {
    let view: EditorView | undefined;
    let cancelled = false;
    (async () => {
      const [{ basicSetup }, { EditorView: View }, lang, { snippetCompletion }] = await Promise.all(
        [
          import('codemirror'),
          import('@codemirror/view'),
          language === 'markdown'
            ? import('@codemirror/lang-markdown').then((m) => m.markdown())
            : import('@codemirror/lang-yaml').then((m) => m.yaml()),
          import('@codemirror/autocomplete'),
        ],
      );
      if (cancelled || !host.current) return;
      const commands = (slashCommands ?? []).map((c) =>
        snippetCompletion(c.snippet, { label: c.label, detail: c.detail, type: 'keyword' }),
      );
      // «/» al inicio de línea o tras un espacio: el autocompletado de basicSetup muestra los comandos.
      const slash = lang.language.data.of({
        autocomplete: (context: CompletionContext) => {
          const word = context.matchBefore(/(?:^|\s)\/[\p{L}-]*$/u);
          if (!word || !commands.length) return null;
          const from = word.text.startsWith('/') ? word.from : word.from + 1;
          return { from, options: commands, validFor: /^\/[\p{L}-]*$/u };
        },
      });
      view = new View({
        doc: value,
        parent: host.current,
        extensions: [
          basicSetup,
          lang,
          ...(language === 'markdown' && slashCommands?.length ? [slash] : []),
          View.lineWrapping,
          View.contentAttributes.of({ 'aria-label': label }),
          View.theme({
            '&': { fontSize: '14px', minHeight },
            '.cm-scroller': { fontFamily: 'var(--font-mono), monospace' },
            '.cm-content': { minHeight },
          }),
          View.updateListener.of((u) => {
            if (u.docChanged) change.current(u.state.doc.toString());
          }),
        ],
      });
      if (handleRef) {
        handleRef.current = {
          insert: (text) => {
            if (!view) return;
            const { from, to } = view.state.selection.main;
            view.dispatch({
              changes: { from, to, insert: text },
              selection: { anchor: from + text.length },
            });
            view.focus();
          },
        };
      }
    })();
    return () => {
      cancelled = true;
      view?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  return (
    <div ref={host} className="overflow-hidden rounded-xl border border-line-strong bg-card" />
  );
}
