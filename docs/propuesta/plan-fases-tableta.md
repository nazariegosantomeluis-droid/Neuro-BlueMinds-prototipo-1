# Plan por fases después de la prueba en tableta

Fecha: 2026-12-23 · Rama `revision-especialistas` · Origen: informe «Informe de la prueba en tableta y propuestas» y `docs/testing/physical-devices/issues.md` (TAB-01 a TAB-04).

Reglas que no cambian en ninguna fase: no se toca `main`, no se despliega sin la autorización de Luis, no hay llamadas reales a la IA ni gasto, solo datos ficticios, ACT-18 a ACT-20 siguen bloqueadas para niños reales, la compuerta de calibración y los centímetros de los estímulos no cambian, y nada emulado se registra como prueba física.

Cada fase se entrega en lotes pequeños, cada uno con su commit, sus pruebas, capturas en tableta, teléfono y computadora emulados, y una versión nueva en el servidor (`revision-v4`, `v5`…) para repetir en la tableta los pasos que toca.

## Fase 1 · El flujo (corrige TAB-01, TAB-02 y TAB-03)

Objetivo: que un terapeuta que nunca vio AutiPal llegue de la entrada a una sesión y a su revisión sin preguntar nada.

| Lote | Qué | Atiende |
| --- | --- | --- |
| 1.1 | Primer arranque: el recorrido empieza solo la primera vez (se puede saltar); un botón crea el niño ficticio y lleva a su perfil; en el entorno de revisión se pueden inscribir niños ficticios desde Niños, marcados como ficticios. | P-01, P-28 |
| 1.2 | Estados vacíos diseñados en Datos y revisión, Sesiones, Panel y Mapa: qué irá ahí, un ejemplo atenuado y la acción que lo llena. | P-28 |
| 1.3 | «Sesión de hoy» como recorrido paso a paso: niño → objetivo → actividades → ajustes → sesión → registro → revisión, con barra de progreso y transición entre pasos. El formulario actual queda como vista avanzada. | P-27, P-05, P-28, P-11 |
| 1.4 | Asistente a la vista: botón fijo en la cabecera del terapeuta que abre un panel lateral con las tareas que tienen sentido en la pantalla abierta, cada una explicada en una línea. Sigue simulado. | P-29 |
| 1.5 | El mapa a un toque desde el perfil, con una explicación de cómo se lee. Modo experto escondido en Ajustes. | P-28, P-01 |

Pasos nuevos del protocolo: P-30 a P-33 (primer arranque, sesión guiada, asistente, estados vacíos). Se repiten P-11, P-28 y P-29.

## Fase 2 · Identidad y pulido

| Lote | Qué | Atiende |
| --- | --- | --- |
| 2.1 | Pantalla de carga con el logo que se desplaza a la esquina; un color propio por sección en cabeceras e iconos; ilustraciones en los estados vacíos; microinteracciones. Todo en el espacio del adulto y apagable con «Reducir movimiento». La pantalla del niño no cambia. | P-01, P-02, P-26, P-27 |
| 2.2 | Recorrido del panel rehecho para que siga el orden de lectura; ficha del dispositivo rediseñada. | P-05, P-02 |
| 2.3 | Resumen para la familia que se arma solo a partir de plantillas revisadas, y que el terapeuta edita antes de compartir (idea 6). | P-23 |
| 2.4 | «Qué tendría que pasar»: junto a cada recomendación del motor, la condición que la haría subir o bajar de nivel (idea 5). | P-09 |

## Fase 3 · Personalización (apagada para niños reales hasta la revisión de especialistas)

| Lote | Qué | Respaldo |
| --- | --- | --- |
| 3.1 | Sesión intercalada: el sistema arma el orden mezclando ensayos de mantenimiento con ensayos nuevos, en la proporción que fije el terapeuta. Los de mantenimiento se marcan aparte para no inflar el acierto. | Charlop et al., 1992; Bottini y Gillis, 2019 |
| 3.2 | Evaluación de preferencias en la tableta: 5 imágenes de temas, el niño elige, la elegida desaparece y vuelve a elegir. No mide habilidades. | Brodhead et al., 2016 |
| 3.3 | Temas del niño con IA supervisada: el terapeuta escribe el interés y el asistente (simulado) propone una variante versionada con el mismo número de opciones y los mismos centímetros. El terapeuta aprueba. | Koegel et al., 2012 |
| 3.4 | Paquete de revisión de especialistas regenerado con las reglas nuevas. | — |

## Fase 4 · Revisión de especialistas y preparación del piloto

- Envío del enlace y del paquete a Cervantes-Saldaña y González Ureña; integración de sus cambios.
- Revisión legal (licencia, aviso de privacidad, COFEPRIS) y comité de ética.
- Prueba completa P-01 a P-33 en la tableta con las medidas anotadas.

## Fase 5 · Después del piloto

- Ajuste de los parámetros del rastreo bayesiano con datos reales y medición de si el motor acierta (propuesta 9).
- Fotos de su mundo para sondeos de generalización (idea 4), con consentimiento aparte.
- Diseños de caso único (L13).
- Fusión con `main` cuando se cumplan las seis condiciones.

## Lo que se necesita de Luis

| Para | Qué |
| --- | --- |
| Antes de la fase 4 | Anotar las medidas con regla de P-03c/d/e, P-12a/b y las cifras de P-20 (TAB-04). |
| Después de cada fase | Publicar la versión en Releases y repetir en la tableta los pasos que se indiquen. |
| Fase 3 | Una lista de 3 a 5 temas iniciales y la decisión sobre el origen de las imágenes temáticas: para un producto de pago no sirven licencias «no comercial» (NC). |
| Fase 4 | Los correos de los especialistas en la política de Access y en `ACCESS_CORREOS`; quién graba los 63 audios; la respuesta de Josesito sobre DISP-25. |
