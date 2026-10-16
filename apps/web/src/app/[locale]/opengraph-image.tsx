import { asLocale, getMessages } from '@/i18n';
import { OG_SIZE, ogImage } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'OneCourse OneDay';

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const t = getMessages(asLocale((await params).locale));
  return ogImage({ eyebrow: t.home.eyebrow, title: t.one.tagline, footer: t.home.title });
}
