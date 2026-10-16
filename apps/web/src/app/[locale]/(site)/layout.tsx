import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';

export default function SiteLayout({ children }: LayoutProps<'/[locale]'>) {
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
