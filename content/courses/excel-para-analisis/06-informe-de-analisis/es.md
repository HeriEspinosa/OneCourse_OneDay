---
title: Del dato al informe
slug: del-dato-al-informe
objective: Convertir una pregunta de negocio en un informe de Excel fiable, validado y fácil de leer, con supuestos documentados y conclusiones accionables.
minutes: 50
---

## Situación real

El gerente comercial escribe a Rocío un viernes a las 16:00: «Las ventas de octubre bajaron. Necesito saber por qué para el lunes». Rocío abre el archivo de ventas, crea una tabla dinámica y ve una caída del 18 %. Está a punto de enviar un gráfico con el titular «Las ventas caen un 18 %». Pero no sabe si la caída es real o un efecto de los datos: octubre tuvo un día festivo más, una tienda cerró por obras y la exportación del sistema de ese mes llegó incompleta. Un informe rápido con una conclusión equivocada puede llevar a recortar el presupuesto de la región que no tenía la culpa.

## El concepto

Un informe de análisis no es una tabla dinámica con un gráfico: es la respuesta a una **pregunta de negocio**, respaldada por datos validados. El proceso tiene seis pasos:

1. **Precisar la pregunta.** «¿Por qué bajaron las ventas?» se convierte en preguntas medibles: ¿cuánto bajaron frente a qué referencia (mes anterior, mismo mes del año pasado)? ¿En qué regiones, canales o productos?
2. **Comprobar los datos.** Totales frente al sistema de origen, meses completos, duplicados, cambios de definición. Un 18 % de caída puede ser un 18 % de datos que faltan.
3. **Comparar con la referencia correcta.** Comparar con el mismo mes del año anterior elimina la estacionalidad; ajustar por días laborables o tiendas abiertas evita conclusiones falsas.
4. **Descomponer.** Separar la variación por región, canal y producto, o por número de pedidos y ticket medio, muestra dónde está el problema.
5. **Comunicar.** Una hoja de resumen con el titular (la conclusión, no el tema), dos o tres gráficos simples y una tabla con los números clave. Los datos y los cálculos quedan en otras hojas.
6. **Documentar y proteger.** Una nota con fuentes, fecha de corte y supuestos; fórmulas protegidas; un nombre de archivo con fecha.

Los asistentes de inteligencia artificial integrados en Excel, como Copilot, pueden sugerir análisis y fórmulas, y en Microsoft 365 también se puede usar Python en Excel para análisis más avanzados. Son ayudas útiles, pero la validación y la conclusión siguen siendo responsabilidad de la analista.

## Ejemplo trabajado

Rocío sigue el proceso:

- **Pregunta precisa:** ¿cuánto bajaron las ventas de octubre frente a octubre del año anterior, y dónde?
- **Comprobación:** el total del archivo es un 9 % inferior al del sistema contable. Descubre que faltan los dos últimos días del mes. Pide la exportación completa.
- **Con datos completos:** la caída frente a septiembre es del 7 %, pero frente a octubre del año anterior es del **2 %**. Octubre tuvo un día laborable menos: por día laborable, las ventas están planas.
- **Descomposición:** todas las regiones están estables salvo la tienda en obras, que explica casi toda la caída. El ticket medio sube un 3 %; el número de pedidos baja por el cierre.
- **Informe:** titular «Las ventas de octubre están estables por día laborable; la caída se concentra en la tienda cerrada por obras». Un gráfico de barras por región frente al año anterior, una nota sobre el día festivo y la fecha de reapertura de la tienda.

El gerente cancela la reunión de urgencia que había convocado para recortar la inversión en marketing de la región Norte.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Analizar sin comprobar que los datos están completos | Se explican caídas que son datos faltantes | Contrastar totales con el sistema de origen |
| Comparar solo con el mes anterior | La estacionalidad y el calendario engañan | Comparar con el mismo periodo del año anterior y ajustar |
| Titular que describe el tema | El lector no sabe qué concluir | Escribir la conclusión en el titular |
| Mezclar datos, cálculos y resumen en una hoja | El informe es difícil de leer y de auditar | Separar hojas de datos, cálculos y resumen |
| No documentar fuentes ni fecha de corte | Nadie puede reproducir ni revisar el análisis | Añadir una nota de fuentes y supuestos |
| Aceptar la sugerencia de un asistente sin verificar | Puede usar el rango o la métrica equivocados | Comprobar el resultado con un cálculo independiente |

## Criterio profesional

Una analista con criterio desconfía de su primer resultado, sobre todo cuando es llamativo. Precisa la pregunta antes de abrir el archivo, comprueba que los datos están completos y compara con la referencia que elimina efectos de calendario. Escribe la conclusión en el titular y deja claro el nivel de certeza: «estable por día laborable» no es lo mismo que «sin cambios». Separa datos, cálculos y resumen, documenta las fuentes y protege las fórmulas. Si la respuesta es «los datos no permiten concluir todavía», lo dice, explica qué falta y cuándo lo tendrá.

## Checklist

- [ ] Convertí la petición en preguntas medibles con una referencia de comparación.
- [ ] Comprobé que los datos están completos y cuadran con el origen.
- [ ] Comparé con el mismo periodo del año anterior y ajusté por calendario si hacía falta.
- [ ] Descompuse la variación por las dimensiones relevantes.
- [ ] El titular del informe es una conclusión, no un tema.
- [ ] Datos, cálculos y resumen están en hojas separadas.
- [ ] Documenté fuentes, fecha de corte y supuestos.

:::callout[Idea clave]{type="key"}
Un informe responde a una pregunta de negocio con datos comprobados: precisa la pregunta, verifica que los datos están completos, compara con la referencia correcta, descompón la variación y escribe la conclusión en el titular.
:::
