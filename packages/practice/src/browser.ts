/** Utilidades seguras para el navegador (sin zod ni dependencias de servidor). */
export { deepEqualTolerant, parseLooseNumber } from './text';
export { PY_HARNESS } from './code/harness';
export { SQL_CORE, validateStudentSql } from './code/sql';
export { sameOutput } from './code/compare';
export { isCompiledLanguage, COMPILED_LANGUAGES } from './code/signature';
export { runHtmlChecks, parseCss } from './code/html';
export type { HtmlCheck, HtmlCheckFailure, HtmlCheckResult } from './code/html';
