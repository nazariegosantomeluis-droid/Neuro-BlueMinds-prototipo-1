# Verificación de la evolución (etapas 0 a 5)

Etapa 6 del plan (10 dic 2026). Qué se comprobó, con qué y qué queda sin comprobar. La auditoría de partida está en [`docs/revision/2026-12-auditoria-evolucion.md`](../revision/2026-12-auditoria-evolucion.md).

## Pruebas automáticas

| Momento | Pruebas | Resultado |
| --- | --- | --- |
| Partida (auditoría) | 650 | 650 pasan |
| Etapa 1 (PR #29) | 657 | 657 pasan |
| Etapas 1b a 5 (esta rama) | 678 | 678 pasan |

Ninguna prueba se quitó. Dos se ajustaron por un cambio de formato documentado: el mensaje al servicio de IA lleva ahora la tarea junto al resumen (`test/etapa1.test.js`, E-01) y el resumen del informe lleva el nombre de la tarea (`test/modelos.test.js`).

Pruebas nuevas por etapa:

| Etapa | Archivo | Qué comprueba |
| --- | --- | --- |
| Intermediario gratuito | `test/etapa1.test.js` (E-01b) | La versión de Cloudflare Workers usa el mismo núcleo, exige sus variables, responde a CORS, limpia el resumen y no guarda la clave en `wrangler.toml` |
| 3 | `test/graficas.test.js` | Ejes, intervalo, evolución con huecos, histograma, «Faltan datos», sin verde ni rojo, el modo de estudio queda igual, solo sesiones con panel completo |
| 4 | `test/etapa4.test.js` | Los doce modelos del catálogo con sus diez campos; los mínimos del catálogo son los del código; la calibración recupera pendiente 1 y 0.5; el entrenamiento la guarda |
| 5 | `test/etapa5.test.js` | Las ocho tareas; cada una manda solo lo que usa y nada identificable; periodos; tareas sin datos deshabilitadas; n-de-1 sin código; el intermediario acepta solo esas tareas; nunca en el estudio |

## Comprobaciones de la aplicación

- `npm run check-items`: sin errores (solo avisos de revisión de imágenes).
- Navegador (Playwright, Chromium): 1280×800 en claro y 800×1280 en oscuro, por inicio, ajustes, niños, panel, panel de una sesión, modelos, sesiones, galería y pantalla del niño. Sin errores de consola.
- Rendimiento (etapa 1, CPU 4 veces más lenta): la pantalla de modelos bloqueaba el hilo 4.5 s; con el Web Worker, 0.14 s. Las gráficas del panel son SVG en texto, sin bibliotecas; no corren durante la sesión del niño.

## Invariantes que no se tocaron

- Motor de ensayos, registro, almacén cifrado, auditoría encadenada, exportación y recibos: sin cambios en esta rama.
- Modo de estudio: el panel conserva sus frases fijas (la prueba compara el HTML con y sin gráficas); los modelos, las gráficas, la ficha de calidad del panel y el redactor no aparecen.
- Pantalla del niño: sin cambios.
- La IA no cambia sesiones ni parámetros: el borrador no se guarda en el registro y el redactor no tiene acceso a la regla de adaptación ni a la envolvente.

## Sin verificar

| Qué | Por qué | Cómo cerrarlo |
| --- | --- | --- |
| Publicar el Worker en Cloudflare | Requiere la cuenta de Luis; el empaquetado con `wrangler` no se pudo correr aquí | Seguir `docs/servidor/redactor/README.md`; si `wrangler deploy` falla al empaquetar, revisar la ruta a `src/modelos/redactor.js` |
| Borradores reales del servicio de IA | Requiere la clave y créditos | Probar las ocho tareas con el niño de demostración y revisar que no inventen datos |
| Latencia y rendimiento en tabletas Android reales | Sin tableta en este entorno | H8.2 y la guía de pendientes del equipo |
| Validez de las gráficas con terapeutas | Requiere la revisión en vivo | Pedir a los especialistas que lean una sesión y la evolución del niño de demostración |
| Calibración de la red bayesiana | Sin episodios marcados | Catálogo de modelos, red bayesiana |
