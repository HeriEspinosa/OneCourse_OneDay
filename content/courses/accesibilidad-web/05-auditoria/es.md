---
title: Auditoría y cumplimiento de accesibilidad
slug: auditoria-y-cumplimiento-de-accesibilidad
objective: Planificar una auditoría de accesibilidad que combine pruebas automáticas y manuales, priorice por impacto y documente el cumplimiento.
minutes: 50
---

## Situación real

Una tienda online que vende en toda la Unión Europea recibe una reclamación formal: una clienta ciega no puede completar una compra con su lector de pantalla. La empresa nunca ha auditado su accesibilidad, tiene 400 páginas, cinco equipos de desarrollo y un equipo editorial que publica cada día. Tienes seis semanas para responder y te piden un plan que resuelva el problema de fondo, no solo la reclamación.

## El concepto

**El marco legal.** La accesibilidad ya no es solo una buena práctica:

- En la **Unión Europea**, la **Ley Europea de Accesibilidad** (Directiva 2019/882) se aplica desde el 28 de junio de 2025 a servicios como el comercio electrónico, la banca, el transporte o los libros electrónicos. La norma técnica de referencia es **EN 301 549**, cuya versión 4.1.1, publicada en septiembre de 2026, adopta WCAG 2.2 AA para la web; hasta que se cite oficialmente, la versión anterior, basada en WCAG 2.1, sigue siendo la referencia legal.
- En **Estados Unidos**, la norma de la ADA para gobiernos estatales y locales exige WCAG 2.1 AA; en abril de 2026 sus plazos se ampliaron a abril de 2027 y 2028, según el tamaño de la entidad.
- La mayoría de contratos públicos y privados piden **WCAG 2.1 o 2.2 nivel AA**.

**Qué detecta cada tipo de prueba:**

| Prueba | Detecta | No detecta |
|---|---|---|
| Automática (axe, Lighthouse, WAVE) | Falta de `alt`, contraste, etiquetas, atributos ARIA inválidos | Si el `alt` es correcto, si el orden tiene sentido, si un componente funciona |
| Manual con teclado | Trampas de foco, foco invisible, controles inaccesibles | Cómo se anuncian los elementos |
| Lector de pantalla | Nombres, roles, estados y mensajes | Problemas de baja visión o motricidad |
| Con personas usuarias | Barreras reales de uso y comprensión | Nada sustituye esta prueba |

Las herramientas automáticas detectan solo una parte de los problemas; un informe automático limpio **no** demuestra conformidad.

**Alcance y método.** Una auditoría seria define el estándar (WCAG 2.2 AA), los **recorridos críticos** (buscar, ver un producto, comprar, gestionar la cuenta) y una muestra representativa de páginas y componentes. La metodología WCAG-EM del W3C describe este proceso.

**Priorizar por impacto.** Primero, lo que **bloquea** un recorrido crítico; después, por gravedad y número de personas afectadas. Corregir antes lo fácil para mostrar avances deja a las personas bloqueadas.

**Corregir en la fuente.** La mayoría de los fallos se repiten porque vienen de componentes compartidos. Corregir el sistema de diseño, documentar su uso accesible y añadir pruebas automáticas en CI evita que vuelvan. El contenido también cuenta: el equipo editorial necesita formación y un gestor de contenidos que pida, por ejemplo, el texto alternativo.

**Declarar y escuchar.** Una **declaración de accesibilidad** informa del nivel de cumplimiento, de los problemas conocidos con su plan de corrección y de un canal para informar de barreras. Prometer «100 % accesible» es falso y arriesgado, y los widgets que prometen accesibilidad instantánea no corrigen el código y suelen interferir con las tecnologías de apoyo.

## Ejemplo trabajado

**Paso 1. Alcance.** WCAG 2.2 AA, cinco recorridos críticos y 30 páginas representativas.

**Paso 2. Evaluación.** Herramienta automática en las 400 páginas, pruebas manuales de teclado y lector de pantalla en los recorridos y dos sesiones con personas usuarias de tecnologías de apoyo. Aparecen 140 incumplimientos.

**Paso 3. Priorizar.** El selector de pago, un `div` sin teclado, se corrige en dos días; la clienta puede comprar al final de la primera semana.

**Paso 4. Corregir la causa.** Cinco componentes del sistema de diseño concentran el 60 % de los fallos. Se corrigen, se documentan y se añaden pruebas de accesibilidad a la CI.

**Paso 5. Declarar.** Se publica la declaración de accesibilidad con los problemas pendientes y sus fechas, y se responde a la clienta con lo corregido.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Solo pruebas automáticas | «Informe limpio» y quejas reales | Añadir pruebas manuales y con personas |
| Widgets de accesibilidad instantánea | Interferencias con lectores | Corregir el código |
| Priorizar lo fácil | Recorridos críticos aún bloqueados | Priorizar por impacto |
| Corregir página por página | Fallos que reaparecen | Corregir el sistema de diseño |
| Ignorar el contenido | Imágenes sin `alt` cada semana | Formación y controles en el gestor |
| Declarar «100 % accesible» | Afirmaciones imposibles de sostener | Declaración honesta con plan |

## Criterio profesional

- **La accesibilidad es un proceso, no un proyecto.** Cada lanzamiento puede romperla o mejorarla.
- **Mide con personas reales.** Las herramientas encuentran síntomas; las personas, barreras.
- **Corrige donde nace el problema.** Componentes y procesos, no solo páginas.
- **Sé transparente.** Reconocer lo pendiente genera más confianza que prometer perfección.

## Checklist

- [ ] El alcance define estándar, recorridos críticos y muestra de páginas.
- [ ] La evaluación combina pruebas automáticas, manuales y con personas usuarias.
- [ ] Los hallazgos se priorizan por bloqueo e impacto.
- [ ] Los componentes compartidos se corrigen y se prueban en CI.
- [ ] El equipo editorial tiene formación y controles.
- [ ] Existe una declaración de accesibilidad con canal de contacto.

:::callout[Idea clave]{type="key"}
Cumplir de verdad exige evaluar con herramientas, con teclado, con lectores de pantalla y con personas, priorizar lo que bloquea, corregir en los componentes y en los procesos, y declarar con transparencia lo que falta. No existen atajos de una línea de código.
:::
