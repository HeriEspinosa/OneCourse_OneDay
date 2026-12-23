---
title: 'Arquitectura de información: card sorting y tree testing'
slug: arquitectura-de-informacion
objective: Estructurar y validar taxonomías de navegación mediante card sorting abierto o cerrado y tree testing cuantitativo.
minutes: 50
---

## Situación real

Aprobia ha crecido de 12 a 45 funciones en dos años, y el menú refleja el organigrama: «Operaciones», «Finanzas», «Compliance», «Herramientas». Soporte recibe 300 consultas al mes del tipo «¿dónde cambio quién aprueba las facturas de más de 10.000 €?». El equipo de diseño ya tiene en Figma un menú nuevo, muy pulido, que nadie ha probado. Noelia propone validar la estructura antes de seguir puliendo pantallas.

## El concepto

**Qué es la arquitectura de información.** Define cómo se organizan, nombran y conectan los contenidos y funciones de un producto para que las personas encuentren lo que buscan sin conocer el organigrama de la empresa. Diseñar pantallas de alta fidelidad sobre una estructura rota esconde el problema detrás del estilo visual y encarece cualquier corrección.

Dos técnicas complementarias resuelven esto sin conjeturas: el **card sorting** genera y explora agrupaciones según el modelo mental de los usuarios, y el **tree testing** valida de forma cuantitativa si una jerarquía funciona.

**Card sorting.** Los participantes organizan tarjetas que representan contenidos o acciones reales del producto.

| Modalidad | Dinámica | Cuándo usarla |
|---|---|---|
| Abierto | El participante agrupa y pone nombre a cada grupo | Diseñar una navegación desde cero y descubrir el vocabulario real |
| Cerrado | El participante clasifica en categorías fijas | Comprobar si las etiquetas existentes se entienden |
| Híbrido | Parte de categorías propuestas y permite crear otras | Hacer evolucionar una navegación con funciones nuevas |

Para obtener matrices de similitud y dendrogramas fiables:

- **Entre 30 y 50 tarjetas** representativas. Con 120 aparece la fatiga.
- **Redacción variada.** Si diez tarjetas empiezan por «Gestionar», la gente agrupa por coincidencia de palabras, no por significado.
- **Entre 15 y 30 participantes** por perfil. Los estudios de Tullis y Wood (2004) muestran que las agrupaciones se estabilizan a partir de unos 20–30.

**Tree testing.** También llamado *card sorting* inverso, presenta solo la jerarquía en texto plano, sin colores, iconos ni buscador, y pide encontrar dónde se completarían tareas realistas. Al quitar el diseño visual, cualquier fallo apunta a etiquetas ambiguas o niveles mal estructurados. Es una prueba conductual no moderada: recluta entre 30 y 50 o más participantes por perfil y mide:

- **Tasa de éxito:** porcentaje que elige el nodo correcto.
- **Directness:** porcentaje que llega sin retroceder. Un éxito alto con directness bajo revela que se acertó por ensayo y error.
- **Primer clic:** acertar la rama principal al primer clic predice el éxito; los desvíos muestran qué categorías compiten entre sí.

**Del sorting al test.** El *card sorting* propone hipótesis; el *tree testing* las demuestra. Clasificar tarjetas con calma es muy distinto de encontrar una opción con una tarea real. Lo habitual es comparar el árbol actual con una o dos alternativas antes de diseñar la interfaz.

## Ejemplo trabajado

1. **Card sorting abierto.** Noelia prepara 40 tarjetas con frases naturales («Cambiar quién aprueba facturas grandes», «Ver facturas que vencen esta semana») y recluta a 24 personas que aprueban o pagan facturas.
2. **Patrones.** La matriz de similitud muestra que la gente agrupa por tarea («Pagar», «Aprobar», «Proveedores») y no por departamento. «Compliance» no aparece en ningún grupo: nadie usa esa palabra.
3. **Dos árboles.** Árbol A, el menú pulido del equipo, por áreas. Árbol B, derivado del sorting, por tareas.
4. **Tree testing.** 8 tareas y 80 participantes, 40 por árbol. En la tarea de cambiar el aprobador de facturas grandes, el árbol A obtiene un 38 % de éxito y un 21 % de directness; el árbol B, un 81 % y un 67 %. El primer clic del árbol A se reparte entre «Finanzas» y «Herramientas»: compiten.
5. **Decisión.** El equipo adopta el árbol B, renombra dos etiquetas que siguen dudosas y lo repite con 40 personas antes de diseñar la interfaz. Tres meses después, las consultas a soporte de tipo «¿dónde está…?» bajan un 45 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Menú que copia el organigrama | La gente no conoce la estructura interna | Agrupar según el modelo mental |
| Diseñar alta fidelidad antes | Esconde problemas estructurales | Validar la estructura primero |
| 120 tarjetas | Fatiga y datos pobres | Entre 30 y 50 tarjetas |
| Tarjetas con el mismo prefijo | Agrupaciones por palabras | Redacción variada |
| Validar solo con *card sorting* | Clasificar no es encontrar | *Tree testing* con tareas |
| Mirar solo la tasa de éxito | Oculta el ensayo y error | Añadir directness y primer clic |

## Criterio profesional

Quien diseña arquitectura de información con criterio parte del vocabulario y los modelos mentales de los usuarios, no del organigrama. Usa el *card sorting* para generar hipótesis y el *tree testing* para validarlas con tareas reales y muestras suficientes. Compara alternativas y mira el éxito, el directness y el primer clic antes de invertir en pantallas.

## Checklist

- [ ] La estructura se valida antes de la alta fidelidad.
- [ ] La modalidad de *card sorting* encaja con el objetivo.
- [ ] Hay entre 30 y 50 tarjetas con redacción variada.
- [ ] Participan entre 15 y 30 personas por perfil en el sorting.
- [ ] El *tree testing* usa texto plano y tareas realistas.
- [ ] Participan entre 30 y 50 o más personas por árbol.
- [ ] Se analizan éxito, directness y primer clic.
- [ ] Se comparan al menos dos árboles.

:::callout[Idea clave]{type="key"}
El card sorting propone; el tree testing demuestra. Organiza la navegación según cómo piensan los usuarios y valídala con tareas reales, mirando el éxito, el directness y el primer clic, antes de diseñar una sola pantalla.
:::
