import { ImageResponse } from 'next/og';
import { BRAND } from '@one/core';
import { LOGO_MARK_PATHS, LOGO_MARK_VIEWBOX } from '@one/ui';

export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Imagen social de marca (Open Graph 1200×630) con el monograma «Impulso O·1»,
 * barra superior de la tríada O·N·E y marca de agua geométrica. Se genera una vez y se cachea.
 */
export function ogImage(params: { eyebrow: string; title: string; footer: string }) {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: BRAND.colors.paper,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Franja superior del ciclo O·N·E */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 10,
          display: 'flex',
          background: `linear-gradient(90deg, ${BRAND.colors.sun} 0%, ${BRAND.colors.sky} 52%, ${BRAND.colors.sprout} 100%)`,
        }}
      />

      {/* Marca de agua arquitectónica «Impulso O·1» */}
      <svg
        width="520"
        height="520"
        viewBox={LOGO_MARK_VIEWBOX}
        style={{ position: 'absolute', right: -90, bottom: -110, opacity: 0.12 }}
      >
        <path d={LOGO_MARK_PATHS.ring} fill={BRAND.colors.ink} />
        <path d={LOGO_MARK_PATHS.impulse} fill={BRAND.colors.sun} />
        <path d={LOGO_MARK_PATHS.one} fill={BRAND.colors.ink} />
      </svg>

      {/* Encabezado oficial de marca */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <svg width="56" height="56" viewBox={LOGO_MARK_VIEWBOX}>
          <path d={LOGO_MARK_PATHS.ring} fill={BRAND.colors.ink} />
          <path d={LOGO_MARK_PATHS.impulse} fill={BRAND.colors.sun} />
          <path d={LOGO_MARK_PATHS.one} fill={BRAND.colors.ink} />
        </svg>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 10,
            fontSize: 34,
            letterSpacing: -1,
          }}
        >
          <span style={{ fontWeight: 800, color: BRAND.colors.ink }}>OneCourse</span>
          <span style={{ fontWeight: 500, color: BRAND.colors.muted }}>OneDay</span>
        </div>
      </div>

      {/* Contenido principal */}
      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 860 }}>
        <div
          style={{
            fontSize: 26,
            fontWeight: 700,
            color: BRAND.colors.sunStrong,
            textTransform: 'uppercase',
            letterSpacing: 4,
          }}
        >
          {params.eyebrow}
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            lineHeight: 1.06,
            color: BRAND.colors.ink,
            marginTop: 18,
            letterSpacing: -2,
          }}
        >
          {params.title}
        </div>
      </div>

      {/* Pie con promesa de marca y tríada O·N·E */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
        }}
      >
        <div style={{ fontSize: 28, color: BRAND.colors.muted, display: 'flex' }}>
          {params.footer}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: 9999,
              background: BRAND.colors.sun,
              display: 'flex',
            }}
          />
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: 9999,
              background: BRAND.colors.sky,
              display: 'flex',
            }}
          />
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: 9999,
              background: BRAND.colors.sprout,
              display: 'flex',
            }}
          />
        </div>
      </div>
    </div>,
    OG_SIZE,
  );
}
