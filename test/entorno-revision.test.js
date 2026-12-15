// Fase 2: entorno de revisión para especialistas con DATOS FICTICIOS DE DEMOSTRACIÓN.
// Comprueba que los escenarios son ficticios y muestran lo que dicen, que el entorno no puede volverse
// clínico ni de estudio, y que las compuertas de siempre siguen iguales.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { entornoDe, validarEscenario, cargarEscenario, EscenarioError, MARCA_FICTICIA } from '../src/revision/escenarios.js';
import { fijarEntorno, navHTML } from '../src/paginas.js';
import { modoUsoHTML } from '../src/modo-uso.js';
import { puedeUsarse } from '../src/biblioteca/compuerta-prototipos.js';
import { participante, NINO_DEMO } from '../src/ninos.js';
import { analizar } from '../src/inteligencia/motor.js';
import { historialDelNino } from '../src/panel/panel.js';
import { registrosPrototipoHTML } from '../src/biblioteca/registros-prototipo.js';
import { construirRevision } from '../tools/construir-revision.mjs';
import { generarEscenarios } from '../tools/escenarios-revision.mjs';

const j = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const leer = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const indice = j('docs/review/escenarios/indice.json');
const escenario = (id) => j(`docs/review/escenarios/${id}.json`);
const fichas = Object.fromEntries(readdirSync(new URL('../fichas/', import.meta.url)).filter((f) => /^ACT-\d+\.json$/.test(f)).map((f) => [f.slice(0, 6), j(`fichas/${f}`)]));
const mapa = j('config/mapa-habilidades.json');
const items = j('items/items.json').items;
const analisis = (e) => analizar({ historial: historialDelNino({ codigo: NINO_DEMO, sesiones: e.historia.sesiones, ensayos: e.historia.ensayos, fichas, items }), fichas, mapa, nino: e.historia.nino, guardado: { registros: e.generalizacion }, ahora: Date.parse('2026-12-14T12:00:00Z') });
const hab = (r, id) => r.perfil.habilidades.find((h) => h.id === id);

test('la publicación normal no es el entorno de revisión', () => {
  assert.equal(j('config/entorno.json').entorno, 'publicacion');
  assert.equal(entornoDe({ entorno: 'revision' }), 'revision');
  for (const x of [null, {}, { entorno: 'clinico' }, { entorno: 'REVISION' }]) assert.equal(entornoDe(x), 'publicacion');
});

test('siete escenarios, todos ficticios y del niño de demostración', () => {
  assert.equal(indice.marca, MARCA_FICTICIA);
  assert.equal(indice.escenarios.length, 7);
  for (const { id } of indice.escenarios) {
    const e = escenario(id);
    assert.doesNotThrow(() => validarEscenario(e), id);
    assert.ok(e.historia.ensayos.every((r) => r.dispositivo === 'demostracion'), id);
  }
  const prot = indice.escenarios.reduce((t, e) => ({ a18: t.a18 + e.act18, a19: t.a19 + e.act19, a20: t.a20 + e.act20 }), { a18: 0, a19: 0, a20: 0 });
  assert.ok(prot.a18 > 0 && prot.a19 > 0 && prot.a20 > 0, 'hay registros de ACT-18, ACT-19 y ACT-20');
});

test('un escenario alterado se rechaza: código real, sesiones reales o sin marca', () => {
  const e = escenario('E6-datos-insuficientes');
  const otro = (f) => {
    const c = structuredClone(e);
    f(c);
    return c;
  };
  assert.throws(() => validarEscenario(otro((c) => (c.ficticio = false))), EscenarioError);
  assert.throws(() => validarEscenario(otro((c) => (c.marca = 'datos'))), EscenarioError);
  assert.throws(() => validarEscenario(otro((c) => (c.historia.nino.codigo = 'abc123'))), EscenarioError);
  assert.throws(() => validarEscenario(otro((c) => (c.historia.sesiones[0].sesion_id = 'S-01'))), EscenarioError);
  assert.throws(() => validarEscenario(otro((c) => (c.historia.ensayos[0].codigo_nino = 'abc123'))), EscenarioError);
  assert.throws(() => validarEscenario(otro((c) => (c.prototipos[0].demostracion = false))), EscenarioError);
});

test('los escenarios muestran lo que dicen, con el motor real', () => {
  const e2 = analisis(escenario('E2-consolidada-retencion'));
  assert.equal(hab(e2, 'HAB-CR-01').retencion?.sostenida, true, 'E2: retención tras 12 días');
  assert.ok(hab(e2, 'HAB-CR-01').retencion.dias >= 7);
  const e3 = escenario('E3-apoyos');
  assert.ok(analisis(e3).perfil.observaciones.some((o) => o.conApoyo > 0), 'E3: respuestas con apoyo separadas');
  assert.ok(e3.prototipos.some((r) => r.modalidad === 'interruptores') && e3.prototipos.some((r) => r.modalidad === 'adulto'));
  const e4 = analisis(escenario('E4-omisiones-variabilidad'));
  assert.ok(e4.perfil.observaciones.some((o) => o.ensayos && o.omisiones / o.ensayos > 0.15), 'E4: sesiones con muchas omisiones');
  const e5 = escenario('E5-generalizacion');
  assert.equal(hab(analisis(e5), 'HAB-CR-01').generalizacion.estado, 'observada', 'E5: generalización observada');
  assert.ok(e5.generalizacion.some((g) => g.fuente === 'familia' && g.evidencia === 'reporte'), 'E5: un reporte de la familia no es observación directa');
  const e6 = analisis(escenario('E6-datos-insuficientes'));
  assert.ok(e6.recomendaciones.some((r) => r.tipo === 'datos'), 'E6: pide más datos');
  assert.ok(!e6.perfil.habilidades.some((h) => ['dominio_estadistico', 'consolidada'].includes(h.estado)), 'E6: sin dominio con tan pocos datos');
  const e7 = analisis(escenario('E7-baja-calidad'));
  assert.ok(e7.perfil.observaciones.some((o) => o.calidad !== null && o.calidad < 0.7), 'E7: calidad baja');
  assert.ok(e7.recomendaciones.some((r) => r.regla === 'REC-07'), 'E7: recomendación sobre la calidad del dato');
  assert.ok(escenario('E7-baja-calidad').historia.sesiones.some((s) => s.terminada_antes && s.motivo_terminacion));
});

test('los escenarios se regeneran igual (semilla fija)', async () => {
  const nuevos = await generarEscenarios();
  for (const e of nuevos) assert.deepEqual(JSON.parse(JSON.stringify(e)), escenario(e.id), `${e.id}: node tools/escenarios-revision.mjs`);
});

test('cargar un escenario: solo en el entorno de revisión, nunca en el modo de estudio', () => {
  const e = escenario('E5-generalizacion');
  const llamadas = [];
  const ops = { borrarDemo: () => (llamadas.push('borrar'), { ensayos: 0, sesiones: 0 }), borrarAprendizaje: (c) => llamadas.push(`aprendizaje:${c}`), crearDemo: (h) => (llamadas.push('crear'), { sesiones: h.sesiones.length, ensayos: h.ensayos.length }), guardarGeneralizacion: () => llamadas.push('g'), guardarPrototipos: (f) => llamadas.push(`p${f.length}`) };
  assert.throws(() => cargarEscenario(e, { entorno: 'publicacion', estudio: false }, ops), EscenarioError);
  assert.throws(() => cargarEscenario(e, { entorno: 'revision', estudio: true }, ops), EscenarioError);
  assert.equal(llamadas.length, 0, 'no tocó nada');
  const r = cargarEscenario(e, { entorno: 'revision', estudio: false }, ops);
  assert.deepEqual(llamadas, ['borrar', `aprendizaje:${NINO_DEMO}`, 'crear', 'g', 'g', 'g', 'g', 'p2']);
  assert.equal(r.generalizacion, 4);
});

test('entorno de revisión: banda en las pantallas del adulto, sin modo clínico, sin salida de datos ni configuración de estudio', () => {
  try {
    fijarEntorno('revision');
    assert.match(navHTML('inicio'), /data-banda-ficticia[^>]*>.*DATOS FICTICIOS DE DEMOSTRACIÓN/s);
  } finally {
    fijarEntorno('publicacion');
  }
  assert.doesNotMatch(navHTML('inicio'), /data-banda-ficticia/);
  const h = modoUsoHTML('prototipo', { admin: true, revision: true });
  assert.doesNotMatch(h, /data-modo-clinico/);
  assert.match(h, /data-modo-revision/);
  assert.match(modoUsoHTML('prototipo', { admin: true }), /data-modo-clinico="1"/, 'fuera del entorno de revisión, igual que antes');
  const app = leer('src/app.js');
  assert.match(app, /const enClinico = \(\) => !enEstudio\(\) && !enRevision\(\) && leerModoClinico\(prefs\);/);
  assert.match(app, /fijarModoClinico: \(si\) => \{ if \(enRevision\(\)\) return;/);
  assert.match(app, /function salidaHTML\(\) \{\n  if \(enRevision\(\)\) return '[^']*data-sin-salida/, 'sin salida ni carga de configuración de estudio');
});

test('las compuertas de siempre siguen: prototipos solo en demostración, sin niños reales en el modo de demostración', () => {
  const proto = j('config/actividades-prototipo.json').actividades;
  for (const a of proto.filter((x) => x.tipo !== 'registro')) {
    assert.equal(puedeUsarse(a, { modo: 'prototipo', conNino: false }).permitido, true, `${a.id} en demostración`);
    assert.equal(puedeUsarse(a, { modo: 'prototipo', conNino: true }).permitido, false, `${a.id} con un niño real`);
    assert.equal(puedeUsarse(a, { modo: 'estudio', conNino: false }).permitido, false, `${a.id} en estudio`);
    assert.equal(puedeUsarse(a, { modo: 'clinico', conNino: true }).permitido, false, `${a.id} en clínico sin aprobación`);
  }
  // En la demostración, un niño que no es el de demostración no puede usarse (no se inscriben niños reales).
  const ninos = [{ codigo: 'abc123', consentimiento: 'vigente' }];
  assert.ok(participante('abc123', false, ninos, { estudio: false, clinico: false }).error);
});

test('la tabla de registros de ACT-18 y ACT-19 dice que son de demostración', () => {
  const filas = escenario('E3-apoyos').prototipos;
  const h = registrosPrototipoHTML(filas);
  assert.match(h, /no son datos clínicos/);
  assert.match(h, /ACT-19 «Elige y pide» \(sin respuesta correcta\)/);
  assert.match(h, /Dos interruptores|interruptores/i);
});

test('construir el entorno: solo archivos de la aplicación, escenarios, IA simulada en el mismo origen y noindex', () => {
  const dir = mkdtempSync(join(tmpdir(), 'revision-'));
  try {
    const r = construirRevision(join(dir, 'dist'));
    const d = (p) => join(r.destino, p);
    assert.equal(JSON.parse(readFileSync(d('config/entorno.json'), 'utf8')).entorno, 'revision');
    assert.equal(JSON.parse(readFileSync(d('config/redactor.json'), 'utf8')).servicio, '/api/redactor');
    assert.equal(r.escenarios, 7);
    assert.ok(existsSync(d('config/escenarios/indice.json')));
    assert.match(readFileSync(d('_headers'), 'utf8'), /X-Robots-Tag: noindex/);
    assert.match(readFileSync(d('robots.txt'), 'utf8'), /Disallow: \//);
    for (const fuera of ['docs', 'test', 'tools', '.dev.vars', 'package.json', 'functions', '.git']) assert.ok(!existsSync(d(fuera)), `${fuera} no se publica`);
    // Nunca borra lo que no es suyo (las rutas se rechazan ANTES de tocar nada).
    const raizRepo = new URL('..', import.meta.url).pathname;
    assert.throws(() => construirRevision(raizRepo), /no permitida/);
    assert.throws(() => construirRevision(join(raizRepo, '..')), /no permitida/, 'una carpeta que contiene el repositorio');
    assert.throws(() => construirRevision('/'), /no permitida/);
    const ajena = join(dir, 'ajena');
    construirRevision(join(ajena, 'x')); // crea ajena/x
    assert.throws(() => construirRevision(ajena), /no es una salida/, 'carpeta con contenido sin la marca');
    assert.ok(existsSync(join(ajena, 'x', 'index.html')), 'y no borró nada');
    construirRevision(join(dir, 'dist')); // una salida propia sí se rehace
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
