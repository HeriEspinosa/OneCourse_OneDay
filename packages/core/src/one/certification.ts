/**
 * Certificación ONE: cómo se convierte la práctica en una credencial verificable.
 *
 * Un certificado ONE no se "compra" ni se obtiene por ver lecciones: se gana con evidencia.
 * Todas las reglas se evalúan en el servidor a partir de intentos calificados (nunca del navegador).
 *
 * Certificado de Ruta — cuatro requisitos:
 *   1. Dominio      → todos los conceptos de todos los cursos de la ruta aprobados (umbral del concepto, 80 % por defecto).
 *   2. Excelencia   → dominio medio (mejor nota por concepto) ≥ 85 % en la ruta.
 *   3. Integridad   → cada concepto tiene al menos una aprobación limpia (sin señales de integridad).
 *   4. Ritmo ONE    → al menos tantos días ONE distintos con aprobaciones en la ruta como cursos tiene
 *                     (la ley "Un día": un curso por día, aprendizaje espaciado).
 *
 * Certificado de Especialización — tres requisitos:
 *   1. Rutas        → todos los certificados de ruta de la especialización emitidos.
 *   2. Excelencia   → dominio medio ≥ 85 % sobre todos los conceptos de la especialización.
 *   3. Consolidación → por cada ruta, al menos un concepto vuelto a aprobar (variante nueva)
 *                     7 días o más después de emitido su certificado: práctica de recuperación espaciada.
 */

export const CERTIFICATION_RULES = Object.freeze({
  /** Sube la versión si cambian las reglas: los certificados emitidos guardan la suya. */
  version: 1,
  path: {
    minAverageScore: 0.85,
    /** Días ONE distintos exigidos por cada curso de la ruta. */
    daysPerCourse: 1,
  },
  specialization: {
    minAverageScore: 0.85,
    consolidationDelayDays: 7,
    consolidationsPerPath: 1,
  },
});

export type CertificateKind = 'PATH' | 'SPECIALIZATION';

export type PathRequirementId = 'mastery' | 'excellence' | 'integrity' | 'rhythm';
export type SpecializationRequirementId = 'paths' | 'excellence' | 'consolidation';

export interface CertificationRequirement<Id extends string = string> {
  id: Id;
  met: boolean;
  /** Valor actual y meta (mismas unidades) para mostrar el progreso. */
  current: number;
  target: number;
}

export interface CertificationVerdict<Id extends string = string> {
  eligible: boolean;
  requirements: CertificationRequirement<Id>[];
  /** Dominio medio 0..1 (mejor nota por concepto; los no intentados cuentan 0). */
  averageScore: number;
  /** Fracción 0..1 de requisitos cumplidos, para barras de progreso. */
  progress: number;
}

/** Evidencia del estudiante en un concepto. */
export interface ConceptEvidence {
  passed: boolean;
  bestScore: number;
  /** Al menos una aprobación sin señales de integridad. */
  cleanPass: boolean;
}

export interface PathCertificationInput {
  /** Conceptos de cada curso de la ruta (ids). */
  courses: Array<{ conceptIds: string[] }>;
  evidence: ReadonlyMap<string, ConceptEvidence>;
  /** Días UTC distintos con al menos una práctica aprobada de la ruta. */
  activeDays: number;
}

const round = (n: number) => Math.round(n * 10_000) / 10_000;

function verdict<Id extends string>(
  requirements: CertificationRequirement<Id>[],
  averageScore: number,
): CertificationVerdict<Id> {
  const met = requirements.filter((r) => r.met).length;
  return {
    eligible: requirements.length > 0 && met === requirements.length,
    requirements,
    averageScore: round(averageScore),
    progress: requirements.length ? round(met / requirements.length) : 0,
  };
}

export function averageMastery(
  conceptIds: readonly string[],
  evidence: ReadonlyMap<string, ConceptEvidence>,
): number {
  if (!conceptIds.length) return 0;
  return (
    conceptIds.reduce(
      (sum, id) => sum + Math.min(1, Math.max(0, evidence.get(id)?.bestScore ?? 0)),
      0,
    ) / conceptIds.length
  );
}

export function evaluatePathCertificate(
  input: PathCertificationInput,
  rules = CERTIFICATION_RULES,
): CertificationVerdict<PathRequirementId> {
  const conceptIds = [...new Set(input.courses.flatMap((c) => c.conceptIds))];
  const total = conceptIds.length;
  const passed = conceptIds.filter((id) => input.evidence.get(id)?.passed).length;
  const clean = conceptIds.filter((id) => input.evidence.get(id)?.cleanPass).length;
  const average = averageMastery(conceptIds, input.evidence);
  const courseCount = input.courses.filter((c) => c.conceptIds.length > 0).length;
  const daysTarget = courseCount * rules.path.daysPerCourse;

  // Una ruta sin conceptos publicados no certifica nada.
  const empty = total === 0;
  return verdict<PathRequirementId>(
    [
      { id: 'mastery', met: !empty && passed === total, current: passed, target: total },
      {
        id: 'excellence',
        met: !empty && average >= rules.path.minAverageScore - 1e-9,
        current: round(average),
        target: rules.path.minAverageScore,
      },
      { id: 'integrity', met: !empty && clean === total, current: clean, target: total },
      {
        id: 'rhythm',
        met: !empty && input.activeDays >= daysTarget,
        current: Math.min(input.activeDays, daysTarget),
        target: daysTarget,
      },
    ],
    average,
  );
}

export interface SpecializationCertificationInput {
  paths: Array<{
    /** Fecha de emisión del certificado de la ruta, o null si aún no lo tiene. */
    certifiedAt: Date | null;
    /** Fechas de aprobaciones en conceptos de la ruta (para la consolidación). */
    passDates: readonly Date[];
  }>;
  /** Todos los conceptos de la especialización (sin repetir). */
  conceptIds: readonly string[];
  evidence: ReadonlyMap<string, ConceptEvidence>;
}

/** ¿Cuántas aprobaciones de consolidación tiene una ruta? (aprobadas ≥ N días después de certificarla). */
export function consolidationsFor(
  certifiedAt: Date | null,
  passDates: readonly Date[],
  rules = CERTIFICATION_RULES,
): number {
  if (!certifiedAt) return 0;
  const from = certifiedAt.getTime() + rules.specialization.consolidationDelayDays * 86_400_000;
  return passDates.filter((d) => d.getTime() >= from).length;
}

/** Fecha desde la que una ruta certificada acepta su repaso de consolidación. */
export function consolidationOpensAt(certifiedAt: Date, rules = CERTIFICATION_RULES): Date {
  return new Date(certifiedAt.getTime() + rules.specialization.consolidationDelayDays * 86_400_000);
}

export function evaluateSpecializationCertificate(
  input: SpecializationCertificationInput,
  rules = CERTIFICATION_RULES,
): CertificationVerdict<SpecializationRequirementId> {
  const pathCount = input.paths.length;
  const certified = input.paths.filter((p) => p.certifiedAt).length;
  const consolidated = input.paths.filter(
    (p) =>
      consolidationsFor(p.certifiedAt, p.passDates, rules) >=
      rules.specialization.consolidationsPerPath,
  ).length;
  const average = averageMastery(input.conceptIds, input.evidence);
  const empty = pathCount === 0 || input.conceptIds.length === 0;

  return verdict<SpecializationRequirementId>(
    [
      {
        id: 'paths',
        met: !empty && certified === pathCount,
        current: certified,
        target: pathCount,
      },
      {
        id: 'excellence',
        met: !empty && average >= rules.specialization.minAverageScore - 1e-9,
        current: round(average),
        target: rules.specialization.minAverageScore,
      },
      {
        id: 'consolidation',
        met: !empty && consolidated === pathCount,
        current: consolidated,
        target: pathCount,
      },
    ],
    average,
  );
}

// ─── Código de verificación ────────────────────────────────────────────────

/** Base32 de Crockford: sin I, L, O ni U (no se confunden al dictarlos o copiarlos). */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/** Código público legible: ONE-R-XXXX-XXXX-XXXX (R = ruta, E = especialización). 60 bits aleatorios. */
export function formatCertificateCode(kind: CertificateKind, randomBytes: Uint8Array): string {
  if (randomBytes.length < 8) throw new Error('se necesitan al menos 8 bytes aleatorios');
  let bits = 0n;
  for (const byte of randomBytes.slice(0, 8)) bits = (bits << 8n) | BigInt(byte);
  let chars = '';
  for (let i = 0; i < 12; i++) {
    chars += ALPHABET[Number(bits & 31n)];
    bits >>= 5n;
  }
  return `ONE-${kind === 'PATH' ? 'R' : 'E'}-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

const CODE_RE = /^ONE-[RE]-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/;

/** Normaliza lo que escribe una persona (minúsculas, O→0, I/L→1) y valida el formato. */
export function normalizeCertificateCode(input: string): string | null {
  const code = input
    .trim()
    .toUpperCase()
    .replace(/[\s_]+/g, '-')
    .replace(/(?<=ONE-[RE]-.*)[O]/g, '0')
    .replace(/(?<=ONE-[RE]-.*)[IL]/g, '1');
  return CODE_RE.test(code) ? code : null;
}
