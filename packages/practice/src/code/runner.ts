import type { CodeLanguage } from './schema';

/** Puerto de ejecución de código. Producción: microVM aislada (Vercel Sandbox). */
export interface CodeRunRequest {
  language: CodeLanguage;
  code: string;
  entry: string;
  cases: Array<{ args: unknown[] }>;
  timeoutMs: number;
  /** Solo SQL: esquema de las tablas (cada caso trae sus datos en `args[0]`). */
  sql?: { schema: string };
}

export type CaseOutcome =
  | { ok: true; value: unknown; ms: number }
  | { ok: false; error: string; ms: number };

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
