// Fase 1 (lote 1.4, TAB-02, P-29): el asistente a la vista desde la cabecera del terapeuta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { asistenteLateralHTML, EN_UNA_LINEA_TAREA, TAREAS_POR_RUTA, tareasDeRuta, enlaceTarea } from '../src/ia/asistente-lateral.js';
import { TAREAS_EDUCATIVAS } from '../src/ia/tareas.js';
import { GRUPOS_TAREAS } from '../src/ia/asistente-pantalla.js';
import { navHTML } from '../src/paginas.js';
import { buscadorHTML } from '../src/buscador.js';

const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

// v9: el botón es «Busca o pregunta»; las preguntas del asistente aparecen al abrirlo, antes de escribir.
test('«Busca o pregunta» está en la cabecera del terapeuta y abre un diálogo con las preguntas', () => {
  const nav = navHTML('inicio');
  assert.match(nav, /<button type="button" class="nb-buscar-abrir" data-buscar-abrir aria-haspopup="dialog">[\s\S]*Busca o pregunta/);
  assert.match(leer('src/app.js'), /buscadorHTML\(\{ preguntasHTML: enEstudio\(\) \? '' : asistenteLateralHTML\(/, 'en el estudio el asistente no se usa');
  assert.match(leer('src/app.js'), /dialogo\.showModal\(\);/);
  assert.match(leer('src/app.js'), /dialogo\.setAttribute\('aria-label', 'Busca o pregunta'\)/);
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
  assert.match(html, /Sobre <strong>Niño ficticio<\/strong>/);
  assert.match(html, /Usa datos del niño, sin su código/);
});

test('el panel no envía nada: sin niño pide elegir uno y avisa si no hay asistente configurado', () => {
  const html = asistenteLateralHTML({ ruta: 'inicio' });
  assert.match(html, /Elige un niño primero\./);
  assert.doesNotMatch(html, /Abrir esta tarea/);
  assert.match(html, /No se envía nada\./);
  assert.doesNotMatch(leer('src/ia/asistente-lateral.js'), /fetch\(|pedirTarea|enviar\(/);
  assert.match(buscadorHTML(), /aria-label="Cerrar el buscador"/);
  assert.doesNotMatch(leer('src/buscador.js'), /fetch\(|localStorage|setItem/, 'lo que se escribe no se envía ni se guarda');
});

test('el panel entra con un desplazamiento corto que se apaga con el movimiento reducido; botones de 44 px', () => {
  const css = leer('src/diseno/hoja.css');
  assert.match(css, /dialog\.nb-buscador \{[^}]*transition: translate var\(--nb-medio\)/);
  assert.match(css, /@starting-style \{\s*dialog\.nb-buscador\[open\] \{/);
  assert.match(css, /\.nb-buscador-caja button \{\s*min-width: 2\.75rem;\s*min-height: 2\.75rem;/);
  assert.match(css, /\.nb-filas \.nb-fila \{\s*min-height: 4rem;/, 'cada pregunta es un renglón completo');
});

test('sin IA encendida, el panel pone primero lo que la tableta puede contestar y avisa cuáles la necesitan', () => {
  const html = asistenteLateralHTML({ ruta: 'inicio', codigo: 'demo-nino' });
  assert.ok(html.indexOf('data-tarea-lateral="resumir_sesiones"') < html.indexOf('data-tarea-lateral="plan_educativo"'));
  assert.equal((html.match(/Necesita un modelo de IA, que está apagado/g) ?? []).length, 2);
  assert.doesNotMatch(asistenteLateralHTML({ ruta: 'inicio', codigo: 'demo-nino', activo: true }), /está apagado/);
});
