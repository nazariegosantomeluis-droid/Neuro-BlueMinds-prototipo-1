// Copiloto de síntesis «¿Por qué pudo cambiar?» y orden propuesto de la sesión (fase 3, lote 3.1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { porQueCambio, porQueCambioHTML, AVISO_COINCIDENCIA, CAMBIO_MINIMO } from '../src/inteligencia/por-que-cambio.js';
import { ordenSesion, ordenSesionHTML, ESTADO_PROTOTIPO } from '../src/inteligencia/orden-sesion.js';
import { esc } from '../src/html.js';

const o = (k, aciertos, extra = {}) => ({ actividad: 'ACT-02', sesion_id: `S${k}`, fecha: `2026-11-${String(1 + 3 * k).padStart(2, '0')}T10:00:00Z`, resumida: false, banda: 'B1', modalidades: ['V'], nSinApoyo: 10, aciertosSinApoyo: aciertos, ensayos: 10, n: 10, omisiones: 0, conApoyo: 0, apoyoMarcado: false, calidad: 0.95, rtMediana: 1000, mitades: { omisionesPrimera: 0, omisionesSegunda: 0 }, terminadaAntes: false, ...extra });

test('sin cambio claro o con pocas sesiones no explica nada', () => {
  assert.equal(porQueCambio([o(0, 7), o(1, 7), o(2, 8)]), null, 'menos de 4 sesiones');
  assert.equal(porQueCambio([o(0, 7), o(1, 7), o(2, 8), o(3, 7)]).direccion, 'estable');
  assert.equal(CAMBIO_MINIMO, 0.15);
});

test('una bajada lista lo que coincidió, con el dato y qué revisar, y avisa que no son causas', () => {
  const ultima = o(4, 3, { fecha: '2026-11-30T10:00:00Z', banda: 'B2', omisiones: 3, calidad: 0.7, rtMediana: 1600, mitades: { omisionesPrimera: 0, omisionesSegunda: 0.6 } });
  const r = porQueCambio([o(0, 8), o(1, 7), o(2, 8), o(3, 8), ultima]);
  assert.equal(r.direccion, 'bajo');
  assert.deepEqual(r.factores.map((f) => f.id), ['banda', 'omisiones', 'fatiga', 'calidad', 'intervalo', 'tiempo']);
  for (const f of r.factores) assert.ok(f.texto && f.revisar && ['medido', 'observacion'].includes(f.tipo));
  const html = porQueCambioHTML([r], esc);
  assert.ok(html.includes(esc(AVISO_COINCIDENCIA)));
  assert.match(html, /bajó de 80 % a 30 % sin apoyo/);
  assert.doesNotMatch(readFileSync(new URL('../src/inteligencia/por-que-cambio.js', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, ''), /emoci|atenci[oó]n del niño|intenci[oó]n del niño|fetch\(/i, 'sin interpretar emociones ni usar la red');
});

test('orden propuesto: intercala mantenimiento, empieza y termina con algo que sale bien, y es prototipo', () => {
  const dif = [
    { actividad: 'ACT-01', banda: 'B2', estado: 'adecuada' },
    { actividad: 'ACT-02', banda: 'B3', estado: 'demasiado_facil' },
    { actividad: 'ACT-07', banda: 'B1', estado: 'demasiado_dificil' },
    { actividad: 'ACT-08', banda: 'B1', estado: 'insuficiente' },
  ];
  const r = ordenSesion(dif, { proporcion: '1:1', objetivosActividades: ['ACT-07'] });
  assert.deepEqual(r.bloques.map((b) => `${b.papel[0]}:${b.actividad}`), ['m:ACT-02', 'a:ACT-07', 'm:ACT-02', 'a:ACT-01', 'm:ACT-02']);
  assert.ok(r.bloques.filter((b) => b.papel === 'mantenimiento').every((b) => b.banda === 'B3'), 'el mantenimiento va en su propia banda');
  assert.equal(ordenSesion([{ actividad: 'ACT-01', estado: 'insuficiente' }]).bloques.length, 0);
  const html = ordenSesionHTML(r, esc);
  assert.ok(html.includes(esc(ESTADO_PROTOTIPO)));
  const js = readFileSync(new URL('../src/inteligencia/orden-sesion.js', import.meta.url), 'utf8');
  assert.doesNotMatch(js, /empezar|prepararBloque|location\.hash|storage/, 'solo propone: no arma ni guarda nada');
});

// D6/H7 (23 dic 2026): el lote cifrado se comparte con la hoja del sistema si se puede; si no, se descarga.
test('transporte «archivo»: comparte si puede, descarga si no o si falla, y nunca ambas', async () => {
  const { crearTransporteArchivo } = await import('../src/transporte/archivo.js');
  const sobre = { lote_id: 'L1', cifrado: 'xxx' };
  const bajados = [];
  const descargar = (n) => bajados.push(n);
  assert.equal((await crearTransporteArchivo({ descargar, compartir: async () => true }).entregar(sobre)).via, 'compartido');
  assert.equal(bajados.length, 0);
  assert.equal((await crearTransporteArchivo({ descargar, compartir: async () => false }).entregar(sobre)).via, 'descarga');
  assert.equal((await crearTransporteArchivo({ descargar, compartir: async () => { throw new Error('cancelado'); } }).entregar(sobre)).via, 'descarga');
  assert.equal((await crearTransporteArchivo({ descargar }).entregar(sobre)).via, 'descarga');
  assert.deepEqual(bajados, ['lote-autipal-L1.json', 'lote-autipal-L1.json', 'lote-autipal-L1.json']);
});

// Lote 3.5: contexto de la sesión al cerrar, como observación con fuente.
test('contexto de la sesión: se guarda por campo, valida, reemplaza y entra a la síntesis como observación', async () => {
  const A = await import('../src/inteligencia/almacen-aprendizaje.js');
  const datos = new Map();
  const storage = { getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => datos.set(k, String(v)) };
  A.guardarContextoSesion(storage, { codigo: 'N1', sesion: 'S4', lugar: 'casa' }, 1);
  A.guardarContextoSesion(storage, { codigo: 'N1', sesion: 'S4', ruido: 'alto' }, 2);
  const regs = A.leerTodo(storage, 'N1').registros;
  assert.equal(regs.length, 1, 'un solo registro por sesión');
  assert.deepEqual([regs[0].lugar, regs[0].ruido, regs[0].tipo, regs[0].fuente], ['casa', 'alto', 'contexto_sesion', 'terapeuta']);
  assert.throws(() => A.guardarContextoSesion(storage, { codigo: 'N1', sesion: 'S4', ruido: 'ensordecedor' }), /no válido/);
  for (const k of [0, 1, 2, 3]) A.guardarContextoSesion(storage, { codigo: 'N1', sesion: `S${k}`, lugar: 'consultorio', ruido: 'bajo' }, 10 + k);
  const contextos = A.contextosDeSesion(A.leerTodo(storage, 'N1').registros);
  const r = porQueCambio([o(0, 8), o(1, 7), o(2, 8), o(3, 8), o(4, 3)], { contextos });
  assert.deepEqual(r.factores.map((f) => f.id), ['contexto-lugar', 'contexto-ruido']);
  assert.ok(r.factores.every((f) => f.tipo === 'observacion' && /Lo registró el terapeuta/.test(f.texto)));
  const { contextoSesionHTML } = await import('../src/contexto-sesion.js');
  const html = contextoSesionHTML({ lugar: 'casa' });
  assert.match(html, /name="cx-lugar" value="casa" checked/);
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /\$\{f\.codigo_nino && !enEstudio\(\) \? contextoSesionHTML\(/, 'no se pide en el estudio ni sin niño');
});
