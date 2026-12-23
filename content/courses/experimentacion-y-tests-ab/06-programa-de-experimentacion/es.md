---
title: Montar un programa de experimentación fiable
slug: programa-de-experimentacion
objective: Diseñar un programa de experimentación con plataforma, revisión, holdouts y reglas éticas, y elegir entre tests A/B y bandits según el objetivo.
minutes: 50
---

## Situación real

Beatriz es responsable de crecimiento en Viajia, una agencia de viajes online. Cada equipo lanza sus propios tests con herramientas distintas: unos aleatorizan por sesión y otros por usuario, nadie revisa el SRM y los resultados se presentan en diapositivas que se pierden. Este año se han «ganado» tests que suman un +14 % en reservas, pero las reservas totales solo han crecido un 5 %. Además, un equipo probó a mostrar precios más altos a usuarios con móviles caros, y el departamento legal se enteró por un cliente. Beatriz debe convertir tests sueltos en un programa fiable.

## El concepto

**Plataforma común.** Un programa maduro tiene una sola forma de asignar, registrar y analizar:

- Asignación por usuario estable y registro de la exposición.
- Comprobación automática del SRM y de las métricas barrera.
- Fichas de resultados estándar con intervalos de confianza.
- Un repositorio de experimentos con hipótesis, diseño, resultado y aprendizaje, ganen o pierdan.

**Revisión de experimentos.** Una revisión breve antes de lanzar (hipótesis, OEC, muestra, riesgos) y otra al cerrar evitan la mayoría de los errores. Los tests que afectan a precios, datos personales o usuarios vulnerables necesitan además revisión legal y ética.

**Tests simultáneos.** Varios tests pueden convivir sobre los mismos usuarios si se asignan de forma independiente: las interacciones fuertes son poco frecuentes. Cuando dos tests tocan lo mismo (por ejemplo, dos versiones del mismo botón), se hacen **excluyentes** mediante capas.

**La maldición del ganador.** Los tests que se declaran ganadores tienden a sobreestimar su efecto, porque se eligen precisamente por haber salido altos. Sumar los efectos de todos los ganadores exagera el impacto real. Un **holdout global** —un pequeño porcentaje de usuarios que no recibe ningún lanzamiento durante un periodo— mide el efecto acumulado de verdad.

**A/B frente a bandits.** Un **bandit multibrazo** reparte más tráfico a la variante que va ganando mientras el test sigue en marcha.

| | Test A/B | Bandit |
|---|---|---|
| Objetivo | Aprender el efecto causal | Maximizar el resultado durante el periodo |
| Cuándo | Cambios duraderos, métricas a largo plazo | Contenidos efímeros: titulares, banners, promociones |
| Riesgo | Coste de oportunidad mientras dura | Estimaciones del efecto sesgadas, mal para métricas lentas |

**Ética y normativa.** Experimentar con personas exige límites:

- Tratar los datos personales conforme al RGPD, con una base legal y minimizando lo que se recoge.
- No probar diseños engañosos: el Reglamento de Servicios Digitales (art. 25) prohíbe a las plataformas en línea las interfaces que engañan o manipulan a los usuarios, y la Directiva de prácticas comerciales desleales cubre muchos otros patrones oscuros.
- No discriminar en precios ni ofertas por características sensibles o por vulnerabilidad.
- Preguntarse si el test sería aceptable si se publicara.

**Funciones con IA.** Se evalúan primero sin usuarios, con conjuntos de prueba, y después con un test A/B que incluye barreras de coste por consulta, latencia y calidad de las respuestas.

## Ejemplo trabajado

Beatriz monta el programa en un trimestre:

1. **Plataforma.** Un único servicio de asignación por usuario, SRM automático (aviso si p < 0,001) y fichas de resultados con OEC, barreras e intervalos.
2. **Revisión.** Treinta minutos semanales con una plantilla de una página. Los tests de precio pasan por el equipo legal. El test de precios por tipo de móvil se cancela.
3. **Holdout.** Un 5 % de los usuarios queda fuera de todos los lanzamientos durante seis meses. Resultado: el efecto acumulado real es de **+6 %**, frente al +14 % que sumaban los ganadores.
4. **Bandits.** Los banners de ofertas de fin de semana, que duran 48 horas, pasan a un bandit. Los cambios del buscador y del proceso de reserva siguen con tests A/B.
5. **Repositorio.** Cada test, también los perdedores, queda documentado y se puede buscar.

Al año siguiente, Viajia hace 120 tests en lugar de 40, el 15 % gana y las estimaciones de impacto coinciden con el holdout.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Cada equipo con su herramienta | Resultados no comparables | Una plataforma común |
| No documentar los perdedores | Se repiten ideas fallidas | Repositorio de todos los tests |
| Sumar los efectos de los ganadores | Maldición del ganador | Holdout global |
| Bloquear tests simultáneos | Se ralentiza el aprendizaje | Asignación independiente y capas para conflictos |
| Usar bandits para cambios duraderos | Estimaciones sesgadas | A/B para aprender, bandits para contenidos efímeros |
| Probar patrones oscuros o precios discriminatorios | Daño a usuarios y riesgo legal | Revisión ética y legal |

## Criterio profesional

Quien dirige un programa de experimentación con criterio construye una plataforma común antes de aumentar el número de tests. Revisa los diseños antes de lanzarlos y documenta todos los resultados. Mide el impacto acumulado con un holdout y desconfía de la suma de ganadores. Elige entre A/B y bandits según quiera aprender o maximizar. Y pone límites éticos claros: ningún experimento justifica engañar, discriminar o usar datos sin base legal.

## Checklist

- [ ] Hay una plataforma común de asignación y análisis.
- [ ] El SRM y las barreras se comprueban automáticamente.
- [ ] Cada test pasa por una revisión antes de lanzarse.
- [ ] Los tests sensibles tienen revisión legal y ética.
- [ ] Los tests en conflicto son excluyentes.
- [ ] Hay un holdout global para medir el efecto acumulado.
- [ ] Se usan bandits solo para contenidos efímeros.
- [ ] Todos los tests quedan documentados.

:::callout[Idea clave]{type="key"}
Un programa fiable tiene una plataforma común, revisión previa, holdout global y límites éticos. La suma de los ganadores exagera el impacto: mídelo con un holdout.
:::
