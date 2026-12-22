/**
 * Utilidades puras de paginación compartidas por el sitio público, Studio y Administración.
 *
 * Paso a paso (guion de video):
 * 1. La página llega como texto desde la URL (`?page=3`) o desde el estado del componente.
 * 2. `parsePageParam` la convierte en un entero ≥ 1; cualquier valor inválido vuelve a la página 1.
 * 3. `getPageInfo` calcula total de páginas, rango visible («11–20 de 57») y el `skip` para la base de datos.
 * 4. `getPageWindow` decide qué números mostrar en la barra, usando «…» para no saturar la interfaz.
 */

/** Tamaños de página que ofrece el selector de las listas de Studio. */
export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

/** Tamaño por defecto de las tablas administrativas paginadas en el servidor. */
export const DEFAULT_ADMIN_PAGE_SIZE = 20;

export interface PageInfo {
  /** Página actual ya acotada al rango válido (1…totalPages). */
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  /** Desplazamiento para la consulta (`skip` en Prisma). */
  skip: number;
  /** Primer elemento visible (base 1); 0 cuando no hay elementos. */
  from: number;
  /** Último elemento visible (base 1); 0 cuando no hay elementos. */
  to: number;
}

/** Marcador de hueco en la barra de páginas («…»). */
export type PageWindowItem = number | 'gap';

/** Convierte un parámetro de URL en número de página válido (entero ≥ 1). */
export function parsePageParam(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
}

/** Calcula los datos derivados de la paginación acotando la página al rango existente. */
export function getPageInfo(page: number, pageSize: number, totalItems: number): PageInfo {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const safeTotal = Math.max(0, Math.floor(totalItems));
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeSize));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  const skip = (current - 1) * safeSize;
  return {
    page: current,
    pageSize: safeSize,
    totalItems: safeTotal,
    totalPages,
    skip,
    from: safeTotal ? skip + 1 : 0,
    to: Math.min(skip + safeSize, safeTotal),
  };
}

/** Devuelve el tramo de elementos de la página indicada (paginación en el cliente). */
export function paginate<T>(items: readonly T[], page: number, pageSize: number): T[] {
  const info = getPageInfo(page, pageSize, items.length);
  return items.slice(info.skip, info.skip + info.pageSize);
}

/**
 * Números de página a mostrar: siempre la primera, la última y `siblings` vecinas de la actual.
 * Ejemplo con 20 páginas en la 10: [1, 'gap', 9, 10, 11, 'gap', 20].
 */
export function getPageWindow(page: number, totalPages: number, siblings = 1): PageWindowItem[] {
  const total = Math.max(1, Math.floor(totalPages));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), total);
  // Si caben todas (primera + última + actual + vecinos + 2 huecos), se muestran sin «…».
  if (total <= siblings * 2 + 5) return Array.from({ length: total }, (_, i) => i + 1);

  const start = Math.max(2, current - siblings);
  const end = Math.min(total - 1, current + siblings);
  const items: PageWindowItem[] = [1];
  // Un hueco de una sola página se muestra como número: «…» nunca oculta un único elemento.
  if (start > 3) items.push('gap');
  else if (start === 3) items.push(2);
  for (let p = start; p <= end; p += 1) items.push(p);
  if (end < total - 2) items.push('gap');
  else if (end === total - 2) items.push(total - 1);
  items.push(total);
  return items;
}

/**
 * Construye la URL de una página conservando los filtros activos.
 * Los valores vacíos o `undefined` se omiten para mantener URLs limpias y compartibles;
 * `anchor` añade `#seccion` para que el navegador vuelva a la sección paginada.
 */
export function buildPageHref(
  base: string,
  params: Record<string, string | number | undefined>,
  anchor?: string,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return `${base}${qs ? `?${qs}` : ''}${anchor ? `#${anchor}` : ''}`;
}

/** Valor del parámetro `page` para una URL: la página 1 se omite. */
export function pageParam(page: number): number | undefined {
  return page > 1 ? page : undefined;
}
