import type { Root as HastRoot } from 'hast';

export const ASSET_KINDS = ['IMAGE', 'PDF', 'VIDEO', 'LOTTIE', 'RIVE'] as const;
export type AssetKind = (typeof ASSET_KINDS)[number];

/** Información de un recurso que la Noción puede referenciar con `asset="id"`. */
export interface AssetInfo {
  id: string;
  kind: AssetKind;
  url: string;
  alt?: string | null;
  title?: string | null;
  /** Imagen de portada (videos). */
  poster?: string | null;
  /** URL de reproducción embebida (p. ej. iframe de Cloudflare Stream). */
  embedUrl?: string | null;
  transcript?: string | null;
  durationSec?: number | null;
}

export interface ContentIssue {
  code: string;
  severity: 'error' | 'warning';
  params?: Record<string, string | number>;
}

export interface Heading {
  depth: number;
  text: string;
  id: string;
}

/** Resultado de compilar la Noción (N) de un concepto. Se guarda al publicar. */
export interface CompiledNotion {
  /** Árbol HAST saneado: el web lo renderiza a React sin volver a parsear. */
  hast: HastRoot;
  /** HTML portable (estándar) para API, MCP, embeds y feeds. */
  html: string;
  plainText: string;
  wordCount: number;
  readingMinutes: number;
  headings: Heading[];
  /** ids de recursos usados (para validar y para el sitemap de video/imagen). */
  assets: string[];
  videos: Array<{ assetId?: string; youtube?: string; src?: string; title?: string }>;
  issues: ContentIssue[];
}
