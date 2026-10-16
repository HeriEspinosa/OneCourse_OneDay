import { getDb } from '@one/db';
import { getSessionUser } from '@/lib/session';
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

/** Sube un recurso al almacenamiento y devuelve la directiva lista para pegar en la Noción. */
export async function POST(request: Request) {
  const user = await getSessionUser({ fresh: true });
  if (!user || (user.role !== 'EDITOR' && user.role !== 'ADMIN')) return Response.json({ error: 'forbidden' }, { status: 403 });

  const form = await request.formData();
  const file = form.get('file');
  const alt = String(form.get('alt') ?? '').trim();
  if (!(file instanceof File)) return Response.json({ error: 'no-file' }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return Response.json({ error: 'too-large', max: MAX_UPLOAD_BYTES }, { status: 413 });
  const kind = kindOf(file);
  if (!kind) return Response.json({ error: 'unsupported-type' }, { status: 415 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  const url = await putObject(storageKey(file.name), bytes, file.type || 'application/octet-stream');
  const title = file.name.replace(/\.[^.]+$/, '');
  const asset = await getDb().asset.create({ data: { kind, url, mime: file.type, size: file.size, alt: alt || null, title } });

  let markdown: string | undefined;
  if (kind === 'PDF') {
    const { pdfToMarkdownDraft } = await import('@one/content/pdf');
    markdown = (await pdfToMarkdownDraft(bytes)).markdown;
  }

  const directive =
    kind === 'IMAGE'
      ? `![${alt || title}](asset:${asset.id})`
      : kind === 'PDF'
        ? `::pdf[${title}]{asset="${asset.id}"}`
        : kind === 'LOTTIE'
          ? `::lottie[${alt || title}]{asset="${asset.id}" loop}`
          : `::rive[${alt || title}]{asset="${asset.id}"}`;

  return Response.json({ asset: { id: asset.id, kind, url }, directive, markdown });
}
