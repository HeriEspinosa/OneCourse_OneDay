---
title: Planificación de capacidad y pruebas de carga
slug: capacidad-y-pruebas-de-carga
objective: Calcular la capacidad necesaria con la ley de Little, margen por zona y pruebas de carga para preparar picos de tráfico previsibles.
minutes: 50
---

## Situación real

Paula es ingeniera de fiabilidad en una tienda online. El último Black Friday, el tráfico se triplicó en diez minutos. El autoescalado tardó seis en añadir instancias, la base de datos rechazó conexiones nuevas y la latencia del checkout pasó de 150 ms a 4 segundos justo en la hora de más ventas. El equipo había probado la aplicación con carga, pero en un entorno con la mitad de datos, sin el proveedor de pagos y con un tráfico uniforme que no se parecía al real.

Este año, la dirección pregunta cuántas instancias hacen falta y si el sistema aguantará. Paula no quiere responder «ponemos el doble por si acaso»: necesita un cálculo que pueda defender y una prueba que lo confirme antes del día clave.

## El concepto

**Ley de Little.** En un sistema estable, el número medio de peticiones en curso es igual a la tasa de llegada por el tiempo que pasa cada una dentro:

`L = λ × W`

Con 1 000 peticiones por segundo y 200 ms de latencia, hay 200 peticiones en vuelo a la vez. Si cada instancia atiende bien 40 a la vez, hacen falta al menos 5 instancias. Esta relación convierte el tráfico previsto en concurrencia, que es lo que realmente consume hilos, conexiones y memoria.

**Utilización y colas.** La latencia no crece de forma lineal con la carga. En un modelo de cola sencillo, el tiempo de respuesta es el tiempo de servicio dividido entre `1 − utilización`:

| Utilización | Tiempo de respuesta con servicio de 100 ms |
|---|---|
| 50 % | 200 ms |
| 70 % | 333 ms |
| 90 % | 1 000 ms |
| 95 % | 2 000 ms |

Por eso se planifica con una utilización objetivo del 60–70 %: el margen restante absorbe picos y variaciones sin que la latencia se dispare.

**Margen ante fallos.** La capacidad debe sobrevivir a la pérdida de una zona de disponibilidad. Si repartes entre tres zonas, las dos restantes deben poder con todo el tráfico; con una sola zona, se reserva al menos una instancia extra (N+1).

**Cuellos de botella aguas abajo.** Más instancias no sirven si la base de datos, la caché o un proveedor externo tienen límites. Multiplica el pool de conexiones por el número de instancias y compáralo con el máximo de la base de datos; revisa las cuotas de terceros y los límites de la nube.

**Pruebas de carga.** Confirman el modelo con la realidad. Hay varios tipos:

- **Carga:** el tráfico esperado en el pico, para verificar latencia y errores.
- **Estrés:** más allá del pico, para descubrir el punto de ruptura y cómo falla.
- **Pico (*spike*):** subidas bruscas, para probar el autoescalado y las colas.
- **Resistencia (*soak*):** carga sostenida durante horas, para encontrar fugas de memoria o conexiones.

Herramientas como k6, Gatling o Locust generan el tráfico; lo importante es que la mezcla de peticiones, los datos y las dependencias se parezcan a producción.

## Ejemplo trabajado

Paula parte del pico del año anterior: 1 200 peticiones por segundo. Marketing prevé un 50 % más, así que planifica para 1 800. La latencia media del checkout es de 120 ms, de modo que por la ley de Little habrá 1 800 × 0,12 = 216 peticiones en vuelo.

Cada instancia atiende 40 peticiones concurrentes, pero Paula quiere trabajar al 70 %: 28 por instancia. Hacen falta 216 / 28 = 7,7, es decir, **8 instancias**. Como el servicio está repartido en tres zonas y debe sobrevivir a la caída de una, las dos restantes deben sumar 8: 4 por zona, **12 instancias** en total. Con las 12 activas, la utilización real es del 45 %; si cae una zona, las 8 restantes trabajan al 67,5 %, dentro del objetivo.

Después revisa las dependencias: 12 instancias con un pool de 20 conexiones suman 240, por debajo del máximo de 300 de la base de datos. Como el autoescalado tarda seis minutos, programa el preescalado a 12 instancias una hora antes de la campaña.

Por último, lanza una prueba de carga con k6 en un entorno con datos de tamaño real y el proveedor de pagos en modo de pruebas, con la mezcla real de navegación, búsqueda y compra. A 1 800 peticiones por segundo, el p99 se mantiene en 310 ms. En la prueba de estrés, el sistema empieza a degradarse a 2 900 peticiones por segundo por la caché, y el equipo documenta ese límite y la acción prevista si se alcanza.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Planificar para el 100 % de utilización | Latencia disparada en cuanto hay variación | Utilización objetivo del 60–70 % |
| Confiar solo en el autoescalado para picos conocidos | Minutos de degradación mientras escala | Preescalar antes del evento |
| Ignorar la caída de una zona | Sobrecarga en cascada en las zonas restantes | Capacidad N+1 o por zona |
| Pruebas con datos pequeños y tráfico uniforme | Resultados optimistas que no se cumplen | Datos, mezcla y dependencias realistas |
| Escalar instancias sin mirar la base de datos | Conexiones agotadas al escalar | Revisar límites aguas abajo |

## Criterio profesional

Convierte las previsiones en números explícitos y deja escritas las hipótesis: tráfico, crecimiento, latencia, utilización objetivo y margen por fallos. Si alguien discrepa, discutiréis hipótesis concretas en lugar de intuiciones.

Desconfía de cualquier capacidad que no se haya probado. Un modelo dice cuánto debería aguantar el sistema; solo una prueba realista dice cuánto aguanta y, sobre todo, cómo falla cuando se supera. Saber el punto de ruptura y el componente que cede primero vale tanto como el resultado nominal.

La capacidad es un compromiso entre coste y riesgo. Para picos previsibles, preescala y reduce después; para el día a día, deja que el autoescalado trabaje con márgenes razonables y vigila la saturación como señal temprana.

## Checklist

- [ ] La capacidad se calcula a partir de tráfico, latencia y concurrencia por instancia.
- [ ] La utilización objetivo deja margen para picos.
- [ ] El sistema soporta la pérdida de una zona.
- [ ] Se han revisado los límites de bases de datos y proveedores.
- [ ] Las pruebas de carga usan datos, mezcla de tráfico y dependencias realistas.

:::callout[Idea clave]{type="key"}
Calcula la capacidad con la ley de Little y una utilización objetivo con margen, dimensiona para sobrevivir a la caída de una zona, revisa los límites aguas abajo y confirma el modelo con pruebas de carga realistas antes del pico.
:::
