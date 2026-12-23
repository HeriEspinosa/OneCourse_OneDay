---
title: Embudos de activación y análisis de caída en SQL
slug: embudos-de-activacion-sql
objective: Calcular embudos de activación en PostgreSQL con tasas de conversión paso a paso y desde el inicio para localizar caídas.
minutes: 50
---

## Situación real

Diego es analista de producto en Facturo, una app de facturación para autónomos. El panel de la herramienta de analítica dice que el 70 % de los registrados «crea una factura». Ventas no se lo cree: el 80 % de las cuentas gratuitas nunca envía nada a un cliente. Diego descubre por qué: el panel cuenta un embudo **abierto**, así que incluye a usuarios que crearon la factura de ejemplo durante la importación automática, antes incluso de terminar el registro. Además, suma eventos y no personas: quien crea cinco borradores cuenta cinco veces. La dirección está a punto de invertir en anuncios para «un embudo que ya convierte bien».

## El concepto

**Momento de activación.** Es la primera vez que un usuario nuevo obtiene el valor central del producto dentro de una ventana acotada, por ejemplo sus primeros 7 días. Registrarse o confirmar el correo solo demuestra intención. Un buen hito de activación cumple dos condiciones: se observa en los eventos y está claramente correlacionado con la retención posterior. Hay que separar **configuración** (completar el perfil, subir un logotipo) de **activación** (enviar la primera factura a un cliente).

**Embudo secuencial estricto frente a embudo abierto.**

| Enfoque | Cómo cuenta cada etapa | Cuándo usarlo | Riesgo |
|---|---|---|---|
| Secuencial estricto | Solo usuarios que completaron todas las etapas previas en orden (`fecha_k >= fecha_k-1`) | *Onboarding*, *checkout*, flujos guiados | Exige definir la primera fecha válida de cada etapa |
| Abierto | Usuarios distintos que dispararon cada evento en el periodo, por separado | Explorar la adopción de funciones no lineales | Oculta rutas rotas y saltos anómalos |

**Dos tasas por etapa.** Para decidir dónde intervenir se calculan siempre dos:

- **Conversión desde el inicio** = usuarios de la etapa ÷ usuarios de la etapa 1. Dice qué parte de la cohorte llega a ese hito.
- **Conversión paso a paso** = usuarios de la etapa ÷ usuarios de la etapa anterior. Aísla la fricción de esa transición concreta.

**Patrón en PostgreSQL.** Se encadenan CTE: la primera toma `MIN(fecha)` de la etapa 1 por usuario; cada CTE siguiente une los eventos de la etapa posterior exigiendo `e.fecha >= paso_anterior.t` y vuelve a tomar `MIN(e.fecha)`. Después se juntan los conteos con `UNION ALL` y se calculan las tasas con funciones de ventana (`FIRST_VALUE`, `LAG`).

```sql
WITH paso1 AS (
  SELECT usuario_id, MIN(fecha) AS t1
  FROM eventos WHERE evento = 'registro'
  GROUP BY usuario_id
),
paso2 AS (
  SELECT p1.usuario_id, MIN(e.fecha) AS t2
  FROM paso1 p1
  JOIN eventos e
    ON e.usuario_id = p1.usuario_id
   AND e.evento = 'factura_enviada'
   AND e.fecha >= p1.t1
  GROUP BY p1.usuario_id
)
SELECT (SELECT COUNT(*) FROM paso1) AS etapa1,
       (SELECT COUNT(*) FROM paso2) AS etapa2;
```

Tres detalles técnicos evitan cifras falsas: multiplicar por `100.0` y no por `100` (división entera), proteger cada denominador con `NULLIF(denominador, 0)` y `COALESCE(..., 0)`, y ordenar explícitamente por el número de etapa.

## Ejemplo trabajado

Diego rehace el embudo de la cohorte de octubre con cuatro etapas en orden estricto y una ventana de 7 días:

| Etapa | Usuarios | Desde el inicio | Paso a paso |
|---|---|---|---|
| 1. Registro | 1 000 | 100 % | — |
| 2. Datos fiscales completados | 650 | 65 % | 65 % |
| 3. Primera factura creada | 260 | 26 % | 40 % |
| 4. Primera factura enviada | 130 | 13 % | 50 % |

La cifra final más baja es el 13 %, pero la mayor caída relativa está entre la etapa 2 y la 3: el 60 % de quienes completan sus datos fiscales no crea ninguna factura. Diego cruza esa etapa con la propiedad `platform` y ve que en móvil la conversión paso a paso es del 22 % frente al 51 % en web. Las grabaciones de sesión muestran que el selector de impuestos no cabe en pantalla.

Con estos datos, el equipo cambia de plan: en lugar de comprar anuncios, corrige el formulario móvil y añade una plantilla de factura precargada. Diego deja documentada la consulta, la definición de cada etapa y la ventana de 7 días para que el siguiente análisis sea comparable.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Contar eventos en lugar de usuarios distintos | Una etapa puede superar el 100 % de la anterior | `COUNT(DISTINCT usuario_id)` o una fila por usuario con `MIN(fecha)` |
| Ignorar el orden temporal | Se acreditan pasos ocurridos antes del registro | Exigir `fecha >= fecha de la etapa anterior` |
| Mirar solo la conversión final | No dice qué transición arreglar | Calcular también la conversión paso a paso |
| Confundir configuración con activación | Se celebran pasos que no entregan valor | Validar el hito con la retención posterior |
| Mezclar cohortes de distinta antigüedad | Los recién llegados aún no han tenido tiempo | Comparar cohortes con la misma ventana cerrada |
| Dividir enteros en PostgreSQL | `130 / 1000` devuelve `0` | Multiplicar por `100.0` y usar `NULLIF` |

## Criterio profesional

Un analista con criterio no acepta un embudo sin saber cómo se cuenta. Pregunta si es abierto o estricto, si cuenta personas o eventos y qué ventana usa. Define la activación con datos de retención, no con intuición, y separa la configuración del valor. Cuando presenta resultados, muestra las dos tasas y señala la transición con mayor caída relativa, porque ahí suele estar la palanca más barata. Antes de proponer una solución, segmenta por plataforma, canal o plan para comprobar que la caída no es un promedio de realidades distintas. Y deja la consulta versionada y comentada, porque un embudo que no se puede repetir no sirve para medir el efecto de los cambios.

## Checklist

- [ ] El hito de activación está definido y contrastado con la retención.
- [ ] El embudo es secuencial estricto y usa una ventana temporal fija.
- [ ] Cada etapa cuenta usuarios distintos con su primera fecha válida.
- [ ] Se calculan la conversión desde el inicio y la conversión paso a paso.
- [ ] Los denominadores están protegidos con `NULLIF` y se multiplica por `100.0`.
- [ ] Se segmenta la mayor caída antes de proponer soluciones.
- [ ] La consulta está versionada con la definición de cada etapa.

:::callout[Idea clave]{type="key"}
Un embudo fiable cuenta personas, respeta el orden de los pasos y usa una ventana fija. La conversión paso a paso revela dónde está la mayor fricción, y ahí suele estar la mejora más rentable.
:::
