// Fase 1 (lote 1.4, TAB-02, P-29): el asistente a la vista desde la cabecera del terapeuta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { asistenteLateralHTML, EN_UNA_LINEA_TAREA, TAREAS_POR_RUTA, tareasDeRuta, enlaceTarea } from '../src/ia/asistente-lateral.js';
import { TAREAS_EDUCATIVAS } from '../src/ia/tareas.js';
import { GRUPOS_TAREAS } from '../src/ia/asistente-pantalla.js';
import { navHTML } from '../src/paginas.js';

const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('el botón «Asistente» está en la cabecera del terapeuta y abre un diálogo', () => {
  const nav = navHTML('inicio');
  assert.match(nav, /<button type="button" class="[^"]*nb-asistente-boton" data-asistente-abrir aria-haspopup="dialog">/);
  assert.match(leer('src/app.js'), /dialogo\.showModal\(\);/);
  assert.match(leer('src/app.js'), /dialogo\.setAttribute\('aria-labelledby', 'asistente-lateral-titulo'\)/);
});

test('las diez tareas de la PR #35 tienen su línea para el terapeuta, sin quitar ni añadir ninguna', () => {
  const diez = GRUPOS_TAREAS.flatMap(([, , c]) => c).sort();
  assert.equal(diez.length, 10);
  assert.deepEqual(Object.keys(EN_UNA_LINEA_TAREA).sort(), diez);
  assert.deepEqual(Object.keys(TAREAS_EDUCATIVAS).sort(), diez);
  for (const lista of Object.values(TAREAS_POR_RUTA)) for (const k of lista) assert.ok(diez.includes(k), k);
});

test('el panel ofrece las tareas de la pantalla abierta y lleva a la tarea de siempre', () => {
  assert.deepEqual(tareasDeRuta('galeria'), ['variantes', 'adaptar_instrucciones', 'apoyos_visuales']);
  assert.deepEqual(tareasDeRuta('desconocida'), ['resumir_sesiones', 'proponer_actividades', 'variantes']);
  const html = asistenteLateralHTML({ ruta: 'panel', codigo: 'demo-nino', etiquetaNino: 'Niño ficticio' });
  for (const k of TAREAS_POR_RUTA.panel) assert.ok(html.includes(`href="${enlaceTarea('demo-nino', k).replaceAll('&', '&amp;')}"`), k);
  assert.match(html, /Datos de: <strong>Niño ficticio<\/strong>/);
  assert.match(html, /Usa datos del niño, sin su código/);
});

test('el panel no envía nada: sin niño pide elegir uno y avisa si no hay asistente configurado', () => {
  const html = asistenteLateralHTML({ ruta: 'inicio' });
  assert.match(html, /Elige un niño primero\./);
  assert.doesNotMatch(html, /Abrir esta tarea/);
  assert.match(html, /No se envía nada\./);
  assert.doesNotMatch(leer('src/ia/asistente-lateral.js'), /fetch\(|pedirTarea|enviar\(/);
  assert.match(html, /aria-label="Cerrar el asistente"/);
});

test('el panel entra con un desplazamiento corto que se apaga con el movimiento reducido; botones de 44 px', () => {
  const css = leer('src/diseno/sistema.css');
  assert.match(css, /dialog\.nb-asistente-lateral \{[^}]*transition: translate var\(--nb-medio\)/);
  assert.match(css, /@starting-style \{\s*dialog\.nb-asistente-lateral\[open\] \{/);
  assert.match(css, /\.nb-asistente-cabeza button \{\s*min-inline-size: 44px;\s*min-block-size: 44px;/);
  assert.match(css, /\.nb-asistente-tarea \.boton \{\s*min-height: 44px;/);
});

test('sin IA encendida, el panel pone primero lo que la tableta puede contestar y avisa cuáles la necesitan', () => {
  const html = asistenteLateralHTML({ ruta: 'inicio', codigo: 'demo-nino' });
  assert.ok(html.indexOf('data-tarea-lateral="resumir_sesiones"') < html.indexOf('data-tarea-lateral="plan_educativo"'));
  assert.equal((html.match(/Necesita un modelo de IA, que está apagado/g) ?? []).length, 2);
  assert.doesNotMatch(asistenteLateralHTML({ ruta: 'inicio', codigo: 'demo-nino', activo: true }), /está apagado/);
});
