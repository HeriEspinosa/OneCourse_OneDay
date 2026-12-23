---
title: Medición, UTM y privacidad
slug: medicion-utm-y-privacidad
objective: Configurar una medición fiable con UTM consistentes, eventos clave y consentimiento, y estimar qué parte de las conversiones no se ve.
minutes: 50
---

## Situación real

Óscar dirige el marketing de una escuela de idiomas online. En Google Analytics, el 35 % de las matrículas aparece como «directo» o «sin asignar», y las campañas de redes figuran con cinco nombres distintos: «facebook», «Facebook», «fb», «meta» e «ig». El CRM registra 410 matrículas en el mes, pero Analytics solo muestra 290. Su director pregunta qué canal funciona mejor y Óscar no puede responder: los datos no están mal por un problema de análisis, sino porque nadie diseñó la medición.

## El concepto

Antes de analizar métricas, hay que asegurarse de que **se miden bien**. La medición tiene cuatro piezas:

**1. UTM consistentes.** Los parámetros UTM se añaden a los enlaces de las campañas para que la analítica sepa de dónde viene cada visita:

| Parámetro | Qué indica | Ejemplo |
|---|---|---|
| `utm_source` | Origen | `meta`, `google`, `newsletter` |
| `utm_medium` | Tipo de canal | `paid_social`, `cpc`, `email` |
| `utm_campaign` | Campaña | `matricula_enero_2027` |
| `utm_content` | Variante del anuncio | `video_testimonio` |

La regla es una **convención escrita**: siempre en minúsculas, con nombres fijos y un generador compartido. «Facebook» y «facebook» son dos fuentes distintas para la analítica.

**2. Eventos clave definidos.** En Google Analytics 4, las acciones importantes (matrícula, solicitud de información) se marcan como **eventos clave**, el nombre que Google usa desde 2024 para lo que antes llamaba conversiones. Cada evento debe tener una definición clara y dispararse una sola vez por acción.

**3. Consentimiento y privacidad.** En la Unión Europea, las cookies que no son estrictamente necesarias exigen el consentimiento de la persona. Las herramientas de consentimiento comunican esa decisión a las etiquetas de analítica y publicidad (en Google, mediante el modo de consentimiento). Además, Safari y Firefox bloquean por defecto las cookies de terceros, y los bloqueadores de anuncios impiden parte de las mediciones. Chrome mantiene las cookies de terceros: Google abandonó en 2024 y 2025 su plan de eliminarlas.

**4. Una fuente de verdad.** Por todo lo anterior, la analítica **nunca ve todas las conversiones**. La fuente de verdad son las ventas o matrículas reales del sistema de pagos o del CRM. La analítica sirve para comparar canales y tendencias, no para contar ventas.

**Tasa de cobertura.** Comparar las conversiones medidas con las reales indica qué parte se ve:

```text
cobertura = conversiones medidas ÷ conversiones reales × 100
```

## Ejemplo trabajado

Óscar ordena la medición en tres semanas:

1. **Convención de UTM:** fuentes en minúsculas (`meta`, `google`, `tiktok`, `newsletter`), medios fijos (`paid_social`, `cpc`, `email`) y un generador en una hoja compartida. Corrige los enlaces de todas las campañas activas.
2. **Eventos clave:** define «matrícula» como el pago confirmado, no la visita a la página de gracias, que se recargaba y contaba dos veces.
3. **Consentimiento:** revisa el banner con el equipo legal, conecta su decisión con las etiquetas y comprueba que no se envía nada antes del consentimiento.
4. **Cobertura:** 290 matrículas medidas frente a 410 reales: una cobertura del **71 %**. Para informar del costo por matrícula usa las 410 reales; para comparar canales usa la analítica, sabiendo que todos pierden visibilidad.
5. **Identificador propio:** guarda en el CRM la fuente UTM de cada matrícula desde el formulario, para cruzar canal y matrícula con datos propios.

Al mes siguiente, el «directo o sin asignar» baja al 12 % y Óscar puede comparar canales con datos que su director entiende.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| UTM escritas a mano sin convención | Una misma fuente aparece con varios nombres | Convención escrita en minúsculas y generador compartido |
| Usar la visita a la página de gracias como conversión | Se cuenta dos veces al recargar | Definir la conversión con la acción confirmada |
| Contar ventas con la analítica | Consentimiento y bloqueos ocultan una parte | Usar el sistema de pagos o el CRM como fuente de verdad |
| Disparar etiquetas antes del consentimiento | Incumple la normativa y daña la confianza | Conectar la herramienta de consentimiento con las etiquetas |
| Poner UTM en enlaces internos de la web | Se pierde la fuente original de la visita | Usar UTM solo en enlaces externos de campañas |
| Comparar periodos con definiciones distintas | Las tendencias son falsas | Documentar cambios de medición con su fecha |

## Criterio profesional

Un profesional del marketing con criterio diseña la medición antes de lanzar campañas, no después. Escribe una convención de UTM y la hace cumplir, define cada evento clave con la acción confirmada y respeta el consentimiento como una obligación y como una cuestión de confianza. Sabe que la analítica ve solo una parte de la realidad, calcula su cobertura y usa las ventas reales como fuente de verdad. Guarda datos propios, como la fuente de cada cliente en el CRM, para depender menos de las plataformas. Y documenta cada cambio de medición, para que nadie confunda un cambio de configuración con un cambio de resultados.

## Checklist

- [ ] Tengo una convención de UTM escrita, en minúsculas y con generador compartido.
- [ ] Cada evento clave tiene una definición clara basada en la acción confirmada.
- [ ] Las etiquetas respetan el consentimiento de las personas.
- [ ] Uso las ventas reales del sistema de pagos o del CRM como fuente de verdad.
- [ ] Calculé la cobertura de la analítica frente a las conversiones reales.
- [ ] Guardo la fuente de cada cliente en el CRM.
- [ ] Documento con fecha cada cambio en la medición.

:::callout[Idea clave]{type="key"}
Sin una medición bien diseñada, cualquier análisis de canales es una opinión. Usa UTM con una convención escrita, eventos clave bien definidos y consentimiento real, y recuerda que la analítica ve solo una parte: la fuente de verdad son tus ventas.
:::
