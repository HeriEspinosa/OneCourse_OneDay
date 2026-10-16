import type { MetadataRoute } from 'next';
import { BRAND } from '@one/core';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND.name,
    short_name: BRAND.shortName,
    description: BRAND.description.es,
    start_url: '/',
    display: 'standalone',
    background_color: BRAND.colors.paper,
    theme_color: BRAND.colors.paper,
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
