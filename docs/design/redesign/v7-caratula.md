# Rediseño v7: «Campo y carátula»

29 de diciembre de 2026. Rama `mejoras-v7`, sobre `mejoras-v6`. Cambia la composición y el movimiento del espacio del
adulto. Conserva las rutas, los textos clínicos, las compuertas y los cálculos. **La pantalla del niño no cambia.**

Pedido de Luis: que se vea seria e innovadora, que no parezca hecha por IA, que no se sienta simple y a la vez llena de
información, y que tenga animaciones profesionales, como el logo que aparece y se va a la esquina superior derecha. Vio
tres propuestas (Registro, Cabina y Figura) y eligió una combinación de la segunda y la tercera.

## Cuatro reglas

1. **Cada niño es un color.** Su campo llena buena parte de la tableta: siempre se sabe de quién es lo que se ve.
2. **La sesión es una carátula.** Una marca por ensayo. Es el único dibujo de la aplicación, y sale de los datos.
3. **Lo que se lee va en una hoja clara** (oscura en modo oscuro). Textos largos, tablas y formularios nunca van sobre el
   color. La excepción es el plan de la sesión, que son pocas líneas en blanco con contraste de 7 a 1 o más.
4. **En cada pantalla manda una sola cosa.** Lo demás se abre al tocarlo.

## La carátula

| Marca | Qué dice |
|---|---|
| Blanca y entera | Acertó |
| Ámbar y partida | Dio otra respuesta (la forma cambia, no solo el color) |
| Muy corta | No respondió |
| Largo | Tiempo de respuesta, hasta 3 segundos |
| Hueco | Cambio de actividad |
| Todas iguales | Sesión cuyos resultados no se muestran (estudio y decisión R16) |

Usa los mismos ensayos que los indicadores (`utilizable`) y el mismo tiempo (`rtDe`). No es un puntaje: no hay aro que se
llene ni color que apruebe o repruebe. «Aciertos por sesión» sí es una línea de puntos con su intervalo de Wilson, porque
comparar en un círculo es más lento que en una línea. Junta todas las actividades y lo dice; para comparar una, manda a
Avance.

## Pantallas

| Pantalla | Campo | Hoja |
|---|---|---|
| Niños | Uno por niño; el que toca atender, más grande. De 6 a 9, en dos renglones; más de 9, se desplaza en su lugar | Debajo: lo que falta por hacer |
| Página del niño | Media tableta: carátula, figura y nombre | «¿Hacemos la sesión 13?», aciertos por sesión y a dónde ir |
| Objetivos, Avance y demás | Se estrecha y lleva la lista de secciones | El contenido |
| Antes de empezar | Toda la pantalla; «Empezar» es el centro de la carátula vacía | — |
| «¿Es este niño?» | Toda la pantalla, con su figura en grande | — |
| Cierre de la sesión | La carátula de lo que se acaba de hacer | Los registros |
| Sesiones | La de la sesión que se abre | La lista |
| Actividades | Tinta, con el dibujo de la actividad | Nombres que se abren uno a uno |
| Ajustes, Ayuda, Modelos y otras | Tinta, con el título y el índice | El contenido |
| Familia | El color y la figura de su niño, sin carátula | Participación y lo compartido |

En vertical y en teléfono el campo va arriba.

## Movimiento

Nada usa `@keyframes`. Cada pieza dura de 150 a 450 ms y ocurre una vez.

| Momento | Qué pasa |
|---|---|
| Al abrir | El símbolo recibe su nombre (250 ms), espera y viaja haciéndose pequeño a la esquina superior derecha (450 ms). En total, 950 ms. Un toque o una tecla la terminan |
| Al entrar con el PIN | Los campos de los niños suben uno tras otro |
| Al abrir un niño, una sección o la sesión | Su campo, su carátula, su figura y su nombre viajan de una pantalla a la otra (420 ms); la cabecera se queda quieta |
| Al tocar otra sesión | La carátula gira a esa sesión |
| Al llegar a la gráfica | Los puntos aparecen de la primera sesión a la última |

Con «Reducir el movimiento», del sistema o de Ajustes, no hay ninguna.

## Hojas y letra

`src/diseno/caratula.css` va al final y compone sobre `lista.css`. Los colores de cada niño son los siete de `src/ninos.js`
en oscuro. La letra del adulto pasa a Atkinson Hyperlegible Next (OFL, alojada en `assets/fonts/`); la pantalla del niño y
sus muestras conservan la que tenían.

## Límites

- No se ha probado con terapeutas. Que se vea mejor no demuestra que se use mejor (P-39 sigue pendiente).
- En la pantalla de inicio se ven, sin entrar, las respuestas de la última sesión de cada niño. Es el espacio del
  terapeuta, detrás del PIN, pero conviene no dejarla a la vista de una familia.
- Los siete colores se distinguen en pantalla; verde y celeste son los más cercanos. Por eso el nombre y la figura
  siempre acompañan al color.

El fundamento está en `docs/research/interfaz-clinica-seria.md`.
