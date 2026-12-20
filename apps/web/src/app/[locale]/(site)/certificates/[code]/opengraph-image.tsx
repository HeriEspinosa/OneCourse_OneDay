import { asLocale, getMessages } from '@/i18n';
import { OG_SIZE, ogImage } from '@/lib/og';
import { getCertificates } from '@/lib/services';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'OneCourse OneDay';

/**
 * Imagen para compartir un certificado (LinkedIn, mensajería). Muestra el tipo de certificado, el título y la
 * persona; si está revocado lo dice en lugar de presentarlo como válido. La página sigue sin indexarse.
 */
export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}) {
  const { locale: raw, code } = await params;
  const locale = asLocale(raw);
  const t = getMessages(locale);
  const p = t.certification.page;
  const cert = await getCertificates().verify(decodeURIComponent(code), locale);

  if (!cert) {
    return ogImage({
      eyebrow: t.certification.eyebrow,
      title: p.verifyTitle,
      footer: t.one.tagline,
    });
  }

  const kind = cert.kind === 'PATH' ? p.kindPath : p.kindSpec;
  return ogImage({
    eyebrow: cert.revokedAt ? `${kind} · ${p.revoked}` : kind,
    title: cert.title,
    footer: `${p.awardedTo} ${cert.recipientName} · ${cert.code}`,
  });
}
