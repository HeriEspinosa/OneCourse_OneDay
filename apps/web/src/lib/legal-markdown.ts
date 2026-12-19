import type { LegalDocument } from '@/components/legal/legal-content';

/** Convierte un documento legal estático (título + secciones) en Markdown editable para Studio. */
export function legalDocToMarkdown(doc: LegalDocument): string {
  return doc.sections
    .map((section) => `## ${section.title}\n\n${section.body.join('\n\n')}`)
    .join('\n\n');
}
