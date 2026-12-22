import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@one/ui';
import { fmt, type Messages } from '@/i18n';
import { PAGE_SIZE_OPTIONS, getPageWindow, type PageInfo } from '@/lib/pagination';

type Labels = Messages['common']['pagination'];

interface BaseProps {
  info: PageInfo;
  labels: Labels;
  className?: string;
}

/** Modo servidor: cada página es un enlace (la URL conserva filtros y es compartible). */
interface LinkModeProps extends BaseProps {
  hrefFor: (page: number) => string;
  onPageChange?: never;
  onPageSizeChange?: never;
}

/** Modo cliente: cada página es un botón y, opcionalmente, se elige el tamaño de página. */
interface ButtonModeProps extends BaseProps {
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  hrefFor?: never;
}

export type PaginationProps = LinkModeProps | ButtonModeProps;

const ITEM =
  'grid h-8 min-w-8 place-items-center rounded-lg px-2 text-xs font-semibold tabular-nums transition';

/**
 * Barra de paginación accesible compartida por el sitio público (listados de profesiones,
 * tecnologías…) y Studio / Administración. Sus textos viven en `common.pagination`.
 * Muestra «Mostrando X–Y de Z», números con «…» y botones Anterior/Siguiente.
 * Sin hooks: funciona en Server Components (enlaces) y dentro de componentes cliente (botones).
 */
export function Pagination(props: PaginationProps) {
  const { info, labels, className } = props;
  if (!info.totalItems) return null;

  const pages = getPageWindow(info.page, info.totalPages);

  const control = (
    page: number,
    content: React.ReactNode,
    opts: { label: string; current?: boolean; disabled?: boolean },
  ) => {
    const cls = cn(
      ITEM,
      opts.current ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-paper hover:text-ink',
      opts.disabled && 'pointer-events-none opacity-40',
    );
    if (opts.disabled) {
      return (
        <span className={cls} aria-disabled="true" aria-label={opts.label}>
          {content}
        </span>
      );
    }
    if (props.hrefFor) {
      return (
        <Link
          href={props.hrefFor(page)}
          aria-label={opts.label}
          aria-current={opts.current ? 'page' : undefined}
          className={cls}
        >
          {content}
        </Link>
      );
    }
    return (
      <button
        type="button"
        onClick={() => props.onPageChange?.(page)}
        aria-label={opts.label}
        aria-current={opts.current ? 'page' : undefined}
        className={cls}
      >
        {content}
      </button>
    );
  };

  return (
    <nav
      aria-label={labels.label}
      className={cn('flex flex-wrap items-center justify-between gap-3 text-sm', className)}
    >
      <p className="text-xs font-medium text-muted" aria-live="polite">
        {fmt(labels.showing, { from: info.from, to: info.to, total: info.totalItems })}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        {props.onPageSizeChange ? (
          <label className="flex items-center gap-2 text-xs text-muted">
            {labels.perPage}
            <select
              value={info.pageSize}
              onChange={(e) => props.onPageSizeChange?.(Number(e.target.value))}
              className="input !w-auto !py-1 !pl-2 !pr-7 text-xs"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {info.totalPages > 1 ? (
          <ul className="flex items-center gap-1">
            <li>
              {control(info.page - 1, <ChevronLeft className="size-4" aria-hidden />, {
                label: labels.prev,
                disabled: info.page <= 1,
              })}
            </li>
            {pages.map((item, index) =>
              item === 'gap' ? (
                <li key={`gap-${index}`} className="px-1 text-xs text-muted">
                  <span aria-label={labels.gap}>…</span>
                </li>
              ) : (
                <li key={item}>
                  {control(item, item, {
                    label: fmt(labels.page, { n: item }),
                    current: item === info.page,
                  })}
                </li>
              ),
            )}
            <li>
              {control(info.page + 1, <ChevronRight className="size-4" aria-hidden />, {
                label: labels.next,
                disabled: info.page >= info.totalPages,
              })}
            </li>
          </ul>
        ) : null}
      </div>
    </nav>
  );
}
