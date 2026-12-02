// Tanda 11, idea 1: ficha de calidad del dato (modo clínico).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fichaDeCalidad, medidasDeSesion, estadoFrente, indiceCambioFiable, fichaHTML, RCI_ACTIVO } from '../src/clinico/ficha-calidad.js';
import { filas, omision } from '../tools/filas-prueba.mjs';

const plantillas = JSON.parse(readFileSync(new URL('../src/clinico/plantillas.json', import.meta.url), 'utf8'));
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const sesion = (n, f = () => ({})) => filas(n, (k) => ({ cuadros_total: 100, cuadros_perdidos: k === 1 ? 2 : 0, tr_bruto_ms: 700 + k * 5, ...f(k) }));

test('medidas: ensayos válidos, cuadros perdidos, acierto con Wilson y mediana con su intervalo', () => {
  const m = medidasDeSesion(sesion(30, (k) => (k <= 3 ? omision : k <= 9 ? { acierto: false, opcion_elegida_id: 'x' } : {})));
  assert.equal(m.total, 30);
  assert.equal(m.validos, 27);
  assert.equal(m.cuadrosPerdidos, 2);
  assert.equal(m.conRespuesta, 27);
  assert.equal(m.aciertos, 21);
  assert.ok(m.aciertoIC[0] < 21 / 27 && m.aciertoIC[1] > 21 / 27);
  assert.ok(m.medianaIC[0] <= m.medianaTR && m.medianaTR <= m.medianaIC[1]);
});

test('tres estados con texto neutral: faltan datos sin 5 sesiones previas; dentro o supera la variación habitual', () => {
  assert.equal(estadoFrente(0.8, [0.8, 0.82, 0.79, 0.81]), 'faltan');
  assert.equal(estadoFrente(0.8, [0.8, 0.82, 0.79, 0.81, 0.8]), 'dentro');
  assert.equal(estadoFrente(0.3, [0.8, 0.82, 0.79, 0.81, 0.8]), 'supera');
  const textos = ['CAL-09', 'CAL-10', 'CAL-11'].map((id) => plantillas.plantillas[id].texto);
  assert.deepEqual(textos, ['supera la variación habitual', 'dentro de la variación habitual', 'faltan datos']);
});

test('sin colores y solo con plantillas; sin desempeño donde el panel no muestra indicadores (R16)', () => {
  const previas = [1, 2, 3, 4, 5].map(() => sesion(30));
  const html = fichaHTML(fichaDeCalidad(sesion(30), previas), plantillas, esc);
  assert.doesNotMatch(html, /verde|rojo|green|red|#[0-9a-f]{3,6}|style=/i);
  const sinTexto = html.replace(/<(\w+)[^>]*data-plantilla="(CAL-\d+)"[^>]*>[^<]*<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/[\s·]+/g, '');
  assert.equal(sinTexto, '');
  const soloCalidad = fichaDeCalidad(sesion(30), previas, { desempeno: false }).map((x) => x.id);
  assert.deepEqual(soloCalidad, ['CAL-02', 'CAL-03', 'CAL-05']);
});

test('el índice de cambio fiable está preparado pero apagado (R12 y R17)', () => {
  assert.equal(RCI_ACTIVO, false);
  assert.equal(indiceCambioFiable(10, 14, 2, 0.8), null);
  assert.ok(Math.abs(indiceCambioFiable(10, 14, 2, 0.8, { activo: true }) - 4 / Math.sqrt(2 * 4 * 0.2)) < 1e-12);
});

test('app.js la muestra al cerrar la sesión solo fuera del modo de estudio (modo clínico)', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /const ficha = resultados && !enEstudio\(\) && state\.plantillasClinico \? fichaHTML\(fichaDeCalidad\(/);
});
