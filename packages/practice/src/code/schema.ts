import { z } from 'zod';
import type { HtmlCheck } from './html';
import { checkValue, isCompiledLanguage, parseSignature, type CodeSignature } from './signature';

export const CODE_LANGUAGES = [
  'javascript',
  'typescript',
  'python',
  'sql',
  'html',
  'rust',
  'go',
  'csharp',
] as const;
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];

/** Firma tipada: obligatoria en Rust, Go y C# (ver `signature.ts`). */
const signatureSchema = z
  .object({
    params: z.array(z.string().min(1)).max(8),
    returns: z.string().min(1),
  })
  .strict();

/** Generador de argumentos aleatorios para los tests ocultos. */
export type ArgGen =
  | { type: 'int'; min: number; max: number }
  | { type: 'float'; min: number; max: number; decimals?: number }
  | { type: 'bool' }
  | { type: 'pick'; values: unknown[] }
  | { type: 'string'; alphabet?: string; minLength?: number; maxLength: number }
  | { type: 'array'; of: ArgGen; minLength?: number; maxLength: number }
  | { type: 'object'; fields: Record<string, ArgGen> }
  | { type: 'const'; value: unknown }
  /** Posición del elemento dentro del array que lo contiene (+offset): ids únicos. */
  | { type: 'index'; offset?: number }
  /** Fecha ISO (YYYY-MM-DD) entre dos fechas. */
  | { type: 'date'; from: string; to: string };

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'fecha YYYY-MM-DD');

export const argGenSchema: z.ZodType<ArgGen> = z.lazy(() =>
  z.union([
    z.object({ type: z.literal('int'), min: z.number().int(), max: z.number().int() }),
    z.object({
      type: z.literal('float'),
      min: z.number(),
      max: z.number(),
      decimals: z.number().int().min(0).max(8).optional(),
    }),
    z.object({ type: z.literal('bool') }),
    z.object({ type: z.literal('pick'), values: z.array(z.unknown()).min(1) }),
    z.object({
      type: z.literal('string'),
      alphabet: z.string().min(1).optional(),
      minLength: z.number().int().min(0).optional(),
      maxLength: z.number().int().min(0),
    }),
    z.object({
      type: z.literal('array'),
      of: argGenSchema,
      minLength: z.number().int().min(0).optional(),
      maxLength: z.number().int().min(0),
    }),
    z.object({ type: z.literal('object'), fields: z.record(z.string(), argGenSchema) }),
    z.object({ type: z.literal('const'), value: z.unknown() }),
    z.object({ type: z.literal('index'), offset: z.number().int().optional() }),
    z.object({ type: z.literal('date'), from: isoDate, to: isoDate }),
  ]),
);

const count = z.object({
  min: z.number().int().min(0).optional(),
  max: z.number().int().min(0).optional(),
  eq: z.number().int().min(0).optional(),
});

export const htmlCheckSchema: z.ZodType<HtmlCheck> = z.union([
  z
    .object({
      name: z.string().min(1),
      selector: z.string().min(1),
      count: count.optional(),
      text: z.string().optional(),
      textIncludes: z.string().optional(),
      attr: z
        .object({
          name: z.string().min(1),
          equals: z.string().optional(),
          exists: z.boolean().optional(),
        })
        .optional(),
    })
    .strict(),
  z
    .object({
      name: z.string().min(1),
      css: z
        .object({
          selector: z.string().min(1),
          property: z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]),
          value: z.union([z.string(), z.array(z.string()).min(1)]).optional(),
          valueIncludes: z.string().optional(),
          not: z.union([z.string(), z.array(z.string()).min(1)]).optional(),
          state: z.enum(['hover', 'focus', 'focus-visible', 'active']).optional(),
          media: z.string().min(1).optional(),
        })
        .strict(),
    })
    .strict(),
]);

/** Un dataset SQL: filas (objetos columna → valor) por tabla. */
const datasetSchema = z.record(z.string(), z.array(z.record(z.string(), z.unknown())));

const visibleTest = z
  .object({
    name: z.string().optional(),
    args: z.array(z.unknown()).optional(),
    /** SQL: datos de las tablas para este caso (equivale a `args: [data]`). */
    data: datasetSchema.optional(),
    expected: z.unknown(),
  })
  .transform(({ data, args, ...rest }) => ({ ...rest, args: data ? [data] : (args ?? []) }));

export const codeAuthoringSchema = z
  .object({
    title: z.string().optional(),
    instructions: z.string().min(1),
    language: z.enum(CODE_LANGUAGES),
    entry: z
      .string()
      .regex(/^[A-Za-z_][A-Za-z0-9_]*$/, 'nombre de función inválido')
      .default('solution'),
    starter: z.string().default(''),
    /** Solo SQL: el esquema (público) y si el orden de las filas importa. */
    sql: z
      .object({ schema: z.string().min(1), orderMatters: z.boolean().default(false) })
      .optional(),
    /** Solo HTML: comprobaciones visibles (el estudiante las ve y las ejecuta en su navegador). */
    html: z.object({ checks: z.array(htmlCheckSchema).min(1) }).optional(),
    /** Solo Rust, Go y C#: tipos de los parámetros y del resultado de la función. */
    signature: signatureSchema.optional(),
    visibleTests: z.array(visibleTest).default([]),
    hidden: z
      .object({
        count: z.number().int().min(1).max(50).default(8),
        /** Solo HTML: comprobaciones ocultas (requisitos del enunciado que no se listan). */
        checks: z.array(htmlCheckSchema).default([]),
        args: z.array(argGenSchema).default([]),
        /** SQL: generador del dataset aleatorio (equivale a `args: [data]`). */
        data: argGenSchema.optional(),
        reference: z.string().min(1),
        edgeCases: z
          .array(
            z.object({ args: z.array(z.unknown()).optional(), data: datasetSchema.optional() }),
          )
          .default([]),
      })
      .transform(({ data, edgeCases, args, checks, ...rest }) => ({
        checks,
        ...rest,
        args: data ? [data] : args,
        edgeCases: edgeCases.map((e) => ({ args: e.data ? [e.data] : (e.args ?? []) })),
      })),
    timeoutMs: z.number().int().min(100).max(10_000).default(2000),
  })
  .refine((a) => a.language !== 'sql' || a.sql, {
    message: 'un ejercicio SQL necesita `sql.schema`',
    path: ['sql'],
  })
  .refine((a) => a.language !== 'html' || a.html, {
    message: 'un ejercicio HTML necesita `html.checks`',
    path: ['html'],
  })
  .refine((a) => a.language === 'html' || a.visibleTests.length > 0, {
    message: 'necesita al menos un test visible',
    path: ['visibleTests'],
  })
  .refine((a) => !isCompiledLanguage(a.language) || a.signature, {
    message: 'un ejercicio en Rust, Go o C# necesita `signature` (tipos de parámetros y resultado)',
    path: ['signature'],
  });

export type CodeAuthoring = z.infer<typeof codeAuthoringSchema>;

export interface CodeSpec {
  kind: 'CODE';
  title?: string;
  instructions: string;
  language: CodeLanguage;
  entry: string;
  starter: string;
  sql?: { schema: string; orderMatters: boolean };
  html?: { checks: HtmlCheck[] };
  /** Solo Rust, Go y C#. Es pública: el estudiante ve los tipos en el código inicial. */
  signature?: CodeSignature;
  visibleTests: Array<{ name?: string; args: unknown[]; expected: unknown }>;
  hiddenCount: number;
  timeoutMs: number;
}

export interface CodeKey {
  kind: 'CODE';
  reference: string;
  args: ArgGen[];
  count: number;
  edgeCases: Array<{ args: unknown[] }>;
  /** Solo HTML. */
  htmlChecks?: HtmlCheck[];
}

export function splitCode(authoring: CodeAuthoring): {
  spec: CodeSpec;
  key: CodeKey;
  issues: string[];
} {
  const issues: string[] = [];
  const html = authoring.language === 'html';
  if (html && !authoring.hidden.checks.length)
    issues.push('hidden.checks: un ejercicio HTML necesita comprobaciones ocultas');
  if (
    !html &&
    authoring.language !== 'sql' &&
    !new RegExp(`\\b${authoring.entry}\\b`).test(authoring.hidden.reference)
  ) {
    issues.push(`hidden.reference: no define la función "${authoring.entry}"`);
  }
  if (isCompiledLanguage(authoring.language) && authoring.signature)
    issues.push(...checkSignatureData(authoring, authoring.signature));
  return {
    spec: {
      kind: 'CODE',
      title: authoring.title,
      instructions: authoring.instructions,
      language: authoring.language,
      entry: authoring.entry,
      starter: authoring.starter,
      ...(authoring.sql ? { sql: authoring.sql } : {}),
      ...(html && authoring.html ? { html: authoring.html } : {}),
      ...(authoring.signature ? { signature: authoring.signature } : {}),
      visibleTests: html ? [] : authoring.visibleTests,
      hiddenCount: html
        ? authoring.hidden.checks.length
        : authoring.hidden.count + authoring.hidden.edgeCases.length,
      timeoutMs: authoring.timeoutMs,
    },
    key: {
      kind: 'CODE',
      reference: authoring.hidden.reference,
      args: authoring.hidden.args,
      count: authoring.hidden.count,
      edgeCases: authoring.hidden.edgeCases,
      ...(html ? { htmlChecks: authoring.hidden.checks } : {}),
    },
    issues,
  };
}

/**
 * Comprueba que los datos del ejercicio encajan en la firma: así un error de autoría (un 2.5 donde
 * se declaró `int`) se detecta al importar y no como un fallo misterioso del estudiante.
 */
function checkSignatureData(authoring: CodeAuthoring, signature: CodeSignature): string[] {
  const parsed = parseSignature(signature);
  if (!parsed.ok) return parsed.errors;
  const { params, returns } = parsed.value;
  const issues: string[] = [];
  const checkArgs = (args: unknown[], where: string) => {
    if (args.length !== params.length) {
      issues.push(`${where}: tiene ${args.length} argumentos y la firma declara ${params.length}`);
      return;
    }
    params.forEach((node, i) => {
      const issue = checkValue(node, args[i], `argumento ${i + 1}`);
      if (issue) issues.push(`${where}: ${issue}`);
    });
  };
  authoring.visibleTests.forEach((t, i) => {
    checkArgs(t.args, `visibleTests[${i}]`);
    const issue = checkValue(returns, t.expected, 'expected');
    if (issue) issues.push(`visibleTests[${i}]: ${issue}`);
  });
  authoring.hidden.edgeCases.forEach((e, i) => checkArgs(e.args, `hidden.edgeCases[${i}]`));
  if (authoring.hidden.args.length && authoring.hidden.args.length !== params.length)
    issues.push(
      `hidden.args: define ${authoring.hidden.args.length} generadores y la firma declara ${params.length} parámetros`,
    );
  return issues;
}

/** Lo que recibe el navegador: la spec ya es pública (los tests ocultos no viajan). */
export type CodeView = CodeSpec;
