import { describe, expect, it } from 'vitest';
import {
  buildPageHref,
  getPageInfo,
  getPageWindow,
  pageParam,
  paginate,
  parsePageParam,
} from './pagination';

describe('parsePageParam', () => {
  it('acepta enteros positivos y descarta lo demás', () => {
    expect(parsePageParam('3')).toBe(3);
    expect(parsePageParam(['4', '9'])).toBe(4);
    expect(parsePageParam(undefined)).toBe(1);
    expect(parsePageParam('0')).toBe(1);
    expect(parsePageParam('-2')).toBe(1);
    expect(parsePageParam('abc')).toBe(1);
  });
});

describe('getPageInfo', () => {
  it('calcula rango visible y skip de la página actual', () => {
    expect(getPageInfo(2, 10, 57)).toEqual({
      page: 2,
      pageSize: 10,
      totalItems: 57,
      totalPages: 6,
      skip: 10,
      from: 11,
      to: 20,
    });
  });

  it('acota una página fuera de rango a la última existente', () => {
    const info = getPageInfo(99, 10, 57);
    expect(info.page).toBe(6);
    expect(info.from).toBe(51);
    expect(info.to).toBe(57);
  });

  it('sin elementos hay una sola página y el rango es 0–0', () => {
    const info = getPageInfo(3, 20, 0);
    expect(info).toMatchObject({ page: 1, totalPages: 1, skip: 0, from: 0, to: 0 });
  });
});

describe('paginate', () => {
  it('devuelve el tramo correspondiente a la página', () => {
    const items = Array.from({ length: 25 }, (_, i) => i + 1);
    expect(paginate(items, 1, 10)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(paginate(items, 3, 10)).toEqual([21, 22, 23, 24, 25]);
    expect(paginate(items, 8, 10)).toEqual([21, 22, 23, 24, 25]);
  });
});

describe('getPageWindow', () => {
  it('muestra todas las páginas cuando son pocas', () => {
    expect(getPageWindow(1, 1)).toEqual([1]);
    expect(getPageWindow(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('usa huecos a ambos lados en mitad de un rango largo', () => {
    expect(getPageWindow(10, 20)).toEqual([1, 'gap', 9, 10, 11, 'gap', 20]);
  });

  it('no oculta una sola página tras «…»', () => {
    expect(getPageWindow(4, 20)).toEqual([1, 2, 3, 4, 5, 'gap', 20]);
    expect(getPageWindow(17, 20)).toEqual([1, 'gap', 16, 17, 18, 19, 20]);
  });

  it('en los extremos solo hay un hueco', () => {
    expect(getPageWindow(1, 20)).toEqual([1, 2, 'gap', 20]);
    expect(getPageWindow(20, 20)).toEqual([1, 'gap', 19, 20]);
  });
});

describe('buildPageHref', () => {
  it('conserva filtros, omite vacíos y añade el ancla', () => {
    expect(buildPageHref('/es/studio/users', { q: 'ana', role: undefined, page: 3 })).toBe(
      '/es/studio/users?q=ana&page=3',
    );
    expect(buildPageHref('/es/studio/system', { auditPage: pageParam(1) }, 'system-audit')).toBe(
      '/es/studio/system#system-audit',
    );
  });

  it('codifica caracteres especiales de la búsqueda', () => {
    expect(buildPageHref('/x', { q: 'a&b c' })).toBe('/x?q=a%26b+c');
  });
});
