---
title: Muestreo, encuestas y margen de error
slug: muestreo-y-margen-de-error
objective: Diseñar muestras representativas y calcular el margen de error de una proporción con el intervalo de Wilson, detectando sesgos de no respuesta.
minutes: 50
---

## Situación real

Andrea, responsable de producto de una aplicación de banca, envía una encuesta a 400 clientes de la versión beta. Responden 40, y 34 dicen estar satisfechos. La diapositiva para el comité dice: «El 85 % de nuestros clientes está satisfecho con la nueva aplicación». El comité aprueba el lanzamiento a dos millones de usuarios. Tres semanas después, las valoraciones en las tiendas de aplicaciones caen en picado. Nadie se preguntó cuánta incertidumbre tienen 40 respuestas, ni por qué respondió solo el 10 % de los invitados, probablemente los más entusiastas.

## El concepto

**Población, marco y muestra.** La **población** es el grupo sobre el que quieres concluir (todos los clientes). El **marco** es la lista de la que realmente extraes la muestra (los usuarios de la beta). La **muestra** son quienes responden. Cada salto puede introducir sesgo:

| Sesgo | Qué ocurre | Ejemplo |
|---|---|---|
| **Cobertura** | El marco no representa a la población | La beta solo incluye a clientes jóvenes y digitales |
| **No respuesta** | Quienes responden difieren de quienes no | Responden los entusiastas y los muy enfadados |
| **Conveniencia** | Se pregunta a quien es fácil de alcanzar | Encuesta en la web a quien ya está navegando |
| **Formulación** | La pregunta empuja la respuesta | «¿Le gusta nuestra nueva y mejorada aplicación?» |

**Tipos de muestreo.** El **aleatorio simple** da a cada miembro del marco la misma probabilidad. El **estratificado** divide la población en grupos (edad, región, tipo de cliente) y muestrea dentro de cada uno, lo que garantiza que todos estén representados. Si un grupo queda infrarrepresentado, se puede **ponderar**, pero la ponderación no corrige a quienes nunca respondieron.

**Margen de error de una proporción.** La fórmula clásica de **Wald**, `p ± z·√(p(1−p)/n)` con `z = 1,96` para el 95 %, funciona mal con muestras pequeñas o proporciones cercanas a 0 o a 1: con 0 éxitos de 25 da un intervalo de 0 a 0, como si hubiera certeza absoluta. El **intervalo de Wilson** corrige ese problema y es el recomendado en la práctica:

```text
centro    = (p + z²/(2n)) / (1 + z²/n)
semiancho = z · √( p(1−p)/n + z²/(4n²) ) / (1 + z²/n)
intervalo = centro ± semiancho
```

**Tamaño de muestra.** Para estimar una proporción con un margen `E`, en el peor caso (`p = 0,5`): `n ≈ z² · 0,25 / E²`. Para ±5 puntos hacen falta unas **385** respuestas; para ±3, unas **1068**. Lo que importa es el número de respuestas, no el tamaño de la población, siempre que la muestra sea representativa.

## Ejemplo trabajado

Con 34 satisfechos de 40 respuestas, `p = 0,85`:

- **Wald:** de 73,9 % a 96,1 %.
- **Wilson:** de **70,9 % a 92,9 %**, un intervalo ligeramente desplazado hacia el centro que refleja mejor la incertidumbre con pocas respuestas.

Incluso sin sesgos, lo honesto sería decir «entre el 71 % y el 93 % de quienes respondieron». Pero el problema mayor es el sesgo: el 90 % de los invitados no respondió.

Andrea rediseña la medición: selecciona al azar 1200 clientes **estratificados** por edad y antigüedad, envía dos recordatorios y una pregunta neutral, y consigue 1000 respuestas (83 %). Resultado: 600 satisfechos, es decir, 60 %, con un intervalo de Wilson de **56,9 % a 63,0 %**. La cifra es menos brillante, pero permite decidir: el lanzamiento se retrasa un mes para resolver las tres quejas más frecuentes.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Comunicar una proporción sin margen de error | Falsa precisión | Intervalo de Wilson junto a la cifra |
| Usar Wald con muestras pequeñas o extremos | Intervalos imposibles o de anchura cero | Intervalo de Wilson |
| Ignorar la tasa de respuesta | Conclusiones sobre quien no se parece a la población | Medir y aumentar la respuesta, comparar perfiles |
| Creer que más respuestas corrigen el sesgo | Un error más preciso | Mejorar el diseño de la muestra |
| Ponderar como si eso arreglara la no respuesta | Sesgo oculto | Ponderar solo variables conocidas y declararlo |
| Preguntas que sugieren la respuesta | Resultados inflados | Redacción neutral y probada |

## Criterio profesional

Un profesional pregunta **quién respondió y quién no** antes de mirar el resultado. Compara el perfil de quienes responden con el de la población y, si difieren, lo dice. Acompaña cada proporción de su intervalo y usa Wilson, sobre todo con pocas respuestas o porcentajes extremos. Calcula el tamaño de muestra **antes** de lanzar la encuesta, en función del margen que necesita la decisión. Y prefiere 400 respuestas de una muestra aleatoria y bien seguida a 40 000 de un formulario abierto: la representatividad pesa más que el volumen. Cuando presenta los resultados, explica el margen en lenguaje llano para que nadie confunda una estimación con un recuento exacto.

## Checklist

- [ ] Definí la población, el marco y cómo se seleccionó la muestra.
- [ ] Calculé el tamaño de muestra según el margen de error necesario.
- [ ] Medí la tasa de respuesta y comparé perfiles.
- [ ] Redacté preguntas neutrales.
- [ ] Calculé el intervalo de Wilson para cada proporción.
- [ ] Comuniqué los resultados con su margen y sus posibles sesgos.

En la práctica programarás el intervalo de Wilson en Python, con los casos límite que hacen fallar a la fórmula clásica.

:::callout[Idea clave]{type="key"}
Una proporción sin margen de error es una falsa certeza: calcula el intervalo de Wilson, diseña la muestra antes de preguntar y desconfía de cualquier encuesta con baja tasa de respuesta.
:::
