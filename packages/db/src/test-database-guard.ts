/**
 * Guarda de los tests de integración de `@one/db`.
 *
 * Los tests de integración crean y borran usuarios, cursos e intentos reales. El `.env` de la raíz
 * del monorepo puede apuntar a la base de PRODUCCIÓN, y `vitest.config.ts` lo carga; sin esta guarda,
 * un `pnpm test` desde la raíz escribiría en esa base. La guarda se ejecuta al cargar la configuración
 * de Vitest y detiene la corrida completa antes de que se abra cualquier conexión.
 *
 * Regla: solo se aceptan bases locales (`localhost`, `127.0.0.1`, `::1` o un socket Unix).
 * No existe forma de saltársela a propósito: para probar contra otra base, se levanta en local.
 */

/** Hosts que siempre resuelven a la propia máquina. */
const LOCAL_HOSTS: ReadonlySet<string> = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

/**
 * Comando de ejemplo que se muestra en el error para correr los tests contra el Postgres de docker-compose.
 * Es el mismo de docs/TECHNICAL.md: también vacía las variables que avisarían al sitio publicado.
 */
const LOCAL_TEST_COMMAND =
  'DATABASE_URL="postgresql://one:one@localhost:5440/onecourse" NEXT_PUBLIC_SITE_URL="" REVALIDATE_SECRET="" pnpm --filter @one/db test';

export class NonLocalTestDatabaseError extends Error {
  constructor(reason: string) {
    super(
      [
        `Tests de @one/db detenidos: ${reason}`,
        'Estos tests escriben y borran datos reales; solo pueden correr contra una base local.',
        `Levanta la base local (pnpm db:up) y ejecuta, por ejemplo: ${LOCAL_TEST_COMMAND}`,
      ].join('\n'),
    );
    this.name = 'NonLocalTestDatabaseError';
  }
}

/** Un host es local si está en la lista fija o es la ruta absoluta de un socket Unix. */
function isLocalHost(host: string): boolean {
  return LOCAL_HOSTS.has(host.toLowerCase()) || host.startsWith('/');
}

/**
 * Lanza `NonLocalTestDatabaseError` si `connectionString` no apunta a una base local.
 *
 * - Sin URL (variable vacía o ausente) no hay nada que proteger: los tests de integración se omiten solos.
 * - Una URL que no se puede interpretar se rechaza: ante la duda, no se corre.
 * - También se revisa el parámetro `?host=`, porque `pg` lo usa por encima del host de la URL.
 *
 * El mensaje nunca incluye la URL ni el host recibidos: podrían contener credenciales.
 */
export function assertLocalTestDatabase(connectionString: string | undefined): void {
  if (!connectionString) return;

  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    throw new NonLocalTestDatabaseError('DATABASE_URL no es una URL de conexión válida.');
  }

  if (url.protocol !== 'postgresql:' && url.protocol !== 'postgres:') {
    throw new NonLocalTestDatabaseError('DATABASE_URL no es una URL de PostgreSQL.');
  }

  const hostParams = url.searchParams.getAll('host');
  const hosts = [url.hostname, ...hostParams].filter((host) => host !== '');
  if (hosts.length === 0 || !hosts.every(isLocalHost)) {
    throw new NonLocalTestDatabaseError('DATABASE_URL apunta a un servidor que no es local.');
  }
}
