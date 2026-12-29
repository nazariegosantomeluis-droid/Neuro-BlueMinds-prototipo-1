# Rediseño v6: «La lista»

29 de diciembre de 2026. Rama `mejoras-v6`. Sustituye la composición de la v5 («La escuadra») en el espacio del
adulto. Conserva las rutas, los textos clínicos, las compuertas y los tokens de `styles.css` y `sistema.css`. **La
pantalla del niño no cambia.**

Pedido de Luis: que un terapeuta sepa usarla solo y que no parezca hecha por IA. Señaló cuatro cosas: el marco oscuro
lateral, que todo son tarjetas iguales, demasiado texto, e iconos y colores genéricos. Eligió como dirección una
aplicación de Apple y, al abrir, la lista de sus niños.

## Cuatro reglas

1. **Listas, no tarjetas.** Un grupo blanco sobre fondo gris con filas separadas por una línea.
2. **Un solo botón lleno por pantalla.** Lo demás es texto azul o una fila con flecha.
3. **El color fuerte es la figura de cada niño.** El resto es negro, gris y el azul de lo que se toca.
4. **Sin iconos de adorno.** Lo que se toca lleva su nombre. Quedan los dibujos que enseñan una tarea.

## Del niño a la sesión

`Niños` → toca al niño → `Empezar sesión` → `Empezar la sesión` → «¿Es este niño?». Son tres toques y una confirmación.
La confirmación (R6) evita guardar los datos en el niño equivocado y por eso se queda.

| Parte | Antes | Ahora |
|---|---|---|
| Al abrir | Resumen con rutas, cifras y recientes | La lista de niños; debajo, solo lo que falta hacer |
| Navegación | Riel oscuro con seis destinos | Barra con tres: Niños, Sesiones, Actividades. Asistente, Ayuda y Ajustes, en texto |
| Página del niño | Seis pestañas con subpestañas | Una sola lista de secciones, siempre a la vista en horizontal, y «Empezar sesión» |
| Empezar | Formulario de cuatro pasos, con el niño por elegir | Desde la página del niño: su plan en una pantalla y el botón siempre visible abajo |
| Sesiones, Actividades y Modelos | Tarjetas | Filas. Revisión, límites y validación siguen a la vista |
| Primera vez | Recorrido de siete pasos | Bienvenida con «Probar con un niño de ejemplo» y recorrido de tres pasos |
| Ayuda | Glosario | «Cómo es una sesión», en cinco pasos, y el glosario |

«Nueva sesión» paso a paso sigue existiendo para una actividad suelta o la demostración.

## Lo que se conserva por seguridad

- «No es una herramienta diagnóstica», en todas las pantallas.
- «Pantalla calibrada. Esta barra mide 1 cm», junto a «Empezar sesión» y solo con una calibración válida.
- La compuerta de calibración, el bloqueo en teléfonos y el de ACT-18, ACT-19 y ACT-20.
- Los límites y la validación de cada modelo, y el estado de revisión de cada actividad, sin plegar.

## Hoja de estilo

`src/diseno/lista.css` sustituye a `escuadra.css`, va al final y no define otro sistema. Los tamaños de letra se
multiplican por `--escala`, así que «Tamaño del texto» de Ajustes funciona también aquí.

## En qué se basa

El informe completo está en `docs/research/facil-para-terapeutas.md`. Lo que más pesó:

- En SUPER (2021), 18 terapeutas dieron 97 de 100 a la facilidad de uso y 65 a «puedo aprenderla sin ayuda»
  (<https://pmc.ncbi.nlm.nih.gov/articles/PMC8615374/>).
- La navegación escondida se usa menos que la visible
  (<https://www.nngroup.com/articles/hamburger-menus/>).
- Un botón destacado por pantalla: guía de Apple
  (<https://developer.apple.com/design/human-interface-guidelines/buttons.md>).

**Una diferencia con la evidencia.** El informe recomienda quitar el recorrido inicial
(<https://www.nngroup.com/articles/mobile-tutorials/>). Aquí se conservó, corto, porque la decisión R-09 pidió que
saliera solo.

Nada de esto demuestra que los terapeutas usen mejor esta versión. Se sabrá con P-39.
