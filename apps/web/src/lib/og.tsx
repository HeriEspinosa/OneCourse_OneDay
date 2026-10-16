import { ImageResponse } from 'next/og';
import { BRAND } from '@one/core';

export const OG_SIZE = { width: 1200, height: 630 };

/** Imagen social de marca: amanecer + título. Se genera una vez y se cachea. */
export function ogImage(params: { eyebrow: string; title: string; footer: string }) {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: BRAND.colors.paper, position: 'relative' }}>
        <div style={{ position: 'absolute', right: -120, bottom: -260, width: 640, height: 640, borderRadius: 9999, background: BRAND.colors.sun, display: 'flex' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 800, color: BRAND.colors.ink }}>
          <div style={{ width: 44, height: 44, borderRadius: 9999, background: BRAND.colors.sun, display: 'flex' }} />
          {BRAND.name}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 860 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#d9430a', textTransform: 'uppercase', letterSpacing: 4 }}>{params.eyebrow}</div>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, color: BRAND.colors.ink, marginTop: 16 }}>{params.title}</div>
        </div>
        <div style={{ fontSize: 30, color: '#5c5c66', display: 'flex' }}>{params.footer}</div>
      </div>
    ),
    OG_SIZE,
  );
}
