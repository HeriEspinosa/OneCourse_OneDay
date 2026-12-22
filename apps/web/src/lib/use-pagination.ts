'use client';

import { useCallback, useMemo, useState } from 'react';
import { getPageInfo, type PageInfo } from './pagination';

interface PaginationState {
  page: number;
  pageSize: number;
  resetKey: string;
}

export interface ClientPagination<T> {
  info: PageInfo;
  /** Elementos de la página visible. */
  pageItems: T[];
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
}

/**
 * Paginación en el cliente para listas que ya están en memoria (filtradas o no).
 *
 * Paso a paso (guion de video):
 * 1. El componente pasa la lista completa ya filtrada y ordenada.
 * 2. `resetKey` resume los filtros activos; si cambia, se vuelve a la página 1 sin efectos extra.
 * 3. Cambiar el tamaño de página también vuelve a la página 1.
 * 4. Si al borrar elementos la página actual deja de existir, se acota a la última.
 */
export function usePagination<T>(
  items: readonly T[],
  {
    initialPageSize = 10,
    initialPage = 1,
    resetKey = '',
  }: { initialPageSize?: number; initialPage?: number; resetKey?: string } = {},
): ClientPagination<T> {
  // `initialPage` solo se usa al montar (p. ej. para abrir en la página del elemento en edición).
  const [state, setState] = useState<PaginationState>({
    page: initialPage,
    pageSize: initialPageSize,
    resetKey,
  });
  const requestedPage = state.resetKey === resetKey ? state.page : 1;
  const info = getPageInfo(requestedPage, state.pageSize, items.length);

  const pageItems = useMemo(
    () => items.slice(info.skip, info.skip + info.pageSize),
    [items, info.skip, info.pageSize],
  );

  const setPage = useCallback(
    (page: number) => setState((prev) => ({ ...prev, page, resetKey })),
    [resetKey],
  );
  const setPageSize = useCallback(
    (pageSize: number) => setState({ page: 1, pageSize, resetKey }),
    [resetKey],
  );

  return { info, pageItems, setPage, setPageSize };
}
