// Latencia por modelo de tableta (H8.2; RNF-02; Arquitectura 5.3 y 13.2; tanda 14): prueba #latencia,
// tools/latencia.mjs y config/latencias.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { latenciaDelModelo, estadoDelModelo, medirPrueba, csvDeLatencia, latenciaHTML, resumen, COLUMNAS_LATENCIA, MINIMO_ENSAYOS, DE_MAXIMA_MS } from '../src/latencia.js';
import { sistemaDelDispositivo } from '../src/dispositivo.js';
import { guardarLatencia } from '../tools/latencia.mjs';
import { parsearCSV } from '../src/compuerta.js';

const medido = { latencia_ms: 71.3, de_ms: 4.2, n: 110, admitido: true, sistema: '13', metodo: 'Arduino con piezo y sensor', fecha: '2026-12-10' };
const tabla = { modelos: { 'SM-X200': medido, 'TB-X606F': { ...medido, de_ms: 11.5, admitido: false } } };
const fila = (prueba, n, extra = {}) => ({ prueba, ensayo: String(n), modelo: 'SM-X200', sistema: '13', navegador: 'UA', pantalla: '1340x800 @1.5x', hz: '60', cuadros_perdidos_pct: '0.4', audio_reportado_ms: '42', version_app: '1.0.0', ...extra });
const tableta = (prueba, n, extra) => Array.from({ length: n }, (_, i) => fila(prueba, i + 1, extra?.(i)));
// Mediciones del Arduino: 60, 70 y 80 ms en ciclo (media 70; DE ≈ 8.2).
const arduino = (n, valor = (i) => 60 + 10 * (i % 3)) => Array.from({ length: n }, (_, i) => ({ ensayo: String(i + 1), ms: String(valor(i)) }));

test('Arquitectura 13.2 y RNF-02: al menos 100 repeticiones y admisión con DE de 8 ms o menos', () => {
  assert.equal(MINIMO_ENSAYOS, 100);
  assert.equal(DE_MAXIMA_MS, 8);
  assert.deepEqual(resumen([1, 2, 3, 4]), { media_ms: 2.5, de_ms: 1.3, mediana_ms: 2.5, min_ms: 1, max_ms: 4, n: 4 });
});

test('cada tableta toma la latencia de su modelo solo si está medido, admitido y con la misma versión mayor de Android', () => {
  assert.equal(latenciaDelModelo(tabla, 'SM-X200', '13'), 71.3);
  assert.equal(latenciaDelModelo(tabla, ' SM-X200 ', ''), 71.3, 'si el navegador no da la versión, se usa la del modelo');
  assert.equal(latenciaDelModelo(tabla, 'SM-X200', '14'), null);
  assert.equal(estadoDelModelo(tabla, 'SM-X200', '14').estado, 'otro-sistema');
  assert.equal(latenciaDelModelo(tabla, 'TB-X606F', '13'), null);
  assert.equal(estadoDelModelo(tabla, 'TB-X606F').estado, 'no-admitido');
  assert.equal(latenciaDelModelo(tabla, 'otro'), null);
  assert.equal(latenciaDelModelo(tabla, ''), null);
  assert.equal(latenciaDelModelo(null, 'SM-X200'), null);
  const vacia = JSON.parse(readFileSync(new URL('../config/latencias.json', import.meta.url), 'utf8'));
  assert.deepEqual(vacia.modelos, {}, 'ningún modelo se da por medido sin medirlo');
});

test('prueba «toque»: la latencia de cada ensayo es la del montaje; media, DE y admisión', () => {
  const r = medirPrueba(tableta('toque', 111), arduino(111));
  assert.equal(r.media_ms, 70);
  assert.equal(r.n, 111);
  assert.equal(r.de_ms, 8.2);
  assert.equal(r.admitido, false, 'DE de 8.2 ms: no se admite');
  assert.equal(medirPrueba(tableta('toque', 110), arduino(110, (i) => 68 + (i % 5))).admitido, true);
});

test('con video: ms = (cuadro_fin − cuadro_inicio) × 1000 / fps', () => {
  const v = Array.from({ length: 100 }, (_, i) => ({ ensayo: String(i + 1), cuadro_inicio: '100', cuadro_fin: '117' })); // 17 cuadros a 240 fps
  assert.equal(medirPrueba(tableta('toque', 100), v, { fps: 240 }).media_ms, 70.8);
  assert.throws(() => medirPrueba(tableta('toque', 100), v), /fps/);
});

test('prueba «aparicion»: lo que de verdad se suma a tr_bruto_ms (tr_bruto − tiempo verdadero)', () => {
  const t = tableta('aparicion', 100, () => ({ tr_bruto_ms: '475' }));
  assert.equal(medirPrueba(t, arduino(100, () => 400)).media_ms, 75);
});

test('los ensayos perdidos o sin pareja no cuentan, y con menos de 100 no se guarda nada', () => {
  const a = arduino(105).map((x, i) => (i < 3 ? { ...x, ms: '' } : x));
  a.push({ ensayo: '999', ms: '70' });
  const r = medirPrueba(tableta('toque', 105), a);
  assert.equal(r.n, 102);
  assert.deepEqual(r.sin_pareja, [1, 2, 3, 999]);
  assert.throws(() => medirPrueba(tableta('toque', 99), arduino(99)), /al menos 100/);
});

test('tools/latencia.mjs guarda lo que pide Arquitectura 5.3 y agrega audio y comprobación al mismo modelo', () => {
  const dir = mkdtempSync(join(tmpdir(), 'latencia-'));
  const ruta = join(dir, 'latencias.json');
  writeFileSync(ruta, JSON.stringify({ nota: 'x', modelos: {} }));
  assert.throws(() => guardarLatencia({ tableta: tableta('toque', 110), anotaciones: arduino(110), ruta }), /--responsable/);
  guardarLatencia({ tableta: tableta('toque', 110), anotaciones: arduino(110, (i) => 68 + (i % 5)), responsable: 'Nombre Apellido', fabricante: 'Samsung', fecha: '2026-12-10', ruta });
  let e = JSON.parse(readFileSync(ruta, 'utf8')).modelos['SM-X200'];
  assert.deepEqual(
    { fabricante: e.fabricante, sistema: e.sistema, hz: e.hz, cuadros_perdidos_pct: e.cuadros_perdidos_pct, latencia_ms: e.latencia_ms, n: e.n, admitido: e.admitido, fecha: e.fecha, responsable: e.responsable },
    { fabricante: 'Samsung', sistema: '13', hz: 60, cuadros_perdidos_pct: 0.4, latencia_ms: 70, n: 110, admitido: true, fecha: '2026-12-10', responsable: 'Nombre Apellido' },
  );
  assert.ok(e.de_ms <= 8);
  guardarLatencia({ tableta: tableta('audio', 100), anotaciones: arduino(100, () => 120), fecha: '2026-12-11', ruta });
  guardarLatencia({ tableta: tableta('aparicion', 100, () => ({ tr_bruto_ms: '473' })), anotaciones: arduino(100, () => 400), fecha: '2026-12-11', ruta });
  e = JSON.parse(readFileSync(ruta, 'utf8')).modelos['SM-X200'];
  assert.equal(e.latencia_ms, 70, 'el audio y la comprobación no cambian la latencia que se resta');
  assert.equal(e.audio_ms, 120);
  assert.equal(e.audio_reportado_ms, 42);
  assert.deepEqual(e.comprobacion, { media_ms: 73, de_ms: 0, n: 100, diferencia_con_toque_ms: 3, metodo: 'Arduino con piezo y sensor', fecha: '2026-12-11' });
  assert.equal(latenciaDelModelo(JSON.parse(readFileSync(ruta, 'utf8')), 'SM-X200', '13'), 70);
});

test('el CSV de la prueba trae sus columnas y se vuelve a leer igual', () => {
  const csv = csvDeLatencia([{ ...fila('toque', 1), t_aparicion_ms: '', t_toque_ms: 1470.4, tr_bruto_ms: '', fecha: '2026-12-10T10:00:00.000Z', navegador: 'Mozilla/5.0 (Linux; Android 10; K), x' }]);
  assert.equal(csv.split('\n')[0], COLUMNAS_LATENCIA.join(','));
  const [f] = parsearCSV(csv);
  assert.equal(f.t_toque_ms, '1470.4');
  assert.equal(f.navegador, 'Mozilla/5.0 (Linux; Android 10; K), x');
});

test('«Personas y tableta» dice si el modelo está medido, no admitido o medido con otro Android', () => {
  assert.match(latenciaHTML(tabla, 'SM-X200', '13'), /data-latencia="medida".*71\.3 ms/);
  assert.match(latenciaHTML(tabla, 'TB-X606F', '13'), /data-latencia="no-admitido"/);
  assert.match(latenciaHTML(tabla, 'SM-X200', '14'), /data-latencia="otro-sistema".*#latencia/);
  assert.match(latenciaHTML(tabla, 'otro'), /data-latencia="sin-medir".*#latencia/);
  assert.match(latenciaHTML(tabla, ''), /data-latencia="sin-modelo"/);
});

test('sistemaDelDispositivo da la versión mayor de Android desde userAgentData', async () => {
  assert.equal(await sistemaDelDispositivo({ userAgentData: { getHighEntropyValues: async () => ({ platformVersion: '13.0.0' }) } }), '13');
  assert.equal(await sistemaDelDispositivo({}), '');
});

test('la aplicación pasa la latencia del modelo al motor solo cuando corresponde', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /fetch\('config\/latencias\.json'\)/);
  assert.match(app, /tema_imagenes: s\.tema \?\? 'general', \.\.\.latenciaDeEstaTableta\(\) \}/);
  assert.match(app, /latenciaDelModelo\(state\.latencias, state\.modelo, state\.sistema\)/);
  assert.match(app, /return ms === null \? \{\} : \{ latencia_dispositivo_ms: ms \}/);
  assert.match(app, /ruta === 'latencia'\) renderLatencia\(/);
});
