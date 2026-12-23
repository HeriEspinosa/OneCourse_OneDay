---
title: Diseño de equipos, Team Topologies y carga cognitiva
slug: diseno-de-equipos-y-team-topologies
objective: Diseñar la estructura de equipos con Team Topologies, la ley de Conway y la carga cognitiva para reducir dependencias y acelerar la entrega.
minutes: 50
---

## Situación real

Sergio es vicepresidente de ingeniería en Mercapago, una plataforma de pagos para comercios con 70 ingenieros. Los equipos están organizados por capas técnicas: interfaz, servicios, base de datos y operaciones. Cualquier funcionalidad, por pequeña que sea, pasa por tres o cuatro equipos, cada uno con su cola de trabajo. El tiempo de entrega medio es de 12 días, la mitad esperando a otros equipos. Además, el equipo de operaciones atiende peticiones de todos y se ha convertido en un cuello de botella. La dirección propone contratar 20 personas más. Sergio sospecha que el problema no es el número de personas, sino cómo están organizadas.

## El concepto

**La ley de Conway.** Melvin Conway observó en 1968 que las organizaciones diseñan sistemas que copian su estructura de comunicación. Si los equipos se organizan por capas, la arquitectura también tendrá capas acopladas, y cada cambio necesitará coordinar a varios equipos. La **maniobra inversa de Conway** consiste en diseñar los equipos según la arquitectura que se quiere conseguir.

**Carga cognitiva.** Un equipo solo puede dominar una cantidad limitada de sistemas, tecnologías y dominios. Si se le asignan demasiados, trabaja más despacio, comete más errores y depende de otros. El tamaño también importa: los equipos estables de unas 5 a 9 personas mantienen la confianza y la comunicación.

**Team Topologies.** Matthew Skelton y Manuel Pais proponen cuatro tipos de equipo:

| Tipo | Función | Ejemplo |
|---|---|---|
| **Alineado con un flujo** | Entrega de principio a fin un flujo de valor para un tipo de usuario o un dominio | Equipo de cobros a comercios |
| **De plataforma** | Ofrece servicios internos en autoservicio que reducen la carga de los equipos de flujo | Despliegue, observabilidad, bases de datos gestionadas |
| **Facilitador** | Ayuda temporalmente a otros equipos a adquirir una capacidad | Equipo que enseña pruebas automatizadas |
| **De subsistema complejo** | Mantiene una parte que exige conocimiento muy especializado | Motor de detección de fraude |

La mayoría de los equipos deberían estar **alineados con un flujo**. Los demás existen para reducir su carga cognitiva.

**Modos de interacción.** Los equipos se relacionan de tres formas:

- **Colaboración:** trabajan juntos durante un tiempo limitado para descubrir algo nuevo.
- **Como servicio:** un equipo consume lo que otro ofrece, con una interfaz clara y sin coordinación constante.
- **Facilitación:** un equipo ayuda a otro a aprender y luego se retira.

Si dos equipos colaboran de forma permanente, probablemente la frontera entre ellos está mal trazada.

**Evolucionar el diseño.** Las fronteras entre equipos no son permanentes. Cuando un producto crece, un dominio se complica o una plataforma madura, la estructura adecuada también cambia. Conviene revisar el diseño cada pocos trimestres con señales sencillas: cuántas funcionalidades necesitan más de un equipo, cuánto tiempo espera el trabajo a otros equipos y cómo valoran los equipos su propia carga cognitiva.

**Plataforma como producto.** Un equipo de plataforma trata a los demás equipos como sus clientes: documentación, autoservicio, medición de la adopción y escucha de las necesidades. Una plataforma que obliga a abrir peticiones para todo es otro cuello de botella.

## Ejemplo trabajado

Sergio rediseña la organización en un trimestre:

1. **Flujos de valor.** Identifica tres: alta y gestión de comercios, cobros y pagos, y conciliación e informes.
2. **Equipos alineados con un flujo.** Crea seis equipos de 6 a 8 personas, dos por flujo, cada uno con capacidades de interfaz, servicios y datos.
3. **Plataforma.** Las personas de operaciones forman un equipo de plataforma que ofrece despliegue, observabilidad y bases de datos en autoservicio.
4. **Subsistema complejo.** El motor antifraude queda en un equipo especializado que ofrece una interfaz clara al resto.
5. **Facilitador.** Un pequeño equipo dedica dos trimestres a ayudar a los equipos nuevos con pruebas automatizadas y luego se disuelve.
6. **Interacciones.** Cada relación entre equipos se define como colaboración, servicio o facilitación, con fecha de revisión.

Seis meses después, el 80 % de las funcionalidades se entregan dentro de un solo equipo y el tiempo de entrega baja de 12 a 4 días, sin contratar a las 20 personas.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Equipos por capas técnicas | Cada cambio cruza varios equipos | Equipos alineados con un flujo |
| Contratar para resolver dependencias | Más personas, más coordinación | Rediseñar las fronteras |
| Equipos demasiado grandes o cambiantes | Se pierde confianza y comunicación | Equipos estables de 5 a 9 personas |
| Plataforma que funciona por peticiones | Nuevo cuello de botella | Autoservicio y trato de producto |
| Colaboración permanente entre equipos | Frontera mal trazada | Revisar responsabilidades |
| Ignorar la carga cognitiva | Lentitud y errores | Limitar dominios y tecnologías por equipo |

## Criterio profesional

Quien diseña organizaciones de ingeniería con criterio sabe que la estructura de equipos y la arquitectura se influyen mutuamente. Organiza la mayoría de los equipos alrededor de flujos de valor y usa plataforma, facilitación y subsistemas complejos para reducir su carga cognitiva. Define cómo se relaciona cada par de equipos y revisa esas relaciones con el tiempo. Mide el resultado en dependencias y tiempo de entrega. Y antes de pedir más personas, comprueba si el problema es cómo están organizadas las que ya hay.

## Checklist

- [ ] Los flujos de valor están identificados.
- [ ] La mayoría de los equipos están alineados con un flujo.
- [ ] La carga cognitiva de cada equipo es razonable.
- [ ] Los equipos son estables y de 5 a 9 personas.
- [ ] La plataforma ofrece autoservicio.
- [ ] Cada interacción entre equipos tiene un modo definido.
- [ ] Las colaboraciones tienen fecha de revisión.
- [ ] Se miden las dependencias y el tiempo de entrega.

:::callout[Idea clave]{type="key"}
Los sistemas copian la estructura de comunicación de quien los construye. Organiza equipos alineados con flujos de valor y usa plataforma y facilitación para reducir su carga cognitiva antes de contratar más.
:::
