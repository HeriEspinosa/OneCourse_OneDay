import rehypeShikiFromHighlighter from '@shikijs/rehype/core';
import type { Root } from 'hast';
import { createHighlighter, type Highlighter } from 'shiki';

/** Lenguajes precargados: los más usados en cursos. El resto cae a texto plano. */
export const HIGHLIGHT_LANGS = [
  'javascript', 'typescript', 'jsx', 'tsx', 'python', 'bash', 'shell', 'json', 'html', 'css', 'sql', 'yaml', 'markdown', 'diff', 'java', 'go', 'rust', 'php', 'csharp',
] as const;

let highlighter: Promise<Highlighter> | undefined;

function getHighlighter(): Promise<Highlighter> {
  highlighter ??= createHighlighter({ themes: ['github-light-default', 'github-dark-default'], langs: [...HIGHLIGHT_LANGS] });
  return highlighter;
}

/**
 * Resaltado en tiempo de compilación con temas claro/oscuro como variables CSS
 * (`--shiki-light` / `--shiki-dark`): el navegador no descarga JS de resaltado.
 */
export function highlightCode() {
  return async (tree: Root) => {
    const instance = await getHighlighter();
    const transform = rehypeShikiFromHighlighter(instance, {
      themes: { light: 'github-light-default', dark: 'github-dark-default' },
      defaultColor: false,
      fallbackLanguage: 'text',
      addLanguageClass: true,
    }) as unknown as (tree: Root) => void | Promise<void>;
    await transform(tree);
  };
}
