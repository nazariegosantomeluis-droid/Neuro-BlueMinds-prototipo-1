// Etapa 8D y 8E: mapa interactivo de habilidades (grafo) e inteligencia longitudinal; sistema de
// diseño y de movimiento. Datos sintéticos: comprueban el cálculo, no validan nada con niños.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { disponer, relaciones, relacionadas, estadoVisual, filtrar, cambiosEntre, ESTADOS_VISUALES, ANCHO, ALTO } from '../src/inteligencia/grafo.js';
import { serieHabilidad, tendenciaDe, retencionesDe, generalizacionDe, evolucionObjetivo, compararEstrategias, informeLongitudinal, periodosDe } from '../src/inteligencia/longitudinal.js';
import { glifo, mapaHTML, fichaHTML } from '../src/inteligencia/mapa-pantalla.js';
import { trayectoriaSVG } from '../src/diseno/graficas.js';
import { DURACION } from '../src/diseno/movimiento.js';
import { analizar } from '../src/inteligencia/motor.js';
import { historialDelNino } from '../src/panel/panel.js';

const j = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const mapa = j('config/mapa-habilidades.json');
const fichas = Object.fromEntries(readdirSync(new URL('../fichas/', import.meta.url)).filter((f) => /^ACT-\d+\.json$/.test(f)).map((f) => [f.slice(0, 6), j(`fichas/${f}`)]));
const DIA = 86400000;
const T0 = Date.parse('2026-11-01T10:00:00Z');
const def = (id) => mapa.habilidades.find((h) => h.id === id);

function obs({ sesion, actividad = 'ACT-08', aciertos, n, fecha, calidad = 0.95, modalidad = 'V', fase = 'fase3', sondas = { n: 0, aciertos: 0 } }) {
  return { sesion_id: sesion, fecha, modo_fase: fase, actividad, resumida: false, banda: 'B1', bandas: ['B1'], modalidades: [modalidad], ensayos: n, n, aciertos, omisiones: 0, prematuras: 0, conApoyo: 0, nSinApoyo: n, aciertosSinApoyo: aciertos, sondas, porModalidad: { [modalidad]: { n, aciertos } }, calidad };
}

function demo() {
  const d = j('config/demo-historia.json');
  const sesiones = d.sesiones.map((s) => ({ ...s, codigo_nino: 'demo-nino' }));
  const ensayos = d.ensayos.map((r) => ({ ...r, codigo_nino: 'demo-nino' }));
  return historialDelNino({ codigo: 'demo-nino', sesiones, ensayos, fichas, items: [] });
}
const guardadoVacio = { objetivos: [], decisiones: [], registros: [], plan: null, contexto: null };

// ---------- Grafo ----------

test('grafo: disposición determinista, dentro del lienzo y con todos los dominios y habilidades', () => {
  const a = disponer(mapa);
  const b = disponer(mapa);
  assert.deepEqual(a.habilidades, b.habilidades);
  assert.equal(a.dominios.length, mapa.dominios.length);
  assert.equal(a.habilidades.length, mapa.habilidades.length);
  for (const n of [...a.dominios, ...a.habilidades]) assert.ok(n.x > 0 && n.x < ANCHO && n.y > 0 && n.y < ALTO, n.id);
});

test('grafo: relaciones de pertenencia, prerrequisito sugerido y actividad compartida', () => {
  const r = relaciones(mapa);
  assert.ok(r.some((x) => x.tipo === 'sugerido' && x.de === 'HAB-DV-01' && x.a === 'HAB-DV-02'));
  assert.ok(r.some((x) => x.tipo === 'actividad' && x.actividad === 'ACT-02'));
  assert.ok(relacionadas('HAB-CR-01', r).includes('HAB-AS-01'));
});

test('grafo: siete estados visuales, cada uno con forma propia (no solo color)', () => {
  assert.equal(Object.keys(ESTADOS_VISUALES).length, 7);
  const formas = new Set(Object.keys(ESTADOS_VISUALES).map((k) => glifo(k)));
  assert.equal(formas.size, 7, 'cada estado se dibuja distinto');
  assert.equal(estadoVisual({ estado: 'sin_datos' }), 'sin_informacion');
  assert.equal(estadoVisual({ estado: 'registro_profesional', registros: [{}] }), 'observacion');
  assert.equal(estadoVisual({ estado: 'emergente', n: 5 }), 'observacion');
  assert.equal(estadoVisual({ estado: 'en_aprendizaje', n: 30 }), 'practica');
  assert.equal(estadoVisual({ estado: 'emergente', n: 30 }), 'emergente');
  assert.equal(estadoVisual({ estado: 'dominio_estadistico', n: 30 }), 'consistente');
  assert.equal(estadoVisual({ estado: 'dominio_estadistico', n: 30, retencion: { sostenida: true } }), 'retencion');
  assert.equal(estadoVisual({ estado: 'consolidada', n: 30, generalizacion: { estado: 'observada' } }), 'generalizacion');
});

test('grafo: filtros por estado y por objetivo; cambios entre periodos', () => {
  const hs = [{ id: 'A', estado: 'sin_datos', dominio: 'x' }, { id: 'B', estado: 'emergente', n: 40, dominio: 'x' }];
  assert.deepEqual([...filtrar(hs, { estados: ['emergente'] })], ['B']);
  assert.deepEqual([...filtrar(hs, { conObjetivo: true, objetivos: [{ estado: 'activo', habilidad: 'A' }] })], ['A']);
  assert.deepEqual(cambiosEntre({ habilidades: [hs[1]] }, { habilidades: [{ ...hs[1], estado: 'dominio_estadistico' }] }), [{ id: 'B', de: 'emergente', a: 'consistente' }]);
});

test('mapa: cada nodo es un botón con nombre y estado; la ficha trae las nueve partes', () => {
  const r = analizar({ historial: demo(), fichas, mapa, nino: { codigo: 'demo-nino', consentimiento: 'vigente' }, guardado: guardadoVacio, ahora: Date.parse('2026-12-14T12:00:00Z') });
  const html = mapaHTML({ analisis: r, mapa, guardado: guardadoVacio, total: 12, periodo: 12 });
  const nodos = [...html.matchAll(/<g class="nodo" [^>]*>/g)].map((m) => m[0]);
  assert.equal(nodos.length, mapa.habilidades.length);
  for (const n of nodos) {
    assert.match(n, /role="button"/);
    assert.match(n, /tabindex="0"/);
    assert.match(n, new RegExp(`aria-label="[^"]+: (${Object.values(ESTADOS_VISUALES).map((e) => e.nombre).join('|')})`));
  }
  assert.match(html, /type="range"[^>]*data-periodo/);
  const ficha = fichaHTML({ id: 'HAB-FC-01', analisis: r, mapa, guardado: guardadoVacio, fichas, codigo: 'demo-nino' });
  for (let k = 1; k <= 9; k++) assert.match(ficha, new RegExp(`<h3>${k} · `), `parte ${k}`);
  assert.match(ficha, /<svg class="nb-grafica"/);
});

// ---------- Longitudinal ----------

const serieA = [
  obs({ sesion: 'S1', aciertos: 10, n: 20, fecha: T0, fase: 'fase1' }),
  obs({ sesion: 'S2', aciertos: 12, n: 20, fecha: T0 + 2 * DIA, fase: 'fase1' }),
  obs({ sesion: 'S3', aciertos: 15, n: 20, fecha: T0 + 2.5 * DIA, fase: 'fase3' }),
  obs({ sesion: 'S4', aciertos: 18, n: 20, fecha: T0 + 4 * DIA, fase: 'fase3' }),
  obs({ sesion: 'S5', aciertos: 19, n: 20, fecha: T0 + 14 * DIA, fase: 'fase3' }),
];

test('longitudinal: serie con intervalo, tendencia que sube y periodos por fase', () => {
  const s = serieHabilidad(def('HAB-DV-02'), serieA);
  assert.equal(s.length, 5);
  assert.ok(s.every((x) => x.ic && x.ic[0] <= x.p && x.p <= x.ic[1]));
  const t = tendenciaDe(s);
  assert.equal(t.estado, 'sube');
  assert.deepEqual(periodosDe(s).map((p) => [p.fase, p.desde, p.hasta]), [['fase1', 1, 2], ['fase3', 3, 5]]);
  assert.equal(tendenciaDe(s.slice(0, 3)).estado, 'insuficiente');
});

test('longitudinal: la repetición inmediata no es retención; un intervalo de 7 días o más sí', () => {
  const r = retencionesDe(serieHabilidad(def('HAB-DV-02'), serieA));
  assert.equal(r.controles.length, 1);
  assert.equal(r.controles[0].dias, 10);
  assert.equal(r.controles[0].sostenida, true);
  assert.equal(r.inmediatas, 1, 'S2 → S3, medio día después');
});

test('longitudinal: repetir la misma tarea no es generalización; otra modalidad o un registro sí aportan fuentes', () => {
  const misma = generalizacionDe(def('HAB-DV-02'), serieHabilidad(def('HAB-DV-02'), serieA));
  assert.equal(misma.estado, 'solo_misma_tarea');
  const conAV = [...serieA, obs({ sesion: 'S6', aciertos: 16, n: 20, fecha: T0 + 15 * DIA, modalidad: 'AV' })];
  const varias = generalizacionDe(def('HAB-DV-02'), serieHabilidad(def('HAB-DV-02'), conAV));
  assert.equal(varias.estado, 'varias_fuentes');
  const conRegistro = generalizacionDe(def('HAB-DV-02'), serieHabilidad(def('HAB-DV-02'), serieA), [{ id: 'G1', habilidad: 'HAB-DV-02', contexto: 'Casa', fuente: 'familia', nivel: 'Con apoyo', fecha: T0 }]);
  assert.equal(conRegistro.estado, 'varias_fuentes');
  assert.match(conRegistro.texto, /no mediciones estandarizadas/);
});

test('longitudinal: evolución de un objetivo con sus cambios y comparación de estrategias sin causalidad', () => {
  const o = { id: 'O1', habilidad: 'HAB-DV-02', actividades: ['ACT-08'], descripcion: 'Busca entre 8', estado: 'activo', creado: T0 + DIA, actualizado: T0 + DIA, origen: 'profesional' };
  const d = { id: 'D1', fecha: T0 + 3 * DIA, decision: 'aceptada', modificacion: '', recomendacion: { habilidad: 'HAB-DV-02', actividad: 'ACT-08', tipo: 'subir_dificultad', que: 'Subir a B2' } };
  const ev = evolucionObjetivo(o, { obs: serieA, decisiones: [d] });
  assert.equal(ev.sesiones, 4);
  assert.ok(ev.cambios.some((c) => /Decisión aceptada/.test(c.texto)));
  const est = compararEstrategias([d], { D1: { estado: 'descrita', antes: { precision: 0.5, n: 20 }, despues: { precision: 0.9, n: 20 }, aplicada: true } });
  assert.match(est[0].limitaciones[0], /no prueba que la estrategia causara/);
});

test('informe: cada línea es hecho o interpretación, con sus secciones y limitaciones', () => {
  const r = analizar({ historial: demo(), fichas, mapa, nino: { codigo: 'demo-nino', consentimiento: 'vigente' }, guardado: guardadoVacio, ahora: Date.parse('2026-12-14T12:00:00Z') });
  const inf = informeLongitudinal({ codigo: 'demo-nino', analisis: r, mapa, guardado: guardadoVacio });
  assert.deepEqual(inf.secciones.map((s) => s.titulo), ['Resumen', 'Objetivos', 'Evidencia', 'Tendencias', 'Retención', 'Generalización', 'Calidad de los datos', 'Recomendaciones del sistema', 'Limitaciones']);
  for (const s of inf.secciones) for (const l of s.lineas) assert.ok(['hecho', 'interpretacion'].includes(l.tipo));
  assert.ok(inf.secciones.find((s) => s.titulo === 'Recomendaciones del sistema').lineas.every((l) => l.tipo === 'interpretacion'));
});

// ---------- Diseño y movimiento ----------

test('gráfica de trayectoria: título, descripción, banda de incertidumbre y tabla de datos accesible', () => {
  const svg = trayectoriaSVG(serieHabilidad(def('HAB-DV-02'), serieA), { referencia: 0.7 });
  assert.match(svg, /<title id=/);
  assert.match(svg, /<desc id=/);
  assert.match(svg, /data-banda/);
  assert.match(svg, /<table>/);
  assert.match(trayectoriaSVG([]), /sin datos todavía/);
});

test('movimiento: duraciones de 150 a 450 ms, sin bucles, y nunca en la pantalla del niño ni en el motor de ensayos', () => {
  assert.ok(DURACION.rapido >= 150 && DURACION.maximo <= 450);
  const mov = readFileSync(new URL('../src/diseno/movimiento.js', import.meta.url), 'utf8');
  assert.doesNotMatch(mov, /Infinity|setInterval|iterations:\s*[2-9]/);
  assert.match(mov, /prefers-reduced-motion/);
  const css = readFileSync(new URL('../src/diseno/sistema.css', import.meta.url), 'utf8');
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(css, /@keyframes|infinite/);
  for (const ms of [...css.matchAll(/(\d+)ms/g)].map((m) => Number(m[1]))) assert.ok(ms === 0 || (ms >= 150 && ms <= 450), `${ms} ms`);
  const prohibidos = [...readdirSync(new URL('../src/engine/', import.meta.url)).map((f) => `engine/${f}`), ...readdirSync(new URL('../src/activities/', import.meta.url)).map((f) => `activities/${f}`)];
  for (const f of prohibidos) assert.doesNotMatch(readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8'), /diseno\/movimiento/, f);
  // app.js solo aplica la preferencia de Ajustes; no anima nada.
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /\b(revelar|contar|dibujar|senalarCambio|transicion)\(/);
});
