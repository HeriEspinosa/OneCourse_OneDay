import path from 'node:path';
import { describeIssue, mapWithConcurrency, type Locale } from '@one/core';
import {
  courseSyncState,
  createApiKeys,
  createCertificates,
  ensureSuperAdmin,
  getDb,
  isSuperAdminEmail,
  publishCourse,
  reindexGraph,
  setCourseRelations,
  SUPER_ADMIN_EMAIL,
  upsertCourseDraft,
  upsertPaths,
  upsertSpecializations,
  upsertTerms,
  writeConcurrency,
} from '@one/db';
import { readContentFolder } from './content-folder';
import { selectVerificationRunner } from './verification-runner';

const [command, ...args] = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const positional = args.filter((a) => !a.startsWith('--'));
// pnpm ejecuta el script dentro del paquete; las rutas relativas se resuelven desde donde lo llamaste.
const cwd = process.env.INIT_CWD ?? process.cwd();
const repoRoot = path.resolve(import.meta.dirname, '../../..');

const color = {
  green: (s: string) => `\x1b[32m${s}\x1b[0m`,
  red: (s: string) => `\x1b[31m${s}\x1b[0m`,
  yellow: (s: string) => `\x1b[33m${s}\x1b[0m`,
  dim: (s: string) => `\x1b[2m${s}\x1b[0m`,
  bold: (s: string) => `\x1b[1m${s}\x1b[0m`,
};

async function importContent() {
  const root = positional[0] ? path.resolve(cwd, positional[0]) : path.join(repoRoot, 'content');
  const only = args.find((a) => a.startsWith('--only='))?.slice('--only='.length);
  const publish = !flags.has('--no-publish');
  const force = flags.has('--force');
  const lang: Locale = flags.has('--en') ? 'en' : 'es';
  const concurrency = parseConcurrency();
  // Antes de tocar la base: si se pidió Docker y no está listo, no se importa nada a medias.
  const verification = await selectVerificationRunner(args, process.env.CODE_RUNNER);
  const db = getDb();

  console.log(color.bold(`\nONE · importando contenido desde ${root}\n`));
  const admin = await ensureSuperAdmin(db);
  console.log(`  ${color.green('✓')} super administrador: ${admin.email} (${admin.role})`);
  const bundle = await readContentFolder(root, only);

  if (bundle.terms.length) {
    await upsertTerms(db, bundle.terms);
    console.log(`  ${color.green('✓')} ${bundle.terms.length} nodos de taxonomía`);
  }

  // Cursos en paralelo (limitado al pool): el costo dominante es la latencia de red de cada consulta.
  // Importación incremental: un curso ya publicado tal cual no se reescribe ni se republica.
  // Con --force se procesan todos (p. ej. tras cambiar cómo se compilan las Nociones o el ONE Check).
  const states = await mapWithConcurrency(bundle.courses, concurrency, async (course) =>
    force ? null : courseSyncState(db, course, course.relations),
  );
  const changed = bundle.courses.filter((_, i) => !states[i]?.upToDate);
  const changedIds = await mapWithConcurrency(changed, concurrency, (course) =>
    upsertCourseDraft(db, course),
  );
  // Las relaciones van después de TODOS los borradores porque apuntan a otros cursos.
  const relinked = bundle.courses.filter((_, i) => !states[i]?.relationsUpToDate);
  await mapWithConcurrency(relinked, concurrency, (course) =>
    setCourseRelations(db, course.key, course.relations),
  );
  const unchanged = bundle.courses.length - changed.length;
  console.log(
    `  ${color.green('✓')} ${changed.length} cursos en borrador ${color.dim(`(${concurrency} en paralelo)`)}` +
      (unchanged
        ? ` · ${unchanged} sin cambios ${color.dim('(ya publicados; --force para republicar)')}`
        : ''),
  );

  if (bundle.paths.length) await upsertPaths(db, bundle.paths);
  if (bundle.specializations.length) await upsertSpecializations(db, bundle.specializations);
  console.log(
    `  ${color.green('✓')} ${bundle.paths.length} rutas · ${bundle.specializations.length} especializaciones`,
  );

  let failed = 0;
  const tags = new Set<string>(['catalog', 'graph', 'search']);
  if (publish) {
    console.log(color.bold('\nONE Check\n'));
    console.log(`  ${color.dim(`· código de referencia: ${verification.description}`)}`);
    // Cada curso se imprime al terminar, así que el orden puede variar entre ejecuciones.
    if (!changed.length)
      console.log(`  ${color.dim('· nada que publicar: el contenido coincide con lo publicado')}`);
    await mapWithConcurrency(changed, concurrency, async (course, index) => {
      const result = await publishCourse(db, changedIds[index]!, {
        runner: verification.runner,
      });
      const status = result.published ? color.green('PUBLICADO') : color.red('RECHAZADO');
      // Un solo console.log por curso: con tareas en paralelo, sus líneas no se intercalan con las de otro.
      const lines = [
        `  ${status} ${course.key} ${color.dim(`(${result.report.totalMinutes} min · ${result.locales.join(', ')})`)}`,
      ];
      for (const issue of result.report.issues) {
        const where = [issue.locale, issue.concept].filter(Boolean).join(' · ');
        const mark = issue.severity === 'error' ? color.red('✗') : color.yellow('!');
        lines.push(`     ${mark} ${describeIssue(issue, lang)} ${color.dim(where)}`);
      }
      console.log(lines.join('\n'));
      result.tags.forEach((t) => tags.add(t));
      if (!result.published) failed++;
    });
  }

  await reindexGraph(db);
  console.log(`\n  ${color.green('✓')} índice de búsqueda actualizado`);
  await notifySite(tags);
  console.log('');
  await db.$disconnect();
  if (failed) process.exit(1);
}

/**
 * Cursos que se procesan a la vez: `--concurrency=N` o, por defecto, lo que permite el pool
 * de conexiones (`DB_POOL_MAX` − 1). Con 1 se recupera el comportamiento secuencial.
 */
function parseConcurrency(): number {
  const raw = args.find((a) => a.startsWith('--concurrency='))?.slice('--concurrency='.length);
  if (raw === undefined) return writeConcurrency();
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) {
    console.error(
      color.red(`--concurrency debe ser un entero mayor o igual a 1 (recibido: ${raw}).`),
    );
    process.exit(1);
  }
  return Math.min(value, writeConcurrency());
}

/** Máximo de etiquetas por petición que acepta `/api/revalidate` (si se supera, responde 400). */
const REVALIDATE_BATCH = 50;

/**
 * Pide a la web que invalide su caché (si está levantada). No falla si no responde.
 * Hay una etiqueta por curso publicado, así que una importación grande se envía en varios lotes.
 */
async function notifySite(tags: Set<string>) {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '');
  const secret = process.env.REVALIDATE_SECRET?.trim();
  if (!site || !secret) return;
  const pending = [...tags];
  try {
    for (let i = 0; i < pending.length; i += REVALIDATE_BATCH) {
      const res = await fetch(`${site}/api/revalidate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags: pending.slice(i, i + REVALIDATE_BATCH) }),
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) {
        console.log(`  ${color.yellow('!')} caché del sitio no invalidada (${res.status})`);
        return;
      }
    }
    console.log(`  ${color.green('✓')} caché del sitio invalidada`);
  } catch {
    console.log(`  ${color.dim('· el sitio no está levantado: la caché se renovará al iniciar')}`);
  }
}

async function grant() {
  const [email, role = 'ADMIN'] = positional;
  if (!email || !['LEARNER', 'EDITOR', 'ADMIN'].includes(role)) {
    console.error('Uso: pnpm admin:grant <email> [ADMIN|EDITOR|LEARNER]');
    process.exit(1);
  }
  if (isSuperAdminEmail(email) && role !== 'ADMIN') {
    console.error(
      color.red(`${SUPER_ADMIN_EMAIL} es el super administrador y siempre mantiene el rol ADMIN.`),
    );
    process.exit(1);
  }
  const db = getDb();
  const user = isSuperAdminEmail(email)
    ? await ensureSuperAdmin(db)
    : await db.user.update({ where: { email }, data: { role: role as 'ADMIN' } }).catch(() => null);
  if (!user) {
    console.error(
      color.red(`No existe un usuario con email ${email}. Inicia sesión en la web primero.`),
    );
    process.exit(1);
  }
  console.log(color.green(`✓ ${email} ahora es ${role}`));
  await db.$disconnect();
}

async function apiKey() {
  const [orgSlug, name = 'default'] = positional;
  if (!orgSlug) {
    console.error('Uso: pnpm --filter @one/cli apikey <organizacion> [nombre]');
    process.exit(1);
  }
  const db = getDb();
  const org = await db.organization.upsert({
    where: { slug: orgSlug },
    create: { slug: orgSlug, name: orgSlug, domains: [] },
    update: {},
  });
  const { key, record } = await createApiKeys(db).issue({ organizationId: org.id, name });
  console.log(color.bold(`\nAPI key para ${org.name} (${record.prefix}…)`));
  console.log(`\n  ${key}\n`);
  console.log(color.yellow('  Guárdala ahora: no se volverá a mostrar.\n'));
  await db.$disconnect();
}

/** Revoca un certificado (fraude comprobado o error de emisión). La verificación pública lo mostrará como revocado. */
async function revoke() {
  const [code, ...reasonParts] = positional;
  const reason = reasonParts.join(' ').trim();
  if (!code || !reason) {
    console.error('Uso: pnpm cert:revoke <código> <motivo>');
    process.exit(1);
  }
  const db = getDb();
  const row = await createCertificates(db).revoke(code, reason);
  if (!row) {
    console.error(color.red(`No existe el certificado ${code}.`));
    process.exit(1);
  }
  console.log(color.green(`✓ ${row.code} revocado: ${reason}`));
  await db.$disconnect();
}

const commands: Record<string, () => Promise<void>> = {
  import: importContent,
  grant,
  apikey: apiKey,
  revoke,
};
const run = command ? commands[command] : undefined;
if (!run) {
  console.error(
    'Comandos: import [carpeta] [--only=<curso>] [--no-publish] [--force] [--docker[=imagen]] [--concurrency=N] · grant <email> <rol> · apikey <org> [nombre] · revoke <código> <motivo>',
  );
  process.exit(1);
}
run().catch((error) => {
  console.error(color.red(String(error?.stack ?? error)));
  process.exit(1);
});
