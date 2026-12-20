import type { Locale } from '../locales';
import type { OneCheckIssue } from './one-check';

type Template = string;

/** Mensajes del ONE Check, compartidos por Studio, CLI y API. */
const MESSAGES: Record<Locale, Record<string, Template>> = {
  es: {
    'one.concepts.too-few': 'Un curso ONE necesita al menos {min} conceptos (tiene {count}).',
    'one.concepts.too-many':
      'Un curso ONE no puede tener más de {max} conceptos (tiene {count}): ya no cabe en un día.',
    'one.course.too-long': 'Ley "Un día": el curso dura {minutes} min y el máximo es {max} min.',
    'one.concept.duration-invalid': 'La duración estimada del concepto debe ser mayor que 0.',
    'one.concept.too-long':
      'Un concepto es una idea, no un capítulo: {minutes} min supera el máximo de {max} min.',
    'one.practice.missing': 'Ley "Una práctica": el concepto no tiene Ejecución (práctica).',
    'one.objective.missing': 'Falta el Objetivo (O): qué será capaz de HACER el estudiante.',
    'one.objective.vague-verb':
      'El Objetivo empieza con "{verb}", un verbo no observable. Usa un verbo de acción (crear, calcular, resolver…).',
    'one.objective.not-action-verb':
      'El Objetivo debería empezar con un verbo de acción en infinitivo (empieza con "{verb}").',
    'one.objective.too-long':
      'El Objetivo debe ser una sola frase verificable (máx. {max} caracteres).',
    'one.notion.too-short': 'La Noción (N) es demasiado corta: {words} palabras (mín. {min}).',
    'graph.course.orphan':
      'El curso no está conectado al grafo: asígnale al menos una rama, profesión, industria o tecnología.',
    'practice.invalid': 'Práctica inválida: {detail}',
    'i18n.course.missing': 'Falta la traducción del curso.',
    'i18n.concept.missing': 'Falta la traducción del concepto.',
    'seo.slug.invalid': 'Slug inválido "{slug}": usa minúsculas, números y guiones.',
    'seo.slug.duplicate': 'El slug "{slug}" está repetido dentro del curso.',
    'seo.slug.taken': 'El slug "{slug}" ya lo usa otro curso publicado.',
    'seo.title.length': 'Título SEO de {length} caracteres; lo ideal es entre {min} y {max}.',
    'seo.description.length':
      'Descripción SEO de {length} caracteres; lo ideal es entre {min} y {max}.',
    'seo.notion.thin': 'Contenido delgado para SEO: {words} palabras (recomendado {min}+).',
    'content.directive.unknown': 'Directiva desconocida "{name}".',
    'content.directive.missing-attr': 'La directiva "{name}" requiere el atributo "{attr}".',
    'content.image.alt-missing': 'Imagen sin texto alternativo (alt): {src}',
    'content.heading.h1': 'No uses H1 dentro de la Noción: el título del concepto ya es el H1.',
    'content.heading.skip': 'Salto de jerarquía de encabezados: de H{from} a H{to}.',
    'content.asset.missing': 'El recurso "{asset}" no existe.',
  },
  en: {
    'one.concepts.too-few': 'A ONE course needs at least {min} concepts (has {count}).',
    'one.concepts.too-many':
      'A ONE course cannot have more than {max} concepts (has {count}): it no longer fits in a day.',
    'one.course.too-long':
      '"One day" law: the course takes {minutes} min and the maximum is {max} min.',
    'one.concept.duration-invalid': 'The concept estimated duration must be greater than 0.',
    'one.concept.too-long':
      'A concept is one idea, not a chapter: {minutes} min exceeds the {max} min maximum.',
    'one.practice.missing': '"One practice" law: the concept has no Execution (practice).',
    'one.objective.missing': 'Missing Objective (O): what the learner will be able to DO.',
    'one.objective.vague-verb':
      'The Objective starts with "{verb}", a non-observable verb. Use an action verb (build, calculate, solve…).',
    'one.objective.not-action-verb':
      'The Objective should start with an action verb (starts with "{verb}").',
    'one.objective.too-long':
      'The Objective must be a single verifiable sentence (max {max} characters).',
    'one.notion.too-short': 'The Notion (N) is too short: {words} words (min {min}).',
    'graph.course.orphan':
      'The course is not connected to the graph: assign at least one branch, profession, industry or technology.',
    'practice.invalid': 'Invalid practice: {detail}',
    'i18n.course.missing': 'Missing course translation.',
    'i18n.concept.missing': 'Missing concept translation.',
    'seo.slug.invalid': 'Invalid slug "{slug}": use lowercase letters, numbers and hyphens.',
    'seo.slug.duplicate': 'Slug "{slug}" is repeated within the course.',
    'seo.slug.taken': 'Slug "{slug}" is already used by another published course.',
    'seo.title.length': 'SEO title has {length} characters; ideally between {min} and {max}.',
    'seo.description.length':
      'SEO description has {length} characters; ideally between {min} and {max}.',
    'seo.notion.thin': 'Thin content for SEO: {words} words (recommended {min}+).',
    'content.directive.unknown': 'Unknown directive "{name}".',
    'content.directive.missing-attr': 'Directive "{name}" requires the "{attr}" attribute.',
    'content.image.alt-missing': 'Image without alternative text (alt): {src}',
    'content.heading.h1': 'Do not use H1 inside the Notion: the concept title is already the H1.',
    'content.heading.skip': 'Heading hierarchy skip: from H{from} to H{to}.',
    'content.asset.missing': 'Asset "{asset}" does not exist.',
  },
};

export function describeIssue(issue: OneCheckIssue, locale: Locale): string {
  const template = MESSAGES[locale][issue.code] ?? issue.code;
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(issue.params?.[key] ?? ''));
}
