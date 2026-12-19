/**
 * Genera la directiva Markdown/ONE lista para insertar en la Noción de un concepto.
 * Se comparte entre el endpoint de subida, la Biblioteca de Recursos y el selector MediaPicker.
 */

export type DirectiveAssetKind = 'IMAGE' | 'PDF' | 'VIDEO' | 'LOTTIE' | 'RIVE';

export function assetDirective(asset: {
  id: string;
  kind: DirectiveAssetKind;
  title?: string | null;
  alt?: string | null;
}): string {
  const label = (asset.alt || asset.title || asset.id).replace(/[\]\r\n]/g, ' ').trim();
  switch (asset.kind) {
    case 'IMAGE':
      return `![${label}](asset:${asset.id})`;
    case 'PDF':
      return `::pdf[${(asset.title || label).replace(/[\]\r\n]/g, ' ').trim()}]{asset="${asset.id}"}`;
    case 'VIDEO':
      return `::video[${(asset.title || label).replace(/[\]\r\n]/g, ' ').trim()}]{asset="${asset.id}"}`;
    case 'LOTTIE':
      return `::lottie[${label}]{asset="${asset.id}" loop}`;
    case 'RIVE':
      return `::rive[${label}]{asset="${asset.id}"}`;
  }
}
