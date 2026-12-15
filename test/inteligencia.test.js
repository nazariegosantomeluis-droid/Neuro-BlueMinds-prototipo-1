// Etapa 7: motor de inteligencia adaptativa (src/inteligencia/). Mapa de habilidades, BKT, perfil de
// dificultad, perfil dinámico, reglas de nivel 1, recomendaciones, decisiones, almacén y registro de
// modelos. Los datos sintéticos de estas pruebas solo comprueban el cálculo: no validan nada con niños.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { validarMapa, cobertura, brechas, habilidadesDe } from '../src/inteligencia/mapa.js';
import { paso, trazar, seguimiento } from '../src/inteligencia/bkt.js';
import { perfilDeDificultad } from '../src/inteligencia/dificultad.js';
import { estadoDeHabilidad, construirPerfil } from '../src/inteligencia/perfil.js';
import { reglaQueBloquea, aplicarReglas, REGLAS } from '../src/inteligencia/reglas.js';
import { recomendar } from '../src/inteligencia/recomendador.js';
import { nuevaDecision, evaluarDecision, resumenPorRegla, DecisionError } from '../src/inteligencia/decisiones.js';
import * as almacen from '../src/inteligencia/almacen-aprendizaje.js';
import { MODELOS, habilitadoParaRecomendar } from '../src/inteligencia/registro-modelos.js';
import { analizar, MotorError } from '../src/inteligencia/motor.js';
import { anomalias } from '../src/inteligencia/calidad.js';
import { PROCEDENCIA, umbralesDePrecision } from '../src/inteligencia/parametros.js';
import { historialDelNino } from '../src/panel/panel.js';

const j = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const mapa = j('config/mapa-habilidades.json');
const fichas = Object.fromEntries(readdirSync(new URL('../fichas/', import.meta.url)).filter((f) => /^ACT-\d+\.json$/.test(f)).map((f) => [f.slice(0, 6), j(`fichas/${f}`)]));
const DIA = 86400000;
const T0 = Date.parse('2026-11-01T10:00:00Z');

// Observación sintética de una actividad en una sesión.
function obs({ sesion = 'S1', actividad = 'ACT-08', banda = 'B1', aciertos = 18, n = 20, omisiones = 0, opciones = 4, fecha = T0, calidad = 0.95, conApoyo = 0, rt = 1200, modalidad = 'V', sondas = { n: 0, aciertos: 0 } } = {}) {
  const secuencia = Array.from({ length: n }, (_, k) => ({ acierto: k < aciertos, opciones, banda, modalidad }));
  return { sesion_id: sesion, numero: 1, fecha, modo_fase: 'fase3', actividad, resumida: false, banda, bandas: [banda], modalidades: [modalidad], opciones, ensayos: n + omisiones, n, aciertos, omisiones, prematuras: 0, conApoyo, apoyoMarcado: conApoyo > 0, nSinApoyo: n - conApoyo, aciertosSinApoyo: Math.max(0, aciertos - conApoyo), sondas, porModalidad: { [modalidad]: { n: n - conApoyo, aciertos: Math.max(0, aciertos - conApoyo) } }, calidad, rtMediana: rt, terminadaAntes: false, motivoTerminacion: null, secuencia: secuencia.slice(0, n - conApoyo), mitades: null };
}
const almacenMemoria = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m };
};

// ---------- Mapa de habilidades ----------

test('el mapa de habilidades es válido contra las fichas y no tiene ciclos', () => {
  assert.deepEqual(validarMapa(mapa, fichas), []);
  assert.ok(mapa.dominios.length >= 19, 'al menos los 19 dominios iniciales del plan');
});

test('cada actividad con ensayos (ACT-01 a ACT-16) ejercita al menos una habilidad', () => {
  for (let i = 1; i <= 16; i++) {
    const id = `ACT-${String(i).padStart(2, '0')}`;
    assert.ok(habilidadesDe(mapa, id).length, `${id} sin habilidad en el mapa`);
  }
});

test('las brechas del mapa guían la biblioteca: expresiva, autonomía y adaptativas no tienen actividad', () => {
  const ids = brechas(mapa).map((b) => b.dominio);
  for (const d of ['comunicacion_expresiva', 'autonomia', 'habilidades_adaptativas']) assert.ok(ids.includes(d), d);
  assert.equal(cobertura(mapa).find((c) => c.dominio === 'atencion_conjunta').estado, 'fuera_de_alcance');
});

test('validarMapa detecta ciclos, prerrequisitos sin justificación y actividades inexistentes', () => {
  const malo = structuredClone(mapa);
  malo.habilidades.find((h) => h.id === 'HAB-DV-01').prerrequisitos = [{ id: 'HAB-DV-02', justificacion: 'x' }];
  malo.habilidades.find((h) => h.id === 'HAB-CL-01').prerrequisitos = [{ id: 'HAB-DV-01' }];
  malo.habilidades.find((h) => h.id === 'HAB-RP-01').actividades = [{ id: 'ACT-99', peso: 'principal' }];
  const p = validarMapa(malo, fichas).join('\n');
  assert.match(p, /ciclo/);
  assert.match(p, /sin justificación/);
  assert.match(p, /ACT-99 no tiene ficha/);
});

// ---------- BKT ----------

test('BKT: un paso reproduce la fórmula de Corbett y Anderson', () => {
  // P(L)=0.2, acierto, S=0.1, G=0.25, T=0.1: post = 0.18/(0.18+0.2) = 0.47368; + (1 − post)·0.1
  assert.ok(Math.abs(paso(0.2, true, { pT: 0.1, pS: 0.1, pG: 0.25 }) - (0.18 / 0.38 + (1 - 0.18 / 0.38) * 0.1)) < 1e-12);
  // Error: post = 0.02/(0.02 + 0.8·0.75) = 0.032258
  assert.ok(Math.abs(paso(0.2, false, { pT: 0.1, pS: 0.1, pG: 0.25 }) - (0.02 / 0.62 + (1 - 0.02 / 0.62) * 0.1)) < 1e-12);
});

test('BKT: los aciertos suben P(L), los errores la bajan, y el azar de 2 opciones informa menos que el de 4', () => {
  const p = { pL0: 0.2, pT: 0.1, pS: 0.1 };
  const aciertos4 = trazar(Array(5).fill({ acierto: true, opciones: 4 }), p);
  const aciertos2 = trazar(Array(5).fill({ acierto: true, opciones: 2 }), p);
  const errores = trazar(Array(5).fill({ acierto: false, opciones: 4 }), p);
  assert.ok(aciertos4 > aciertos2 && aciertos2 > errores);
});

test('BKT: el intervalo de sensibilidad contiene el valor central; sin datos, no disponible', () => {
  const s = seguimiento(Array.from({ length: 15 }, (_, k) => ({ acierto: k % 4 !== 0, opciones: 3 })));
  assert.ok(s.disponible && s.sensibilidad[0] <= s.pL && s.pL <= s.sensibilidad[1]);
  assert.equal(seguimiento([]).disponible, false);
});

// ---------- Perfil de dificultad ----------

test('dificultad: fácil, difícil, insuficiente y calidad baja', () => {
  const f = fichas['ACT-08'];
  assert.equal(perfilDeDificultad([obs({ aciertos: 20, n: 20 })], { ficha: f }).estado, 'demasiado_facil');
  assert.equal(perfilDeDificultad([obs({ aciertos: 6, n: 20 })], { ficha: f }).estado, 'demasiado_dificil');
  assert.equal(perfilDeDificultad([obs({ aciertos: 8, n: 8 })], { ficha: f }).estado, 'insuficiente');
  assert.equal(perfilDeDificultad([obs({ aciertos: 20, n: 20, calidad: 0.6 })], { ficha: f }).estado, 'calidad_baja');
});

test('dificultad: la velocidad no decide (mismos aciertos con tiempos distintos, mismo estado)', () => {
  const f = fichas['ACT-08'];
  for (const aciertos of [6, 14, 20]) {
    const rapido = perfilDeDificultad([obs({ aciertos, rt: 400 })], { ficha: f }).estado;
    const lento = perfilDeDificultad([obs({ aciertos, rt: 4000 })], { ficha: f }).estado;
    assert.equal(rapido, lento);
  }
});

test('dificultad: con mucho apoyo no se juzga fácil, y las omisiones altas no se leen como falta de capacidad', () => {
  const f = fichas['ACT-08'];
  const conApoyo = perfilDeDificultad([obs({ aciertos: 30, n: 30, conApoyo: 12 })], { ficha: f });
  assert.equal(conApoyo.estado, 'adecuada');
  assert.match(conApoyo.razones.join(' '), /retirar apoyo/);
  const omite = perfilDeDificultad([obs({ aciertos: 18, n: 20, omisiones: 12 })], { ficha: f });
  assert.equal(omite.estado, 'demasiado_dificil');
  assert.match(omite.razones.join(' '), /no indica falta de capacidad/);
});

test('dificultad: los umbrales dependen del azar de la tarea', () => {
  assert.deepEqual(umbralesDePrecision(2), { azar: 0.5, bajo: 0.65, alto: 0.9 });
  const u4 = umbralesDePrecision(4);
  assert.ok(Math.abs(u4.bajo - 0.475) < 1e-12 && Math.abs(u4.alto - 0.85) < 1e-12);
});

// ---------- Perfil dinámico ----------

test('perfil: todo dato lleva una procedencia válida', () => {
  const p = construirPerfil({ historial: [], fichas, mapa });
  const h = estadoDeHabilidad(mapa.habilidades.find((x) => x.id === 'HAB-DV-02'), [obs({ sesion: 'S1' }), obs({ sesion: 'S2', fecha: T0 + DIA })], mapa);
  for (const d of [...h.datos, ...perfilDeDificultad([obs()], { ficha: fichas['ACT-08'] }).datos]) assert.ok(d.tipo in PROCEDENCIA, `${d.etiqueta}: ${d.tipo}`);
  assert.ok(p.avisos.some((a) => /no es una evaluación ni un diagnóstico/i.test(a)));
});

test('perfil: el dominio en la tarea pide dos sesiones; la consolidación, además, retención tras 7 días', () => {
  const h = mapa.habilidades.find((x) => x.id === 'HAB-DV-02');
  assert.notEqual(estadoDeHabilidad(h, [obs({ aciertos: 40, n: 40 })], mapa).estado, 'dominio_estadistico');
  const dos = [obs({ sesion: 'S1', aciertos: 20, n: 20 }), obs({ sesion: 'S2', aciertos: 20, n: 20, fecha: T0 + DIA })];
  assert.equal(estadoDeHabilidad(h, dos, mapa).estado, 'dominio_estadistico');
  const conRetencion = [...dos, obs({ sesion: 'S3', aciertos: 10, n: 10, fecha: T0 + 10 * DIA })];
  const r = estadoDeHabilidad(h, conRetencion, mapa);
  assert.equal(r.estado, 'consolidada');
  assert.equal(r.retencion.dias, 9);
  const sinSostener = [...dos, obs({ sesion: 'S3', aciertos: 3, n: 10, fecha: T0 + 10 * DIA })];
  assert.equal(estadoDeHabilidad(h, sinSostener, mapa).retencion.sostenida, false);
});

test('perfil: una habilidad con generalización pide sonda u otra modalidad para consolidarse', () => {
  const h = mapa.habilidades.find((x) => x.id === 'HAB-CR-01');
  const base = [obs({ sesion: 'S1', actividad: 'ACT-02', aciertos: 20, n: 20 }), obs({ sesion: 'S2', actividad: 'ACT-02', aciertos: 20, n: 20, fecha: T0 + DIA }), obs({ sesion: 'S3', actividad: 'ACT-02', aciertos: 10, n: 10, fecha: T0 + 10 * DIA })];
  assert.equal(estadoDeHabilidad(h, base, mapa).estado, 'dominio_estadistico');
  const conSonda = [...base.slice(0, 2), obs({ sesion: 'S3', actividad: 'ACT-02', aciertos: 10, n: 10, fecha: T0 + 10 * DIA, sondas: { n: 4, aciertos: 4 } })];
  assert.equal(estadoDeHabilidad(h, conSonda, mapa).estado, 'consolidada');
});

test('perfil: una habilidad que la tableta no mide queda como registro del profesional', () => {
  const h = mapa.habilidades.find((x) => x.id === 'HAB-CE-01');
  const r = estadoDeHabilidad(h, [], mapa, { registros: [{ habilidad: 'HAB-CE-01', nivel: 'Con apoyo', texto: 'pide agua con pictograma', fecha: T0 }] });
  assert.equal(r.estado, 'registro_profesional');
  assert.equal(r.datos[0].tipo, 'profesional');
});

// ---------- Reglas de nivel 1 ----------

const perfilCon = (d) => ({ dificultad: [d], sesiones: [], observaciones: [], habilidades: [] });
const recSubir = (extra = {}) => ({ id: 'R-x', regla: 'REC-04', tipo: 'subir_dificultad', actividad: 'ACT-08', banda: 'B1', bandaPropuesta: 'B2', bandas: ['B1', 'B2', 'B3', 'B4'], que: 'q', porque: 'p', datos: [{}], evidencia: 'e', incertidumbre: { nivel: 'media' }, esperado: 'x', evaluacion: { criterio: 'c' }, modelos: ['MOD-20'], ...extra });
const facil = { actividad: 'ACT-08', banda: 'B1', estado: 'demasiado_facil', fijada: null };

test('reglas: R1 a R11 bloquean lo que deben', () => {
  const ctx = { estudio: false, nino: { consentimiento: 'vigente' }, perfil: perfilCon(facil), contexto: null, objetivos: [] };
  assert.equal(reglaQueBloquea(recSubir(), ctx), null);
  assert.equal(reglaQueBloquea(recSubir(), { ...ctx, estudio: true }), 'R1');
  assert.equal(reglaQueBloquea(recSubir(), { ...ctx, nino: { consentimiento: 'retirado' } }), 'R2');
  assert.equal(reglaQueBloquea(recSubir(), { ...ctx, perfil: perfilCon({ ...facil, fijada: 'B1' }) }), 'R3');
  assert.equal(reglaQueBloquea(recSubir({ bandaPropuesta: 'B3' }), ctx), 'R4');
  assert.equal(reglaQueBloquea(recSubir({ bandaPropuesta: 'B9' }), ctx), 'R4');
  assert.equal(reglaQueBloquea(recSubir(), { ...ctx, perfil: perfilCon({ ...facil, estado: 'calidad_baja' }) }), 'R5');
  assert.equal(reglaQueBloquea(recSubir(), { ...ctx, perfil: perfilCon({ ...facil, estado: 'insuficiente' }) }), 'R6');
  assert.equal(reglaQueBloquea(recSubir({ modelos: ['MOD-12'] }), ctx), 'R7');
  assert.equal(reglaQueBloquea(recSubir({ actividad: 'ACT-13', tipo: 'repaso' }), ctx), 'R8');
  assert.equal(reglaQueBloquea(recSubir({ actividad: 'ACT-13', tipo: 'repaso' }), { ...ctx, objetivos: [{ estado: 'activo', actividades: ['ACT-13'] }] }), null);
  assert.equal(reglaQueBloquea(recSubir({ actividad: 'ACT-05', tipo: 'repaso' }), { ...ctx, contexto: { sensorial: { audio: 'evitar' } } }), 'R9');
  assert.equal(reglaQueBloquea(recSubir({ esperado: '' }), ctx), 'R11');
  const { pasan, bloqueadas } = aplicarReglas([recSubir(), { ...recSubir({ tipo: 'pausa', id: 'R-y', bandaPropuesta: null }), porMalestar: true }], ctx);
  assert.equal(bloqueadas[0].bloqueadaPor, 'R10');
  assert.equal(pasan.length, 1);
  assert.ok(Object.keys(REGLAS).length >= 11);
});

// ---------- Recomendaciones ----------

function perfilSintetico(observaciones, extra = {}) {
  const fs = { 'ACT-08': fichas['ACT-08'] };
  const dificultad = [perfilDeDificultad(observaciones.filter((o) => o.actividad === 'ACT-08'), { ficha: fs['ACT-08'] })];
  return { sesiones: observaciones.map((o) => ({ sesion_id: o.sesion_id, fecha: o.fecha, terminadaAntes: false })), observaciones, dificultad, habilidades: mapa.habilidades.map((h) => estadoDeHabilidad(h, observaciones, mapa)), ...extra };
}

test('recomendaciones: cada una responde las siete preguntas y su id es estable', () => {
  const p = perfilSintetico([obs({ aciertos: 20, n: 20 })]);
  const a = recomendar({ perfil: p, mapa, fichas, nino: { consentimiento: 'vigente' }, ahora: T0 + DIA });
  const b = recomendar({ perfil: p, mapa, fichas, nino: { consentimiento: 'vigente' }, ahora: T0 + DIA });
  assert.ok(a.recomendaciones.some((r) => r.tipo === 'subir_dificultad' && r.bandaPropuesta === 'B2'));
  for (const r of a.recomendaciones) for (const c of ['que', 'porque', 'datos', 'evidencia', 'incertidumbre', 'esperado', 'evaluacion']) assert.ok(r[c] && (!Array.isArray(r[c]) || r[c].length), `${r.regla}: falta ${c}`);
  assert.deepEqual(a.recomendaciones.map((r) => r.id), b.recomendaciones.map((r) => r.id));
});

test('recomendaciones: difícil en la banda más fácil propone ajustar el apoyo, no bajar', () => {
  const p = perfilSintetico([obs({ aciertos: 5, n: 20 })]);
  const { recomendaciones } = recomendar({ perfil: p, mapa, fichas, nino: { consentimiento: 'vigente' }, ahora: T0 + DIA });
  assert.ok(recomendaciones.some((r) => r.regla === 'REC-03' && r.tipo === 'apoyo'));
  assert.ok(!recomendaciones.some((r) => r.tipo === 'bajar_dificultad'));
});

test('recomendaciones: dos sesiones terminadas por malestar → pausa primero y ninguna subida', () => {
  const o = [obs({ sesion: 'S1', aciertos: 20, n: 20 }), obs({ sesion: 'S2', aciertos: 20, n: 20, fecha: T0 + DIA })];
  const p = perfilSintetico(o, { sesiones: o.map((x) => ({ sesion_id: x.sesion_id, fecha: x.fecha, terminadaAntes: true, motivo: 'Desregulación o malestar del niño' })) });
  const { recomendaciones, bloqueadas } = recomendar({ perfil: p, mapa, fichas, nino: { consentimiento: 'vigente' }, ahora: T0 + 2 * DIA });
  assert.equal(recomendaciones[0].tipo, 'pausa');
  assert.ok(!recomendaciones.some((r) => r.tipo === 'subir_dificultad'));
  assert.ok(bloqueadas.some((r) => r.bloqueadaPor === 'R10'));
});

test('recomendaciones: solo citan componentes habilitados del registro de modelos', () => {
  const p = perfilSintetico([obs({ sesion: 'S1', aciertos: 20, n: 20 }), obs({ sesion: 'S2', aciertos: 20, n: 20, fecha: T0 + DIA })]);
  const { recomendaciones } = recomendar({ perfil: p, mapa, fichas, nino: { consentimiento: 'vigente' }, ahora: T0 + 20 * DIA });
  for (const r of recomendaciones) for (const m of r.modelos) assert.ok(habilitadoParaRecomendar(m), `${r.regla} cita ${m}`);
  assert.ok(recomendaciones.some((r) => r.tipo === 'repaso'));
});

// ---------- Decisiones ----------

test('decisiones: validación, evaluación pendiente y descrita, sin lectura causal', () => {
  const rec = { id: 'R-abcdef123456', regla: 'REC-02', tipo: 'bajar_dificultad', actividad: 'ACT-08', banda: 'B2', bandaPropuesta: 'B1', que: 'Bajar', esperado: 'x', evaluacion: {}, incertidumbre: { nivel: 'media' }, version: '0.1.0', huellaMotor: 'h' };
  assert.throws(() => nuevaDecision(rec, { codigo: 'N1', decision: 'quizas' }), DecisionError);
  assert.throws(() => nuevaDecision(rec, { codigo: 'N1', decision: 'modificada' }), DecisionError);
  const d = nuevaDecision(rec, { codigo: 'N1', decision: 'aceptada', ahora: T0 + 5 * DIA });
  const antes = [1, 2, 3].map((k) => obs({ sesion: `A${k}`, banda: 'B2', aciertos: 8, n: 20, fecha: T0 + k * DIA }));
  assert.equal(evaluarDecision(d, antes).estado, 'pendiente');
  const despues = [6, 7, 8].map((k) => obs({ sesion: `D${k}`, banda: 'B1', aciertos: 19, n: 20, fecha: T0 + k * DIA }));
  const e = evaluarDecision(d, [...antes, ...despues]);
  assert.equal(e.estado, 'descrita');
  assert.equal(e.aplicada, true);
  assert.equal(e.direccion, 'sube');
  assert.match(e.texto, /no permite decir que la decisión causó/);
  assert.deepEqual(resumenPorRegla([d], { [d.id]: e })['REC-02'], { aceptada: 1, modificada: 0, rechazada: 0, descritas: 1, enDireccionEsperada: 1 });
});

// ---------- Almacén del profesional ----------

test('almacén: objetivos, plan, contexto, registros y decisiones por niño; borrar solo afecta a ese niño', () => {
  const s = almacenMemoria();
  const o1 = almacen.nuevoObjetivo({ codigo: 'N1', habilidad: 'HAB-CR-01', descripcion: 'Identifica 4 conceptos nuevos' }, mapa, T0);
  assert.deepEqual(o1.actividades, ['ACT-02']);
  almacen.guardarObjetivo(s, o1);
  almacen.guardarObjetivo(s, almacen.nuevoObjetivo({ codigo: 'N2', habilidad: 'HAB-CL-01', descripcion: 'Clasifica en 2 categorías' }, mapa, T0 + 1));
  assert.throws(() => almacen.cambiarPlan(s, 'N3', { estado: 'aprobado' }), /objetivo activo/);
  assert.equal(almacen.cambiarPlan(s, 'N1', { estado: 'aprobado', persona: 'P1' }).objetivos[0], o1.id);
  const c = almacen.guardarContexto(s, 'N1', { comunicacion: ['pictogramas', 'xx'], sensorial: { audio: 'evitar' }, diagnostico: 'no se guarda' });
  assert.deepEqual(c.comunicacion, ['pictogramas']);
  assert.equal(c.diagnostico, undefined, 'el contexto no guarda campos que no conoce');
  almacen.guardarRegistro(s, { codigo: 'N1', habilidad: 'HAB-CE-01', nivel: 'con_apoyo' }, mapa, T0);
  assert.throws(() => almacen.nuevoObjetivo({ codigo: 'N1', habilidad: 'HAB-XX-99', descripcion: 'x' }, mapa), almacen.AprendizajeError);
  const todo = almacen.leerTodo(s, 'N1');
  assert.equal(todo.objetivos.length, 1);
  assert.equal(todo.contexto.sensorial.audio, 'evitar');
  assert.equal(JSON.parse(almacen.exportarDelNino(s, 'N1')).codigo, 'N1');
  almacen.borrarDelNino(s, 'N1');
  assert.deepEqual(almacen.leerTodo(s, 'N1'), { objetivos: [], plan: null, contexto: null, registros: [], decisiones: [] });
  assert.equal(almacen.leerTodo(s, 'N2').objetivos.length, 1);
});

// ---------- Registro de modelos ----------

test('registro de modelos: al menos 20 componentes, todos con sus campos; solo los del motor recomiendan', () => {
  assert.ok(MODELOS.length >= 20);
  const campos = ['problema', 'fundamento', 'datos', 'minimo', 'supuestos', 'entrenamiento', 'calibracion', 'incertidumbre', 'validacion', 'limitaciones', 'estado', 'uso', 'tipo'];
  for (const m of MODELOS) for (const c of campos) assert.ok(m[c], `${m.id}: falta ${c}`);
  for (const m of MODELOS) assert.equal(m.uso === 'recomendaciones', m.estado === 'motor', m.id);
  assert.equal(new Set(MODELOS.map((m) => m.id)).size, MODELOS.length);
});

test('registro de modelos: el catálogo ampliado documenta cada componente con su estado', () => {
  const doc = readFileSync(new URL('../docs/models/catalogo-ampliado.md', import.meta.url), 'utf8');
  for (const m of MODELOS) assert.ok(doc.includes(m.id) && doc.includes(m.nombre), `${m.id} falta en el catálogo ampliado`);
});

// ---------- Motor completo ----------

test('motor: se niega a mezclar niños y se apaga en modo de estudio', () => {
  const h = (c, id) => ({ numero: 1, sesion: { sesion_id: id, codigo_nino: c, inicio: '2026-11-01T10:00:00Z' }, ensayos: [], resumen: null, indicadores: [] });
  assert.throws(() => analizar({ historial: [h('N1', 'a'), h('N2', 'b')], fichas, mapa }), MotorError);
  assert.throws(() => analizar({ historial: [h('N1', 'a')], fichas, mapa, nino: { codigo: 'N2' } }), MotorError);
  assert.equal(analizar({ historial: [h('N1', 'a')], fichas, mapa, estudio: true }).desactivado, true);
});

test('motor: con el historial de demostración da perfil, recomendaciones explicadas y cobertura', () => {
  const demo = j('config/demo-historia.json');
  const sesiones = demo.sesiones.map((s) => ({ ...s, codigo_nino: 'demo-nino' }));
  const ensayos = demo.ensayos.map((r) => ({ ...r, codigo_nino: 'demo-nino' }));
  const items = j('items/items.json');
  const historial = historialDelNino({ codigo: 'demo-nino', sesiones, ensayos, fichas, items: Array.isArray(items) ? items : items.items ?? [] });
  const t = performance.now();
  const r = analizar({ historial, fichas, mapa, nino: { codigo: 'demo-nino', consentimiento: 'vigente' }, ahora: Date.parse('2026-12-14T12:00:00Z') });
  assert.ok(performance.now() - t < 2000, 'el motor tarda menos de 2 s');
  assert.equal(r.perfil.dificultad.length, 3);
  assert.ok(r.recomendaciones.length > 0);
  assert.ok(r.recomendaciones.every((x) => x.fundamento));
  assert.equal(r.anomalias.length, anomalias(r.perfil.observaciones).length);
  assert.ok(r.cobertura.length === mapa.dominios.length);
});

test('el motor no importa la regla C8, la envolvente C9 ni el motor de ensayos', () => {
  for (const f of readdirSync(new URL('../src/inteligencia/', import.meta.url)).filter((x) => x.endsWith('.js') && !x.endsWith('-pantalla.js'))) {
    const src = readFileSync(new URL(`../src/inteligencia/${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /from '\.\.\/(adaptacion|envolvente|adaptacion-en-linea)\.js'|from '\.\.\/engine\//, f);
  }
});

// ---------- Pantalla #aprendizaje ----------
import { renderAprendizaje, recomendacionHTML, datoHTML, VISTAS } from '../src/inteligencia/aprendizaje-pantalla.js';

const appFalsa = () => ({ innerHTML: '', querySelectorAll: () => [], querySelector: () => null });

function ctxDemo(vista, storage = almacenMemoria()) {
  const demo = j('config/demo-historia.json');
  const sesiones = demo.sesiones.map((s) => ({ ...s, codigo_nino: 'demo-nino' }));
  const ensayos = demo.ensayos.map((r) => ({ ...r, codigo_nino: 'demo-nino' }));
  const historial = historialDelNino({ codigo: 'demo-nino', sesiones, ensayos, fichas, items: [] });
  return { nino: { codigo: 'demo-nino', consentimiento: 'vigente' }, historial, modo: 'clinico', fichas, storage, mapa, cargarBiblioteca: async () => ({ prototipos: j('config/actividades-prototipo.json'), recursos: [] }), params: new URLSearchParams(`nino=demo-nino&vista=${vista}`), ahora: () => Date.parse('2026-12-14T12:00:00Z') };
}

test('pantalla: en modo de estudio solo avisa que el motor no se usa', async () => {
  const app = appFalsa();
  assert.equal(await renderAprendizaje(app, { ...ctxDemo('resumen'), modo: 'estudio' }), null);
  assert.match(app.innerHTML, /modo de estudio el motor adaptativo no se usa/);
  assert.doesNotMatch(app.innerHTML, /data-recomendacion/);
});

test('pantalla: cada vista se dibuja con su enlace marcado y el aviso de que no diagnostica', async () => {
  for (const [v] of VISTAS) {
    const app = appFalsa();
    const r = await renderAprendizaje(app, ctxDemo(v));
    assert.ok(r, v);
    assert.match(app.innerHTML, new RegExp(`vista=${v}" aria-current="page"`), v);
    assert.match(app.innerHTML, /no diagnostica ni decide/);
  }
  const app = appFalsa();
  await renderAprendizaje(app, ctxDemo('recomendaciones'));
  assert.match(app.innerHTML, /data-decidir=/);
  assert.match(app.innerHTML, /Cómo se sabrá si sirvió/);
});

test('pantalla: lo que escribe el profesional se muestra escapado', async () => {
  const s = almacenMemoria();
  almacen.guardarContexto(s, 'demo-nino', { intereses: '<img src=x onerror=alert(1)>' });
  const app = appFalsa();
  await renderAprendizaje(app, ctxDemo('contexto', s));
  assert.doesNotMatch(app.innerHTML, /<img src=x/);
  assert.match(app.innerHTML, /&lt;img src=x/);
  assert.match(datoHTML({ etiqueta: '<b>', valor: '"x"', tipo: 'medido', fuente: '' }), /&lt;b&gt;/);
});

test('pantalla: una recomendación aceptada de cambio de banda ofrece preparar la sesión', () => {
  const rec = { id: 'R-1', regla: 'REC-04', tipo: 'subir_dificultad', actividad: 'ACT-08', banda: 'B1', bandaPropuesta: 'B2', que: 'Subir', porque: 'p', datos: [], evidencia: 'e', incertidumbre: { nivel: 'media', detalle: '' }, esperado: 'x', evaluacion: { criterio: 'c', sesiones: 3 }, version: '0.1.0', modelos: ['MOD-20'] };
  assert.match(recomendacionHTML(rec, { decision: { decision: 'aceptada', fecha: T0 } }), /data-preparar="ACT-08\|B2"/);
  assert.doesNotMatch(recomendacionHTML(rec, { decision: { decision: 'rechazada', fecha: T0 } }), /data-preparar/);
});
