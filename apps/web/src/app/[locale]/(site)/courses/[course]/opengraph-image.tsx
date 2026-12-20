import { asLocale, getMessages } from '@/i18n';
import { getCourse } from '@/lib/data';
import { OG_SIZE, ogImage } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'OneCourse OneDay';

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; course: string }>;
}) {
  const { locale: raw, course: slug } = await params;
  const locale = asLocale(raw);
  const t = getMessages(locale);
  const course = await getCourse(locale, slug);
  return ogImage({
    eyebrow: `${t.one.badge} · ${course ? `${course.concepts.length} ${t.course.concepts} · ${course.minutes} min` : ''}`,
    title: course?.title ?? t.one.tagline,
    footer: t.one.tagline,
  });
}
