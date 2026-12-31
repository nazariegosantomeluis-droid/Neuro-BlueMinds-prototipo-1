# v8: apoyo a la decisión

30 de diciembre de 2026. Rama `mejoras-v8`, desde `mejoras-v7`.

Luis aprobó la composición de la v7 («me gusta mucho») y pidió mejorarla, que no pareciera hecha por IA y que el objetivo fuera la mejor plataforma de IA para terapia en autismo. La composición se conserva. Lo que cambia es la parte del motor y del asistente, que era la que se leía como salida de una máquina. La investigación está en [plataforma-ia-para-terapia.md](../../research/plataforma-ia-para-terapia.md).

## La idea

Las reglas proponen, el terapeuta decide y todo se puede comprobar. La ayuda aparece donde se necesita y en las palabras del oficio, sin personaje ni porcentajes de confianza.

| Antes | Ahora | Dónde |
| --- | --- | --- |
| La propuesta del motor estaba en «Sugerencias», con códigos y un formulario | «Para la próxima sesión», en la página del niño: una propuesta, su porqué y tres respuestas de un toque | `src/inteligencia/proxima-sesion.js` |
| «De acuerdo» sería el botón destacado | Los tres botones pesan lo mismo y ninguno viene elegido. La tecla Intro no decide | `recomendacionHTML`, `enlazarDecisiones` |
| Todos los números juntos, incluida «Probabilidad 100 %» | A la vista, lo contado y su margen. Los modelos, en «Detalle técnico» | `aLaVista` |
| No había nota de la sesión | Un borrador escrito con lo registrado, al guardar los registros y en Sesiones | `src/nota-sesion.js` |
| Asistente: diez tarjetas con el botón apagado | Preguntas; la tableta contesta al abrirlas. Lo del modelo externo, junto y al final | `src/ia/asistente-pantalla.js` |
| Informe: lista de «Hecho» e «Interpretación» | Documento: tabla de lo medido, lectura del sistema aparte, límites y firma | `informeHTML` |
| Avance: dos franjas de cifras, enlaces y ocho bloques seguidos | Primero cada actividad, sesión por sesión, dicha en una frase. Lo demás se abre | `porActividadHTML` |
| Detalle de sesión solo con texto | Tira de ensayos en línea recta | `tiraHTML` |
| Códigos ACT, REC y MOD en los textos | El nombre de la actividad; el código queda en el detalle técnico y en lo que se guarda | `src/llano.js` |
| Figuras de catálogo para los niños | Las mismas ocho, redibujadas con el trazo del logotipo | `FORMAS` en `src/ninos-pantalla.js` |

## Reglas

- **La nota no interpreta.** Si algo no se registró, no aparece en el texto y se dice aparte. Termina en «Lo que observé:», vacío. No se guarda en la tableta, porque ahí puede haber nombres (RNF-07). En las fases sin indicadores solo cuenta ensayos (R16) y en el estudio no existe.
- **Dos sesiones no son una tendencia.** Las frases sobre las gráficas repiten conteos; no dicen «mejoró» ni «bajó».
- **La carátula es identidad, no lectura.** Para comparar están los puntos por sesión y la tira.
- **El logotipo no firma nada.** No opina sobre el niño ni acompaña resultados.
- **La IA externa se nombra.** Si algún día se enciende, su texto dice que lo escribió una IA y va debajo de la respuesta de la tableta, sin reemplazarla.
- **Títulos más chicos** que en la v7 y ningún rótulo en mayúsculas.

## Qué no cambió

Reglas, umbrales y orden del motor; lo que se guarda y se audita de cada decisión; medición, estímulos, compuertas, cifrado y consentimiento; las diez tareas del asistente y sus garantías; la pantalla del niño.
