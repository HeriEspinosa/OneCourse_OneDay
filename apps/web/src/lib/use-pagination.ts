'use client';

import { useCallback, useMemo, useRef, useState, type RefObject } from 'react';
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
  /**
   * Asignar al contenedor de la lista: al cambiar de página, si su inicio quedó fuera de la vista
   * (por ejemplo, al pulsar «Siguiente» al pie), se desplaza hasta él.
   */
  anchorRef: RefObject<HTMLDivElement | null>;
}

/** Lleva la vista al inicio de la lista solo si ese inicio quedó por encima de la pantalla. */
function revealListStart(el: HTMLElement | null) {
  if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
}

/**
 * Paginación en el cliente para listas que ya están en memoria (filtradas o no).
 *
 * Paso a paso (guion de video):
 * 1. El componente pasa la lista completa ya filtrada y ordenada.
 * 2. `resetKey` resume los filtros activos; si cambia, se vuelve a la página 1 sin efectos extra.
 * 3. Cambiar el tamaño de página también vuelve a la página 1.
 * 4. Si al borrar elementos la página actual deja de existir, se acota a la última.
 * 5. Al cambiar de página, la vista vuelve al inicio de la lista (ver `anchorRef`).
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

  const anchorRef = useRef<HTMLDivElement | null>(null);

  const setPage = useCallback(
    (page: number) => {
      setState((prev) => ({ ...prev, page, resetKey }));
      revealListStart(anchorRef.current);
    },
    [resetKey],
  );
  const setPageSize = useCallback(
    (pageSize: number) => {
      setState({ page: 1, pageSize, resetKey });
      revealListStart(anchorRef.current);
    },
    [resetKey],
  );

  return { info, pageItems, setPage, setPageSize, anchorRef };
}
