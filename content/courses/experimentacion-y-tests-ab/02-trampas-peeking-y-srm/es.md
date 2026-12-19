---
title: 'Trampas reales: peeking, SRM, novedad e interferencia'
slug: trampas-peeking-y-srm
objective: Detectar fallos de validez interna como peeking, SRM, efecto novedad, interferencia de red y comparaciones múltiples en tests A/B.
minutes: 45
---

## Peeking: por qué parar en cuanto `p < 0,05` invalida el test

Las pruebas de horizonte fijo (*t-test*, prueba *z*) garantizan una tasa de falsos positivos `α = 5 %` **solo si evalúas el p-valor una única vez** al alcanzar el tamaño muestral planeado.

Si revisas el panel cada día y detienes el experimento en cuanto aparece `p < 0,05` (**peeking** u *optional stopping*), acumulas múltiples oportunidades para que el ruido puro cruce el umbral. Bajo una hipótesis nula verdadera (`H0`), mirar a diario durante semanas eleva los falsos positivos reales del `5 %` hasta `20–30 %` o más, y sobreestima el tamaño del efecto anunciado.

Cuando el negocio necesita detener pronto por seguridad o velocidad, usa métodos diseñados para monitoreo continuo: **pruebas secuenciales en grupo (GST)** con fronteras de gasto de alfa (*O'Brien-Fleming* o *Pocock*) o **p-valores siempre válidos** (*mSPRT* / secuencias de confianza).

## Sample Ratio Mismatch (SRM): el canario de un bug

Hay **Sample Ratio Mismatch (SRM)** cuando la proporción real de usuarios asignados difiere significativamente de la configurada (por ejemplo, planificaste 50/50 pero registras `50 850` frente a `49 150`). Se comprueba con la prueba chi-cuadrado de bondad de ajuste (`χ² = Σ (Oᵢ − Eᵢ)² / Eᵢ`) aplicando un umbral estricto como `p < 0,001` (`χ² > 10,83` en 2 variantes).

Un SRM casi nunca es «mala suerte»: delata un fallo técnico de asignación o telemetría:

- **✗ Reacción errónea**: submuestrear al azar el grupo mayor para igualar tamaños y seguir leyendo el lift.
- **✓ Reacción correcta**: invalidar los resultados de inmediato y auditar la causa raíz (redirecciones rotas, fallos JS antes del evento de exposición, caché/CDN sirviendo la variante equivocada, filtrado asimétrico de bots o activación disparada tras un evento posterior al tratamiento).

## Efecto novedad, interferencia de red y comparaciones múltiples

Incluso con asignación limpia y sin *peeking*, tres sesgos distorsionan los resultados en producción:

| Trampa | Qué ocurre en la práctica | Diagnóstico y mitigación |
|---|---|---|
| **Efecto novedad / primacía** | Usuarios recurrentes hacen clic por curiosidad (o rechazan el cambio al principio) y el efecto se diluye con los días | Separar **usuarios nuevos frente a recurrentes** y observar la curva de lift acumulado durante 2–4 semanas |
| **Efectos de red (viola SUTVA)** | El tratamiento afecta al control (repartidores o inventario compartido en *marketplaces*, redes sociales, presupuestos de puja) | Sustituir aleatorización por usuario por **aleatorización por clústeres** (ciudad/mercado) o diseños **switchback** (ventanas temporales alternas) |
| **Comparaciones múltiples** | Analizar `m` métricas o segmentos a `α = 0,05` dispara falsos positivos: `FWER = 1 − 0,95^m` (`64,2 %` con `m = 20`) | Mantener 1 OEC pre-registrada; aplicar **Bonferroni** (`α / m`) o **Benjamini-Hochberg** (FDR) en cortes exploratorios y replicar hallazgos |

:::callout[Ley de Twyman y regla de oro del SRM]{type="warning"}
«Cualquier cifra que parezca inusualmente buena o sorprendente probablemente está equivocada» (*Ley de Twyman*). Si la prueba chi-cuadrado marca SRM (`p < 0,001`), ningún ajuste estadístico posterior rescata el experimento: corrige el bug de instrumentación y vuelve a ejecutarlo desde cero.
:::
