import { getDb } from '@one/db';
import { assetDirective } from '@/lib/asset-directive';
import { rateLimiter } from '@/lib/services';
import { getSessionUser } from '@/lib/session';
import { SITE_URL } from '@/lib/site';
import { MAX_UPLOAD_BYTES, putObject, storageKey } from '@/lib/storage';

type Kind = 'IMAGE' | 'PDF' | 'LOTTIE' | 'RIVE';

function kindOf(file: File): Kind | null {
  const name = file.name.toLowerCase();
  if (file.type.startsWith('image/') && !file.type.includes('svg')) return 'IMAGE';
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) return 'PDF';
  if (name.endsWith('.json') || name.endsWith('.lottie')) return 'LOTTIE';
  if (name.endsWith('.riv')) return 'RIVE';
  return null;
}

/** Verifica los magic bytes del archivo para evitar archivos disfrazados (p. ej. HTML/SVG con extensión .png). */
function matchesMagicBytes(kind: Kind, bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  if (kind === 'PDF') {
    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46; // %PDF
  }
  if (kind === 'RIVE') {
    return bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x56 && bytes[3] === 0x45; // RIVE
  }
  if (kind === 'LOTTIE') {
    // dotLottie es ZIP (PK\x03\x04); JSON Lottie comienza con '{' (ignorando BOM/espacios)
    if (bytes[0] === 0x50 && bytes[1] === 0x4b) return true;
    const head = new TextDecoder().decode(bytes.subarray(0, 64)).trimStart();
    return head.startsWith('{');
  }
  // IMAGE: PNG, JPEG, GIF, WebP (RIFF....WEBP), AVIF/HEIF (....ftyp)
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isGif = bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;
  const isWebp =
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;
  const isIsoBmff =
    bytes.length >= 12 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70;
  return isPng || isJpeg || isGif || isWebp || isIsoBmff;
}

/** Sube un recurso al almacenamiento y devuelve la directiva lista para pegar en la Noción. */
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      const allowedOrigin = new URL(SITE_URL).origin;
      const reqOrigin = new URL(request.url).origin;
      if (origin !== allowedOrigin && origin !== reqOrigin) {
        return Response.json({ error: 'invalid-origin' }, { status: 403 });
      }
    } catch {
      return Response.json({ error: 'invalid-origin' }, { status: 403 });
    }
  }

  const user = await getSessionUser({ fresh: true });
  if (!user || (user.role !== 'EDITOR' && user.role !== 'ADMIN'))
    return Response.json({ error: 'forbidden' }, { status: 403 });

  const limit = await rateLimiter('studio-upload', 30, 60).limit(user.id);
  if (!limit.success) return Response.json({ error: 'rate-limited' }, { status: 429 });

  const form = await request.formData();
  const file = form.get('file');
  const alt = String(form.get('alt') ?? '').trim();
  if (!(file instanceof File)) return Response.json({ error: 'no-file' }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES)
    return Response.json({ error: 'too-large', max: MAX_UPLOAD_BYTES }, { status: 413 });
  const kind = kindOf(file);
  if (!kind) return Response.json({ error: 'unsupported-type' }, { status: 415 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!matchesMagicBytes(kind, bytes))
    return Response.json({ error: 'invalid-file-signature' }, { status: 415 });
  const key = storageKey(file.name);
  const url = await putObject(key, bytes, file.type || 'application/octet-stream');
  const title = file.name.replace(/\.[^.]+$/, '');
  const asset = await getDb().asset.create({
    data: { kind, url, storageKey: key, mime: file.type, size: file.size, alt: alt || null, title },
  });

  let markdown: string | undefined;
  if (kind === 'PDF') {
    const { pdfToMarkdownDraft } = await import('@one/content/pdf');
    markdown = (await pdfToMarkdownDraft(bytes)).markdown;
  }

  const directive = assetDirective({ id: asset.id, kind, title, alt: alt || null });

  return Response.json({
    asset: { id: asset.id, kind, url, title, alt: alt || null },
    directive,
    markdown,
  });
}
