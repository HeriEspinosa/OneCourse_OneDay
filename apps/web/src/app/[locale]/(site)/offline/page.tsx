import type { Metadata } from 'next';
import Link from 'next/link';
import { WifiOff } from 'lucide-react';
import { LOCALES } from '@one/core';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const isEn = locale === 'en';
  return pageMetadata({
    locale,
    title: isEn ? 'You are offline' : 'Sin conexión a internet',
    description: isEn
      ? 'You can keep reading previously visited ONE concepts offline. Practices require a connection.'
      : 'Puedes seguir leyendo las nociones ONE que ya visitaste. Las prácticas requieren conexión.',
    paths: Object.fromEntries(LOCALES.map((l) => [l, `/${l}/offline`])),
    noindex: true,
  });
}

/** Página de respaldo PWA cuando el estudiante navega sin conexión a una ruta aún no cacheada. */
export default async function OfflinePage() {
  const locale = await getLocale();
  const isEn = locale === 'en';
  return (
    <section className="container-one py-20 text-center">
      <div className="mx-auto max-w-lg rounded-2xl border border-line bg-card p-8 shadow-one">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-sun-soft text-sun-strong">
          <WifiOff className="size-7" aria-hidden />
        </span>
        <h1 className="mt-5 font-display text-3xl font-extrabold">
          {isEn ? 'No internet connection' : 'Sin conexión a internet'}
        </h1>
        <p className="mt-3 text-muted">
          {isEn
            ? 'This page is not saved offline yet. Any course or concept you already opened remains available to read; grading practices and saving progress need a connection.'
            : 'Esta página todavía no está guardada sin conexión. Los cursos y nociones que ya abriste siguen disponibles para leer; calificar prácticas y guardar progreso requieren conexión.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={routes.courses(locale)} className="btn btn-sun">
            {isEn ? 'Browse courses' : 'Ir a cursos'}
          </Link>
          <Link href={routes.home(locale)} className="btn btn-ghost">
            {isEn ? 'Home' : 'Inicio'}
          </Link>
        </div>
      </div>
    </section>
  );
}
