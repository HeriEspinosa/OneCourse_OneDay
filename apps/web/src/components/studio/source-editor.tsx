'use client';

import { useEffect, useRef } from 'react';
import type { EditorView } from '@codemirror/view';

export interface SourceEditorHandle {
  insert: (text: string) => void;
}

/** Editor CodeMirror para Markdown y YAML (Studio). Se carga bajo demanda. */
export default function SourceEditor({
  value,
  language,
  onChange,
  handleRef,
  minHeight = '360px',
  label,
}: {
  value: string;
  language: 'markdown' | 'yaml';
  onChange: (value: string) => void;
  handleRef?: React.RefObject<SourceEditorHandle | null>;
  minHeight?: string;
  label: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const change = useRef(onChange);
  change.current = onChange;

  useEffect(() => {
    let view: EditorView | undefined;
    let cancelled = false;
    (async () => {
      const [{ basicSetup }, { EditorView: View }, lang] = await Promise.all([
        import('codemirror'),
        import('@codemirror/view'),
        language === 'markdown' ? import('@codemirror/lang-markdown').then((m) => m.markdown()) : import('@codemirror/lang-yaml').then((m) => m.yaml()),
      ]);
      if (cancelled || !host.current) return;
      view = new View({
        doc: value,
        parent: host.current,
        extensions: [
          basicSetup,
          lang,
          View.lineWrapping,
          View.contentAttributes.of({ 'aria-label': label }),
          View.theme({ '&': { fontSize: '14px', minHeight }, '.cm-scroller': { fontFamily: 'var(--font-mono), monospace' }, '.cm-content': { minHeight } }),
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
            view.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + text.length } });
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

  return <div ref={host} className="overflow-hidden rounded-xl border border-line-strong bg-card" />;
}
