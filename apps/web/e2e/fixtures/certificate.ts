/**
 * Fixture e2e de la Certificación ONE. Playwright lo ejecuta con tsx (ver certificates.spec.ts).
 *
 *   issue <email> [nombre]   Crea a la persona, siembra evidencia completa de la ruta «Ventas consultivas»
 *                            (dos cursos aprobados en dos días ONE distintos) y emite el certificado con el
 *                            motor real. Imprime en la última línea `{"code":"ONE-R-…"}`.
 *   cleanup <email>          Borra a la persona; sus intentos, progreso y certificados se borran en cascada.
 *
 * Solo toca la base local de desarrollo o de CI (la de DATABASE_URL).
 */
import { randomUUID } from 'node:crypto';
import { createCertificates } from '@one/db/certificates';
import { getDb } from '@one/db/client';
import { daysAgo, passCourse } from '@one/db/testing';

const PATH_KEY = 'ventas-consultivas';

async function issue(email: string, name: string) {
  const db = getDb();
  const user = await db.user.create({ data: { id: randomUUID(), name, email } });
  await passCourse(db, user.id, 'descubrimiento-de-clientes', daysAgo(3));
  await passCourse(db, user.id, 'objeciones-de-precio', daysAgo(2), { score: 0.9 });
  const issued = await createCertificates(db).issueEligible(user.id);
  const certificate = issued.find((c) => c.refKey === PATH_KEY);
  if (!certificate) throw new Error(`No se emitió el certificado de la ruta ${PATH_KEY}`);
  console.log(JSON.stringify({ code: certificate.code }));
}

async function cleanup(email: string) {
  await getDb().user.deleteMany({ where: { email } });
}

const [command, email, name = 'Ada E2E'] = process.argv.slice(2);
if (!email || (command !== 'issue' && command !== 'cleanup')) {
  console.error('Uso: certificate.ts issue <email> [nombre] | cleanup <email>');
  process.exit(1);
}

try {
  await (command === 'issue' ? issue(email, name) : cleanup(email));
  process.exit(0);
} catch (error) {
  console.error(error);
  process.exit(1);
}
