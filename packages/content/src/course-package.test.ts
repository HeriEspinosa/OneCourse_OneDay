import { describe, expect, it } from 'vitest';
import { COURSE_PACKAGE_TEMPLATE_YAML, parseCoursePackageText, readCourseFiles } from './course-package';

describe('readCourseFiles', () => {
  it('lee una carpeta de un solo curso con frontmatter de minutos y práctica YAML', () => {
    const res = readCourseFiles([
      {
        path: 'mi-curso/course.yaml',
        content: `level: INTERMEDIATE
terms: [tecnologia]
translations:
  es:
    title: SQL en un día
    summary: Aprende SQL
`,
      },
      {
        path: 'mi-curso/01-consultas/es.md',
        content: `---
title: Consultas básicas
slug: consultas-basicas
objective: Escribir consultas SELECT con filtros.
minutes: 45
---
Contenido de la noción.
`,
      },
      {
        path: 'mi-curso/01-consultas/practice.yaml',
        content: `type: QUIZ
content:
  es:
    title: Test
    items: []
`,
      },
    ]);

    expect(res.errors).toEqual([]);
    expect(res.courses).toHaveLength(1);
    const course = res.courses[0] as {
      key: string;
      level: string;
      concepts: Array<{ key: string; minutes: number; practice?: { type: string } }>;
    };
    expect(course.key).toBe('mi-curso');
    expect(course.level).toBe('INTERMEDIATE');
    expect(course.concepts[0]?.key).toBe('consultas');
    expect(course.concepts[0]?.minutes).toBe(45);
    expect(course.concepts[0]?.practice?.type).toBe('QUIZ');
  });

  it('detecta varios cursos y normaliza separadores de rutas Windows', () => {
    const res = readCourseFiles([
      {
        path: 'content\\courses\\curso-a\\course.yaml',
        content: 'translations:\n  es:\n    title: Curso A\n',
      },
      {
        path: 'content\\courses\\curso-a\\01-uno\\es.md',
        content: '---\ntitle: Uno\nobjective: Crear uno.\n---\nTexto.',
      },
      {
        path: 'content\\courses\\curso-b\\course.yaml',
        content: 'translations:\n  en:\n    title: Course B\n',
      },
      {
        path: 'content\\courses\\curso-b\\01-one\\en.md',
        content: '---\ntitle: One\nobjective: Build one.\n---\nText.',
      },
      {
        path: 'content\\courses\\curso-b\\01-one\\concept.yaml',
        content: 'minutes: 25\n',
      },
    ]);

    expect(res.errors).toEqual([]);
    expect(res.courses).toHaveLength(2);
    const [a, b] = res.courses as Array<{ key: string; concepts: Array<{ minutes: number }> }>;
    expect(a?.key).toBe('curso-a');
    expect(b?.key).toBe('curso-b');
    expect(b?.concepts[0]?.minutes).toBe(25);
  });

  it('reporta error claro cuando falta course.yaml', () => {
    const res = readCourseFiles([{ path: 'solo/es.md', content: '# Hola' }]);
    expect(res.courses).toHaveLength(0);
    expect(res.errors[0]).toMatch(/course\.yaml/);
  });

  it('parsea la plantilla YAML de curso sin errores', () => {
    const res = parseCoursePackageText(COURSE_PACKAGE_TEMPLATE_YAML, 'yaml');
    expect(res.errors).toEqual([]);
    expect(res.courses).toHaveLength(1);
  });

  it('respeta defaultMinutes=0 para validación estricta desde la CLI', () => {
    const res = readCourseFiles(
      [
        { path: 'demo/course.yaml', content: 'translations:\n  es:\n    title: Demo\n' },
        { path: 'demo/01-intro/es.md', content: '---\ntitle: Intro\nobjective: Crear algo.\n---\nTexto.' },
      ],
      { defaultMinutes: 0 },
    );
    expect(res.errors).toEqual([]);
    const course = res.courses[0] as { concepts: Array<{ minutes: number }> };
    expect(course.concepts[0]?.minutes).toBe(0);
  });
});
