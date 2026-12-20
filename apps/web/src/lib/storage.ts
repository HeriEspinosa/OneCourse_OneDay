import 'server-only';
import { randomBytes } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { AwsClient } from 'aws4fetch';

/**
 * Almacenamiento de recursos (imágenes, PDFs, animaciones).
 * Producción: Cloudflare R2 (API S3). Desarrollo sin R2: carpeta public/uploads.
 */

const r2 =
  process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY
    ? new AwsClient({
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
        service: 's3',
        region: 'auto',
      })
    : null;

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export function storageKey(filename: string): string {
  const ext = path
    .extname(filename)
    .toLowerCase()
    .replace(/[^.a-z0-9]/g, '')
    .slice(0, 8);
  const base =
    path
      .basename(filename, path.extname(filename))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 40) || 'file';
  return `${new Date().toISOString().slice(0, 7)}/${base}-${randomBytes(4).toString('hex')}${ext}`;
}

export async function putObject(
  key: string,
  body: Uint8Array,
  contentType: string,
): Promise<string> {
  if (r2) {
    const endpoint = `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.R2_BUCKET}/${key}`;
    const res = await r2.fetch(endpoint, {
      method: 'PUT',
      body: body as unknown as BodyInit,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
    if (!res.ok) throw new Error(`R2 respondió ${res.status}`);
    return `${process.env.R2_PUBLIC_URL?.replace(/\/$/, '')}/${key}`;
  }
  if (process.env.VERCEL) throw new Error('Configura R2 para subir archivos en Vercel');
  const file = path.join(process.cwd(), 'public', 'uploads', key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
  return `/uploads/${key}`;
}

/**
 * Elimina un objeto del almacenamiento (Cloudflare R2 o carpeta local `public/uploads`).
 * Los videos de Cloudflare Stream solo se desvinculan en la base de datos (no se invoca borrado remoto en Stream).
 */
export async function deleteObject(url: string, key?: string | null): Promise<void> {
  if (r2) {
    const publicBase = process.env.R2_PUBLIC_URL?.replace(/\/$/, '');
    const objectKey =
      key ||
      (publicBase && url.startsWith(`${publicBase}/`) ? url.slice(publicBase.length + 1) : null);
    if (!objectKey) return;
    const endpoint = `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.R2_BUCKET}/${objectKey}`;
    await r2.fetch(endpoint, { method: 'DELETE' }).catch(() => undefined);
    return;
  }

  // En desarrollo local solo se borran archivos contenidos estrictamente dentro de `public/uploads`.
  const relKey = key || (url.startsWith('/uploads/') ? url.slice('/uploads/'.length) : null);
  if (!relKey) return;
  const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
  const resolved = path.resolve(uploadsRoot, relKey);
  if (!resolved.startsWith(`${uploadsRoot}${path.sep}`)) return;
  await unlink(resolved).catch(() => undefined);
}

/** Cloudflare Stream: URL de subida directa (el navegador sube el video sin pasar por nuestro servidor). */
export async function createStreamUpload(
  maxDurationSeconds = 3600,
): Promise<{ uploadURL: string; uid: string } | null> {
  const account = process.env.CF_STREAM_ACCOUNT_ID;
  const token = process.env.CF_STREAM_API_TOKEN;
  if (!account || !token) return null;
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/stream/direct_upload`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ maxDurationSeconds }),
    },
  );
  const data = (await res.json()) as {
    success: boolean;
    result?: { uploadURL: string; uid: string };
  };
  return data.success && data.result ? data.result : null;
}

export function streamUrls(uid: string) {
  const code = process.env.CF_STREAM_CUSTOMER_CODE;
  const base = code
    ? `https://customer-${code}.cloudflarestream.com/${uid}`
    : `https://videodelivery.net/${uid}`;
  return {
    embedUrl: `${base}/iframe`,
    url: `${base}/manifest/video.m3u8`,
    poster: `${base}/thumbnails/thumbnail.jpg`,
  };
}
