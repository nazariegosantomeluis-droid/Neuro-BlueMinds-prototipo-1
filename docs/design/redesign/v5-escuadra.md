# Rediseño v5: «La escuadra»

24 de diciembre de 2026. Rama `mejoras-v5`. Sustituye el marco y la composición del espacio del adulto; conserva el
sistema de diseño (`styles.css`, `src/diseno/sistema.css`), las rutas, los textos clínicos y las compuertas. **La
pantalla del niño no cambia.**

## La idea

AutiPal mide. Lo que lo distingue de otra aplicación con tarjetas es que un centímetro en la pantalla es un centímetro
de verdad, y que cada cifra dice de dónde sale. El rediseño hace visible esa propiedad: el marco de la aplicación es
una **escuadra**, una pieza de tinta en L (riel de navegación y cabecera) cuyos dos cantos están graduados en
milímetros y centímetros con la misma variable `--cm` de los estímulos.

- Con la pantalla calibrada, el riel muestra una barra de un centímetro y dice «Calibrada. Esta barra mide 1 cm»: se
  puede comprobar con una regla sin abrir la calibración.
- Sin calibrar, no se afirma ninguna medida: dice «Sin calibrar. Mide tu pantalla» y lleva a la calibración.
- El dato sale de la compuerta DISP-07 que ya existía (`aptitudNino()`); no hay una regla nueva.

El resto es una hoja de trabajo clara: superficies planas con una línea, sin sombras apiladas ni franjas de color.

## Qué cambió

| Parte | Antes | Ahora |
|---|---|---|
| Navegación | Barra horizontal bajo la cabecera | Riel fijo: con nombre en ≥ 64 rem, angosto con icono y nombre en tableta vertical, barra inferior en teléfono |
| Cabecera | Título con franja del color de la sección | Tinta graduada; el color de la sección queda en el rótulo y en el icono |
| Entrada | Formulario centrado | Panel de tinta con el propósito de la herramienta y, al lado, la llave (PIN) |
| Inicio | Una columna larga | Lo que hay que hacer (primeros pasos, rutas, pendientes) y, al lado, cifras y actividad reciente |
| Cifras | Tarjetas sueltas | Una sola carátula dividida, como la lectura de un instrumento |
| Sesiones | Tarjeta alta con columna lateral vacía | Fecha y sesión a la izquierda, lectura a la derecha |
| Actividades y Modelos | Ocho o nueve renglones por ficha | Dibujo de la tarea, estado y lo esencial; el resto en «Ficha completa». Los límites y la validación nunca quedan plegados |
| Opciones | Control segmentado que se rompía al bajar de línea | Piezas separadas; la elegida lleva palomita además del color |
| Padrón en tableta vertical | Tabla cortada, los botones quedaban fuera de la vista | Ficha por niño, sin desplazamiento lateral |

## Tokens

La hoja `src/diseno/escuadra.css` va al final y **no define otro sistema**. Dentro del marco se vuelven a asignar los
tokens existentes (`--texto`, `--suave`, `--acento`, `--borde`…) a valores sobre tinta, así que los componentes no
necesitan variantes. Medidas propias: `--riel`, `--margen-hoja`. Contrastes comprobados en `test/escuadra.test.js`.

## Movimiento

Ninguna animación nueva con vida propia: solo respuestas a la persona (color al tocar) con `--nb-rapido`, `--nb-medio`
o `--nb-lento` (0 con movimiento reducido), y el marco se queda quieto cuando cambia la página (240 ms).

## De dónde salen las decisiones

- Riel en pantallas anchas y barra inferior en compactas: guía de navegación adaptable de Android
  (<https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation>).
- Procedencia, versión y trazabilidad a la vista en tableros clínicos: HealthManagement, *accountable dashboards*
  (<https://healthmanagement.org>).
- Colores simples, disposición constante, frases cortas y enlaces que dicen a dónde van: carteles de accesibilidad del
  Home Office británico, usuarios en el espectro autista (<https://ukhomeoffice.github.io/accessibility-posters/>).
  Aplica al espacio de la familia y a los terapeutas autistas; la pantalla del niño ya seguía sus propias reglas.
- WCAG 2.2 AA: contraste, foco visible, 1.4.10 (sin desplazamiento lateral), 1.4.1 (nada depende solo del color).

Son guías de diseño, no evidencia de que esta interfaz funcione mejor: eso lo dirá la prueba con terapeutas.

## Lo que no se tocó

Pantalla del niño, tamaños físicos, motor, umbrales, cifrado, auditoría, consentimiento, modo de estudio, compuertas
DISP-07 y DISP-08 y el bloqueo de ACT-18, ACT-19 y ACT-20.
