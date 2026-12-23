import type { CodeLanguage } from './schema';
import type { CodeSignature } from './signature';

/** Puerto de ejecución de código. Producción: microVM aislada (Vercel Sandbox). */
export interface CodeRunRequest {
  language: CodeLanguage;
  code: string;
  entry: string;
  cases: Array<{ args: unknown[] }>;
  timeoutMs: number;
  /** Solo SQL: esquema de las tablas (cada caso trae sus datos en `args[0]`). */
  sql?: { schema: string };
  /** Solo lenguajes compilados (Rust, Go, C#): tipos de los parámetros y del resultado. */
  signature?: CodeSignature;
}

export type CaseOutcome =
  { ok: true; value: unknown; ms: number } | { ok: false; error: string; ms: number };

export interface CodeRunResult {
  cases: CaseOutcome[];
  compileError?: string;
}

export interface CodeRunner {
  readonly name: string;
  /** true solo si cada ejecución corre en un entorno aislado del servidor. */
  readonly isolated: boolean;
  run(request: CodeRunRequest): Promise<CodeRunResult>;
}

/** Tiempo total máximo de una ejecución: por caso + arranque. */
export function totalBudgetMs(request: Pick<CodeRunRequest, 'timeoutMs' | 'cases'>): number {
  return request.timeoutMs * Math.max(1, request.cases.length) + 5_000;
}

/**
 * Tiempo máximo de compilación para los lenguajes compilados. Es aparte del tiempo de ejecución:
 * C# en frío (primer `dotnet build` de una máquina nueva) puede tardar más de 15 segundos.
 */
export const COMPILE_BUDGET_MS = { rust: 60_000, go: 60_000, csharp: 120_000 } as const;

/** Resultado uniforme cuando el proceso termina sin dejar un resultado legible. */
export function interruptedResult(
  request: Pick<CodeRunRequest, 'cases'>,
  detail?: string,
): CodeRunResult {
  return {
    cases: request.cases.map(() => ({
      ok: false as const,
      error: 'Ejecución interrumpida (tiempo o memoria agotados)',
      ms: 0,
    })),
    compileError: detail || undefined,
  };
}

/** Si el programa terminó antes de tiempo, los casos que faltan se marcan como interrumpidos. */
export function completeCases(
  result: CodeRunResult,
  request: Pick<CodeRunRequest, 'cases'>,
): CodeRunResult {
  const cases = request.cases.map(
    (_, i): CaseOutcome =>
      result.cases[i] ?? {
        ok: false,
        error: 'Ejecución interrumpida (tiempo o memoria agotados)',
        ms: 0,
      },
  );
  return { ...result, cases };
}
