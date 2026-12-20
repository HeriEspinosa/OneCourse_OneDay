/** Navegador → /api/log (sin dependencias). Como mucho 5 informes por página, para no inundar. */
let sent = 0;

export function reportClientError(
  kind: 'boundary' | 'global' | 'unhandledrejection' | 'error',
  error: unknown,
) {
  if (typeof window === 'undefined' || sent >= 5) return;
  sent++;
  const e =
    error instanceof Error ? error : new Error(typeof error === 'string' ? error : 'Unknown error');
  const body = JSON.stringify({
    kind,
    message: e.message.slice(0, 2000),
    name: e.name,
    stack: e.stack?.slice(0, 20_000),
    digest: (error as { digest?: string } | null)?.digest,
    path: window.location.pathname,
  });
  const blob = new Blob([body], { type: 'application/json' });
  if (!navigator.sendBeacon?.('/api/log', blob)) {
    void fetch('/api/log', {
      method: 'POST',
      body,
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
    }).catch(() => undefined);
  }
}
