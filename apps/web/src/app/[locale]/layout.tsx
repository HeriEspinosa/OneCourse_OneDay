import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from 'next/font/google';
import { notFound } from 'next/navigation';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { locale as rootLocale } from 'next/root-params';
import { BRAND, isLocale, LOCALE_META, LOCALES } from '@one/core';
import { ErrorReporter } from '@/components/site/error-reporter';
import { SwRegister } from '@/components/site/sw-register';
import { getMessages } from '@/i18n';
import { SITE_URL } from '@/lib/site';
import '../globals.css';

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});
// Las tres fuentes se precargan (valor por defecto de next/font): todas pintan sobre el pliegue en cada página
// (títulos, cuerpo y el atajo «Ctrl K» de la cabecera; además, el código en línea de las nociones).
// Si una llegara después del primer pintado, el cambio de fuente (swap) volvería a partir las líneas y
// desplazaría la maquetación (CLS). El fallback ajustado no basta: usa métricas de Arial, que no existe en
// Linux ni en muchos Android, y ahí la diferencia de ancho cambia el número de líneas de cada párrafo.
const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

// Aplica el tema guardado antes del primer pintado (sin parpadeo).
const THEME_SCRIPT = `try{var t=localStorage.getItem('one-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const value = await rootLocale();
  const locale = isLocale(value) ? value : 'es';
  const t = getMessages(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.homeTitle, template: `%s · ${BRAND.name}` },
    description: t.meta.homeDescription,
    applicationName: BRAND.name,
    icons: {
      icon: [
        { url: '/icon.svg', type: 'image/svg+xml' },
        { url: '/favicon.ico', sizes: '32x32' },
        { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      ],
      shortcut: '/favicon.ico',
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    authors: [{ name: BRAND.founder }],
    creator: BRAND.founder,
    openGraph: {
      type: 'website',
      siteName: BRAND.name,
      locale: LOCALE_META[locale].ogLocale,
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => LOCALE_META[l].ogLocale),
    },
    twitter: { card: 'summary_large_image' },
    // Propiedad de prefijo de URL en Search Console / Bing Webmaster (si no se verifica por DNS).
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.BING_SITE_VERIFICATION
        ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION }
        : undefined,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: BRAND.colors.paper },
    { media: '(prefers-color-scheme: dark)', color: BRAND.colors.paperDark },
  ],
};

export default async function RootLayout({ children }: LayoutProps<'/[locale]'>) {
  const value = await rootLocale();
  if (!isLocale(value)) notFound();
  return (
    <html
      lang={value}
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        {children}
        {/* Anónimos y sin cookies; solo envían datos en Vercel. Core Web Vitals de usuarios reales. */}
        <ErrorReporter />
        <SwRegister />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
