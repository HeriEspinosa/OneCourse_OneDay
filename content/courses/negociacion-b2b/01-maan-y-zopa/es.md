---
title: MAAN, precio de reserva y ZOPA
slug: maan-precio-de-reserva-y-zopa
objective: Calcular tu MAAN neta, precio de reserva y amplitud de la ZOPA para decidir si negociar o retirarte.
minutes: 50
---

## Situación real

Diriges las operaciones comerciales de una consultora de logística B2B con 35 empleados. Un cliente industrial quiere renovar su contrato anual de distribución de 12 000 entregas, pero su director de compras exige bajar tu tarifa de 14 USD a 10,50 USD por entrega alegando recortes internos. Sin haber hecho los números antes de entrar a la sala, sientes la presión de «no perder una cuenta grande» y consideras aceptar 11 USD. Lo que no pusiste sobre papel es que otra cuenta ya te aprobó una orden en firme a 13,50 USD por entrega (con un coste extra de ruta de 1,25 USD), lo que sitúa tu alternativa real en **12,25 USD netos**. Firmar a 11 USD no sería «salvar una venta»: sería perder 15 000 USD al año frente a levantarte de la mesa.

## El concepto

En *Getting to Yes* (1981), Roger Fisher y William Ury (Proyecto de Negociación de Harvard) formalizaron la pieza que gobierna el poder real en cualquier negociación B2B: la **MAAN** (*Mejor Alternativa a un Acuerdo Negociado*, o **BATNA** en inglés). Tu MAAN no es tu meta ideal ni un deseo vago: es el **plan ejecutable concreto** que pondrás en marcha si la mesa se levanta sin firma (vender esa capacidad a otro cliente, contratar a un segundo proveedor ya cotizado, desarrollarlo internamente o posponer la compra).

A partir de tu MAAN se calculan tres cifras operativas antes de negociar:

1. **Valor neto de la MAAN:** el resultado económico de tu alternativa expresado en **términos comparables** con la negociación actual, descontando costes de cambio, logística adicional, tiempo de implementación o riesgo de ejecución.
2. **Precio de reserva (*walk-away point*):** el límite exacto donde te resulta indiferente firmar o ejecutar tu MAAN.
   - Si eres **vendedor**, es tu **precio mínimo** aceptable (por debajo de él, ganas más retirándote).
   - Si eres **comprador**, es tu **precio máximo** aceptable (si tu proveedor alternativo cobra 100 000 USD y cambiar de sistema cuesta 12 000 USD de migración, tu techo real con el proveedor actual es **112 000 USD**).
3. **ZOPA (*Zona de Posible Acuerdo*):** el intervalo entre el mínimo del vendedor y el máximo del comprador.
   - Si `máximo_comprador ≥ mínimo_vendedor`, existe ZOPA positiva con amplitud `máximo_comprador − mínimo_vendedor`. Todo acuerdo dentro de ese rango mejora la MAAN de ambas partes.
   - Si `máximo_comprador < mínimo_vendedor`, la **ZOPA es negativa (no existe zona de acuerdo en precio puro)**: ningún precio satisface a ambos, por lo que lo racional es retirarse o rediseñar el alcance (plazos, volumen, nivel de servicio) para crear valor adicional.

## Ejemplo trabajado

Veamos el cálculo completo en una licitación de software industrial para 100 licencias anuales:

- **Tu lado (vendedor):** tienes una propuesta activa y validada con otro cliente que ocupa al mismo equipo de soporte por 108 000 USD anuales, pero exige una personalización previa de 13 000 USD.
  - Valor neto de tu MAAN (precio de reserva mínimo) = `108 000 − 13 000 = 95 000 USD`.
- **Lado del comprador (estimación por inteligencia de mercado):** sabes que su alternativa más realista es un competidor que cotiza 105 000 USD anuales más 15 000 USD de migración e integración interna.
  - Techo estimado del comprador (precio de reserva máximo) = `105 000 + 15 000 = 120 000 USD`.

Con ambas referencias calculas la ZOPA:

```text
Mínimo vendedor (tu reserva)   =  95 000 USD
Máximo comprador (su reserva)  = 120 000 USD
ZOPA                           = [95 000 USD, 120 000 USD]
Amplitud de la ZOPA            = 120 000 − 95 000 = 25 000 USD
```

Si cierras en 112 000 USD, creas 25 000 USD de excedente conjunto: tú capturas `112 000 − 95 000 = 17 000 USD` por encima de tu MAAN y el comprador ahorra `120 000 − 112 000 = 8 000 USD` frente a cambiar de proveedor.

En cambio, si el competidor bajara su cotización a 75 000 USD (con 15 000 USD de migración, techo comprador = 90 000 USD), entonces `90 000 < 95 000`: **no hay ZOPA** bajo el alcance actual. Insistir en el precio solo quema tiempo; o cambias variables (por ejemplo, reduces el soporte incluido para bajar tu coste) o te retiras con elegancia.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Confundir deseos o costes hundidos con una MAAN real | Dices «ya invertimos 20 000 USD en la demo, tenemos que cerrar» o «seguro aparece otro cliente» | Considera solo alternativas ejecutables y verificadas hoy; los costes hundidos ya no cambian el futuro |
| Olvidar costes de cambio y plazo al calcular el precio de reserva | Comparas solo tarifas nominales ignorando envíos, migración o seis semanas de parada | Traduce tu MAAN a dinero neto comparable sumando o restando todos los costes diferenciales |
| Revelar tu precio de reserva en la mesa para «ser transparente» | La contraparte ancla toda la conversación exactamente en tu suelo y se queda con toda la ZOPA | Protege tu reserva con rigor; comparte criterios de valor e intereses, nunca tu punto de ruptura |
| Fijar el precio de reserva igual que tu objetivo ideal | Te levantas de acuerdos rentables que superaban ampliamente tu alternativa real | Separa claramente tres cifras: apertura (ambiciosa), objetivo realista y precio de reserva (suelo/techo) |
| Ignorar la MAAN de la otra parte | Pides concesiones inviables o cedes de más frente a un comprador que no tiene alternativa real | Investiga antes de la reunión sus costes de cambio, plazos internos y opciones competidoras |

## Criterio profesional

Tu mayor apalancamiento en una negociación B2B no ocurre dentro de la sala, sino **la semana anterior mejorando tu MAAN**: pedir una segunda cotización vinculante, calificar un cliente alternativo o presupuestar una opción interna reduce la urgencia emocional y eleva objetivamente tu precio de reserva.

Cuando tu MAAN es incierta (por ejemplo, un segundo cliente con 60 % de probabilidad de cerrar por 100 000 USD frente a capacidad ociosa que vale 40 000 USD), pondera el valor esperado (`0,60 × 100 000 + 0,40 × 40 000 = 76 000 USD`) en lugar de asumir optimistamente el 100 %. Una MAAN inflada te hace rechazar buenos contratos; una MAAN subestimada te hace regalar margen.

Por último, si confirmas con evidencia sólida que la ZOPA es negativa y no existen variables adicionales para intercambiar, **levantarse a tiempo es una decisión profesional excelente**, no un fracaso: protege la rentabilidad de la empresa y mantiene abierta la puerta para el próximo ciclo.

## Checklist

- [ ] Identifiqué mi alternativa real y ejecutable (MAAN) si hoy no hay acuerdo.
- [ ] Calculé el valor neto de mi MAAN en unidades comparables incluyendo costes de cambio, logística y plazos.
- [ ] Separé por escrito mi oferta de apertura, mi objetivo y mi precio de reserva antes de sentarme.
- [ ] Estimé el precio de reserva de la contraparte y comprobé si la ZOPA es positiva o negativa.
- [ ] Acordé con mi equipo no revelar el precio de reserva y tener preparado el plan de salida si el acuerdo cae fuera de la ZOPA.

:::callout[Idea clave]{type="key"}
Tu poder en una negociación B2B no nace de tu elocuencia sino de tu MAAN cuantificada: calcula tu precio de reserva en términos netos comparables y jamás firmes un acuerdo peor que tu alternativa real.
:::
