import { RatingLauncher } from '@/components/rating/rating-launcher';
import { AnnouncementBar } from '@/components/site/announcement-bar';
import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';

export default async function SiteLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();
  return (
    <>
      <AnnouncementBar locale={locale} />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <RatingLauncher locale={locale} labels={getMessages(locale).rating} />
    </>
  );
}
