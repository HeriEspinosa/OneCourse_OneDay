---
title: Cohortes y curvas de retención en SQL
slug: cohortes-y-curvas-de-retencion
objective: Construir matrices de retención por cohorte mensual en PostgreSQL y diagnosticar el aplanamiento de la curva de retención.
minutes: 50
---

## Situación real

Irene dirige producto en Cuadra, un SaaS de contabilidad para pymes. En noviembre, el tablero muestra un récord de usuarios activos mensuales (MAU): +18 % en tres meses. El consejo lo celebra. Irene sospecha algo: en septiembre se triplicó la inversión en campañas y el equipo de soporte dice que muchos clientes nuevos abandonan tras el primer cierre de mes. Una sola cifra de MAU mezcla cuentas con tres años de antigüedad con registros de hace dos semanas. Si cada cohorte nueva se va más rápido que la anterior, el crecimiento es un balde agujereado que la adquisición está tapando.

## El concepto

**Cohorte.** Grupo de usuarios que compartieron un evento inicial (registro o activación) en el mismo periodo de calendario y a los que se sigue por **periodos relativos** desde su entrada. La cadencia depende del uso natural del producto: D1, D7 y D30 en apps de consumo diario; W1, W4 y W12 en herramientas de trabajo semanal; M0, M1, M3 y M6 en SaaS B2B de uso mensual.

**Matriz de retención.** Cada fila es una cohorte y cada columna un periodo relativo. El valor es el porcentaje de usuarios de la cohorte que siguen activos en ese periodo:

| Cohorte | Tamaño | M0 | M1 | M2 | M3 |
|---|---|---|---|---|---|
| 2026-06 | 400 | 100 % | 46 % | 34 % | 32 % |
| 2026-07 | 480 | 100 % | 49 % | 38 % | 37 % |
| 2026-08 | 520 | 100 % | 54 % | 43 % | — |

Se lee en **tres direcciones**:

- **Horizontal (fila):** la vida de una cohorte. Muestra si su curva se estabiliza.
- **Vertical (columna):** el mismo periodo relativo en cohortes distintas. Muestra si los cambios de producto mejoraron la retención.
- **Diagonal:** el mismo mes de calendario en varias cohortes. Delata incidencias globales, caídas del servicio o estacionalidad.

**Formas de la curva.** Una curva que **se aplana** (por ejemplo, estable en torno al 32–37 %) indica que un segmento encontró valor duradero: hay encaje producto-mercado en ese segmento. Una curva que **cae hacia cero** indica que no se forma hábito. Una curva en **sonrisa**, que baja y luego repunta, revela ciclos estacionales o reactivaciones eficaces.

**Denominador fijo.** La retención de cada periodo se divide siempre entre el **tamaño inicial** de la cohorte, incluidos los usuarios que nunca volvieron.

**Cálculo en PostgreSQL.** Se obtiene la cohorte con `DATE_TRUNC('month', fecha_registro)`, se unen las actividades posteriores al registro y se calcula el desplazamiento en meses con aritmética de año y mes, que funciona al cambiar de año:

```sql
((EXTRACT(YEAR FROM a.fecha) - EXTRACT(YEAR FROM u.fecha_registro)) * 12
 + (EXTRACT(MONTH FROM a.fecha) - EXTRACT(MONTH FROM u.fecha_registro)))::int AS mes_offset
```

Después se agrupa por `(cohorte, mes_offset)`, se cuenta `COUNT(DISTINCT a.usuario_id)` y se divide entre el tamaño de la cohorte multiplicando por `100.0`.

## Ejemplo trabajado

Irene construye la matriz mensual de los últimos nueve meses definiendo «activo» como «registró al menos un asiento contable en el mes». Lo que encuentra:

1. **Lectura vertical.** La M1 de las cohortes de septiembre y octubre (las de las campañas) es del 31 % y el 29 %, frente al 49 % de las cohortes anteriores. El crecimiento del MAU venía del volumen, no de la calidad.
2. **Lectura horizontal.** Las cohortes de antes de las campañas se aplanan en torno al 37 % desde M3. Hay un núcleo fiel.
3. **Lectura diagonal.** Todas las cohortes caen 4 puntos en agosto: es estacionalidad de las pymes, no un problema del producto.
4. **Segmentación.** Divide las cohortes de campaña por canal: las que llegan por anuncios en redes sociales retienen un 18 % en M2; las que llegan por recomendación de gestorías, un 52 %.

Su recomendación al consejo: redirigir la mitad del presupuesto de redes sociales al programa de gestorías y mejorar el primer cierre de mes, que es donde se pierden los clientes nuevos. También cambia el tablero: la primera línea pasa a ser la retención M3 por cohorte, con el MAU como dato secundario.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Mirar solo el MAU o una retención global | La adquisición oculta que cada cohorte se va antes | Comparar cohortes en el mismo periodo relativo |
| Promediar M3 con cohortes que aún no llegaron a M3 | Sesgo de censura: infla el abandono aparente | Excluir las celdas de periodos no cerrados |
| Contar eventos en lugar de usuarios | Un usuario muy activo compensa a veinte que se fueron | `COUNT(DISTINCT usuario_id)` por periodo |
| Cambiar el denominador cada mes | La retención parece mejor de lo que es | Dividir siempre entre el tamaño inicial |
| Definir «activo» como iniciar sesión | Mide visitas, no valor | Usar la acción central del producto |
| Elegir una cadencia ajena al uso | Una app mensual parece fracasar en D7 | Adaptar los periodos a la frecuencia natural |

## Criterio profesional

Una profesional con criterio desconfía de los totales y pregunta por cohortes. Antes de construir la matriz, decide qué significa estar activo y elige una cadencia acorde al uso natural del producto. Lee la tabla en las tres direcciones y separa los efectos de producto de la estacionalidad y de los cambios en la mezcla de canales. Sabe que el primer objetivo es aplanar la curva: si sigue cayendo hacia cero, mejorar la activación o los anuncios solo retrasa el abandono. Una vez aplanada, cada mejora de la activación eleva toda la curva. Y comunica la retención por cohorte de forma visual y sencilla, porque es la cifra que mejor anticipa la salud del negocio.

## Checklist

- [ ] «Activo» se define con la acción central del producto.
- [ ] La cadencia (diaria, semanal o mensual) coincide con el uso natural.
- [ ] El denominador es siempre el tamaño inicial de la cohorte.
- [ ] Las celdas de periodos no cerrados se excluyen de los promedios.
- [ ] La matriz se lee en horizontal, vertical y diagonal.
- [ ] Las cohortes se segmentan por canal, plan o segmento antes de concluir.
- [ ] El tablero muestra la retención por cohorte, no solo el MAU.

:::callout[Idea clave]{type="key"}
Las cohortes separan el crecimiento por adquisición de la retención real. Primero hay que aplanar la curva para tener un núcleo fiel; después, cada mejora de la activación eleva toda la curva.
:::
