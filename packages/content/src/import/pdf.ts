import { extractText, getDocumentProxy } from 'unpdf';

/**
 * Importador PDF → borrador Markdown.
 * Extrae el texto página por página; el PDF original se conserva como recurso
 * (`::pdf{asset=...}`) y el texto sirve de punto de partida editable e indexable.
 */
export async function pdfToMarkdownDraft(data: Uint8Array): Promise<{ pages: number; markdown: string }> {
  const pdf = await getDocumentProxy(data);
  const { totalPages, text } = await extractText(pdf, { mergePages: false });
  const pages = (Array.isArray(text) ? text : [text]).map(cleanPage).filter(Boolean);
  const markdown = pages.map((page, i) => `<!-- Página ${i + 1} -->\n\n${page}`).join('\n\n');
  return { pages: totalPages, markdown: markdown + '\n' };
}

function cleanPage(raw: string): string {
  return raw
    .replace(/-\n(\p{Ll})/gu, '$1') // une palabras cortadas con guion al final de línea
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean)
    .map((paragraph) => (/^[•▪●◦-]\s/.test(paragraph) ? `- ${paragraph.slice(2)}` : paragraph))
    .join('\n\n');
}
