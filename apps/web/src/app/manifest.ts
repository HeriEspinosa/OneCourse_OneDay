import type { MetadataRoute } from 'next';
import { BRAND } from '@one/core';

/** Manifiesto PWA oficial de OneCourse OneDay (marca Impulso O·1). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: BRAND.name,
    short_name: BRAND.shortName,
    description: BRAND.description.es,
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    categories: ['education', 'productivity'],
    background_color: BRAND.colors.paper,
    theme_color: BRAND.colors.paper,
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
