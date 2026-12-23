import type { Metadata } from 'next';
import type {
  BreadcrumbList,
  Course,
  DefinedTerm,
  ItemList,
  LearningResource,
  Organization,
  Quiz,
  VideoObject,
  WebSite,
  WithContext,
} from 'schema-dts';
import { BRAND, LOCALE_META, LOCALES, minutesToIsoDuration, type Locale } from '@one/core';
import type { ConceptReadModel, CourseCard, CourseReadModel } from '@one/db';
import { getMessages } from '@/i18n';
import { routes } from './routes';
import { clampDescription, composeTitle } from './seo-text';
import { absolute, SITE_URL } from './site';

/**
 * Metadatos con hreflang + x-default y canonical. `paths` = ruta pública por idioma disponible.
 */
export function pageMetadata(params: {
  locale: Locale;
  title: string;
  /** Contexto que se añade al `<title>` solo si cabe (p. ej. el curso de un concepto). */
  titleContext?: string[];
  /** El título de la home no lleva el sufijo de marca (ya lo contiene). */
  absoluteTitle?: boolean;
  description: string;
  paths: Partial<Record<Locale, string>>;
  image?: string;
  /**
   * Indica que la ruta ya define su propio `opengraph-image.tsx` en el mismo segmento.
   * Si es `false` (por defecto), se enlaza explícitamente `/<locale>/opengraph-image` para evitar
   * que definir `openGraph` en la página hija sobrescriba la imagen heredada del layout padre.
   */
  useSegmentOgImage?: boolean;
  type?: 'website' | 'article';
  noindex?: boolean;
}): Metadata {
  const { locale, paths } = params;
  const description = clampDescription(params.description);
  const canonical = paths[locale] ?? routes.home(locale);
  const languages: Record<string, string> = {};
  for (const l of LOCALES) if (paths[l]) languages[LOCALE_META[l].hreflang] = absolute(paths[l]!);
  if (paths.es) languages['x-default'] = absolute(paths.es);
  const resolvedImage =
    params.image ?? (params.useSegmentOgImage ? undefined : absolute(`/${locale}/opengraph-image`));
  return {
    // Siempre absoluto: `composeTitle` decide si la marca cabe, en lugar de la plantilla del layout.
    title: {
      absolute: params.absoluteTitle
        ? params.title
        : composeTitle(params.title, params.titleContext),
    },
    description,
    alternates: { canonical: absolute(canonical), languages },
    openGraph: {
      type: params.type ?? 'website',
      url: absolute(canonical),
      title: params.title,
      description,
      siteName: BRAND.name,
      locale: LOCALE_META[locale].ogLocale,
      ...(resolvedImage
        ? { images: [{ url: resolvedImage, width: 1200, height: 630, alt: params.title }] }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: params.title,
      description,
      ...(resolvedImage ? { images: [resolvedImage] } : {}),
    },
    ...(params.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export function organizationLd(): WithContext<Organization> {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${SITE_URL}/#organization`,
    name: BRAND.name,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: absolute('/icon-512.png'),
      width: '512',
      height: '512',
    },
    founder: { '@type': 'Person', name: BRAND.founder },
    slogan: BRAND.tagline.es,
  };
}

export function websiteLd(locale: Locale): WithContext<WebSite> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: BRAND.name,
    url: absolute(routes.home(locale)),
    inLanguage: locale,
    publisher: { '@id': `${SITE_URL}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${absolute(routes.search(locale))}?q={search_term_string}`,
      },
      // @ts-expect-error: propiedad válida de schema.org no tipada en schema-dts
      'query-input': 'required name=search_term_string',
    },
  };
}

export function breadcrumbLd(
  items: Array<{ name: string; href: string }>,
): WithContext<BreadcrumbList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absolute(item.href),
    })),
  };
}

export function courseLd(course: CourseReadModel, locale: Locale): WithContext<Course> {
  const url = absolute(routes.course(locale, course.slug));
  const coverUrl = course.cover?.url
    ? course.cover.url.startsWith('http')
      ? course.cover.url
      : absolute(course.cover.url)
    : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    '@id': url,
    url,
    name: course.title,
    description: course.summary,
    ...(coverUrl ? { image: coverUrl } : {}),
    inLanguage: locale,
    educationalLevel: getMessages(locale).course.level[course.level],
    timeRequired: minutesToIsoDuration(course.minutes),
    teaches: course.outcomes,
    about: course.terms.map((t) => ({ '@type': 'Thing', name: t.name })),
    keywords: course.terms.map((t) => t.name).join(', '),
    datePublished: course.publishedAt,
    isAccessibleForFree: true,
    learningResourceType: 'Course',
    provider: { '@type': 'EducationalOrganization', name: BRAND.name, sameAs: SITE_URL },
    publisher: { '@id': `${SITE_URL}/#organization` },
    offers: [{ '@type': 'Offer', category: 'Free', price: 0, priceCurrency: 'USD' }],
    hasCourseInstance: [
      {
        '@type': 'CourseInstance',
        courseMode: 'Online',
        courseWorkload: minutesToIsoDuration(course.minutes),
        courseSchedule: {
          '@type': 'Schedule',
          duration: minutesToIsoDuration(course.minutes),
          repeatFrequency: 'P1D',
          repeatCount: 1,
        },
      },
    ],
    syllabusSections: course.concepts.map((c) => ({
      '@type': 'Syllabus',
      name: c.title,
      description: c.objective,
      timeRequired: minutesToIsoDuration(c.minutes),
    })),
  };
}

export function conceptLd(
  course: CourseReadModel,
  concept: ConceptReadModel,
  locale: Locale,
): Array<WithContext<LearningResource | Quiz | VideoObject>> {
  const url = absolute(routes.concept(locale, course.slug, concept.slug));
  const out: Array<WithContext<LearningResource | Quiz | VideoObject>> = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      '@id': url,
      url,
      name: concept.title,
      description: concept.objective,
      teaches: concept.objective,
      inLanguage: locale,
      timeRequired: minutesToIsoDuration(concept.minutes),
      learningResourceType: ['Lesson', 'Practice'],
      educationalUse: 'practice',
      isPartOf: {
        '@type': 'Course',
        '@id': absolute(routes.course(locale, course.slug)),
        name: course.title,
      },
      isAccessibleForFree: true,
      position: concept.order + 1,
    },
  ];
  if (concept.practice.type === 'QUIZ') {
    out.push({
      '@context': 'https://schema.org',
      '@type': 'Quiz',
      name: concept.practice.title ?? concept.title,
      about: { '@type': 'Thing', name: concept.title },
      educationalAlignment: {
        '@type': 'AlignmentObject',
        alignmentType: 'teaches',
        targetName: concept.objective,
      },
      inLanguage: locale,
      isPartOf: { '@id': url },
    });
  }
  for (const video of concept.notion.videos) {
    if (!video.youtube && !video.src) continue;
    out.push({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: video.title ?? concept.title,
      description: concept.objective,
      thumbnailUrl: video.youtube
        ? `https://i.ytimg.com/vi/${video.youtube}/hqdefault.jpg`
        : absolute('/opengraph-image'),
      uploadDate: course.publishedAt,
      ...(video.youtube
        ? { embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtube}` }
        : { contentUrl: video.src }),
    });
  }
  return out;
}

/** Lista ordenada de páginas del sitio (rutas, especializaciones…). */
export function linkListLd(
  items: Array<{ name: string; href: string }>,
  name: string,
): WithContext<ItemList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: absolute(item.href),
      name: item.name,
    })),
  };
}

export function itemListLd(
  locale: Locale,
  cards: CourseCard[],
  name: string,
): WithContext<ItemList> {
  return linkListLd(
    cards.map((c) => ({ name: c.title, href: routes.course(locale, c.slug) })),
    name,
  );
}

export function methodLd(locale: Locale): WithContext<DefinedTerm> {
  const t = getMessages(locale);
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    '@id': absolute(routes.method(locale)),
    name: t.method.title,
    alternateName: 'ONE',
    description: `${t.one.tagline} ${t.method.lead}`,
    url: absolute(routes.method(locale)),
    inDefinedTermSet: { '@type': 'DefinedTermSet', name: BRAND.name, url: SITE_URL },
  };
}
