// Etapas 8B y 8F: actividades ACT-18, ACT-19 y ACT-20 (prototipos con compuerta), biblioteca de
// recursos y generador de variantes con contrato de medición.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { puedeUsarse, nivelDe, NIVELES } from '../src/biblioteca/compuerta-prototipos.js';
import * as E from '../src/biblioteca/ejecutor.js';
import { bibliotecaDeRecursos, filtrarRecursos, resumenRecursos } from '../src/biblioteca/recursos.js';
import { contratoDe, generarLocal, verificarVariante, nuevaVariante, aprobar, modificar, retirar, registrarUso, aplicar, VarianteError } from '../src/biblioteca/variantes.js';
import { nuevaGeneralizacion, guardarGeneralizacion, leerTodo, AprendizajeError } from '../src/inteligencia/almacen-aprendizaje.js';
import { generalizacionDe, serieHabilidad } from '../src/inteligencia/longitudinal.js';
import { parsearCSV } from '../src/compuerta.js';

const j = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const prot = j('config/actividades-prototipo.json');
const act = (id) => prot.actividades.find((a) => a.id === id);
const mapa = j('config/mapa-habilidades.json');
const recursos = bibliotecaDeRecursos(parsearCSV(readFileSync(new URL('../items/licencias.csv', import.meta.url), 'utf8')), j('items/conceptos.json'));
const T = Date.parse('2026-12-14T12:00:00Z');

// ---------- Contrato y compuerta ----------

test('las tres actividades tienen los 16 campos del marco, versión y revisión sin aprobación inventada', () => {
  for (const a of prot.actividades) {
    for (const c of ['objetivo', 'habilidades', 'fundamentacion', 'instrucciones', 'materiales', 'respuesta', 'correccion', 'bandas', 'adaptaciones', 'finalizacion', 'registro', 'indicadores', 'validacion', 'referencias', 'revision', 'version']) assert.ok(a[c] !== undefined, `${a.id}: falta ${c}`);
    assert.deepEqual(a.revision, { clinica: null, medicion: null }, `${a.id}: no se inventan aprobaciones`);
    for (const h of a.habilidades) assert.ok(mapa.habilidades.some((x) => x.id === h), `${a.id}: habilidad ${h}`);
    for (const r of a.referencias) assert.ok(existsSync(new URL(`../${r}`, import.meta.url)), `${a.id}: falta ${r}`);
  }
});

test('cada recurso de las actividades nuevas existe en el banco y tiene licencia', () => {
  const rutas = new Set(recursos.filter((r) => r.usable).map((r) => r.ruta));
  const usados = JSON.stringify(prot).match(/assets\/[\w./-]+/g);
  for (const r of usados) assert.ok(rutas.has(r), r);
});

test('compuerta: prototipos solo en la demostración; bloqueados con niños reales y en el estudio', () => {
  assert.equal(NIVELES.length, 6);
  for (const a of prot.actividades) {
    assert.equal(nivelDe(a), 'probada');
    assert.equal(puedeUsarse(a, { modo: 'estudio' }).permitido, false);
    assert.equal(puedeUsarse(a, { modo: 'clinico', conNino: true }).permitido, false);
    const demo = puedeUsarse(a, { modo: 'prototipo', conNino: false });
    assert.equal(demo.permitido, true);
    assert.equal(demo.demostracion, true);
  }
  const revisada = { ...act('ACT-18'), revision: { clinica: { decision: 'aprobada', fecha: '2027-01-10', revisor: 'Especialista clínico ficticio' }, medicion: { decision: 'aprobada', fecha: '2027-01-12', revisor: 'Especialista de medición ficticio' } } };
  assert.equal(nivelDe(revisada), 'revisada');
  assert.equal(puedeUsarse(revisada, { modo: 'clinico', conNino: true }).permitido, true);
  const media = { ...revisada, revision: { ...revisada.revision, medicion: null } };
  assert.equal(puedeUsarse(media, { modo: 'clinico', conNino: true }).permitido, false, 'una sola aprobación no basta');
  const otraMitad = { ...revisada, revision: { ...revisada.revision, clinica: null } };
  assert.equal(puedeUsarse(otraMitad, { modo: 'clinico', conNino: true }).permitido, false, 'tampoco basta solo la de medición');
  const nombresViejos = { ...act('ACT-18'), revision: { cervantes: revisada.revision.clinica, gonzalez: revisada.revision.medicion } };
  assert.equal(puedeUsarse(nombresViejos, { modo: 'clinico', conNino: true }).permitido, false, 'claves que no son los roles no desbloquean nada');
});

// ---------- ACT-18 ----------

test('ACT-18: los pasos nunca aparecen ya ordenados; registra la primera posición distinta y no penaliza detenerse', () => {
  const a = act('ACT-18');
  for (const r of a.rutinas)
    for (const b of a.bandas.filter((x) => x.pasos <= r.pasos.length)) {
      const e = E.nuevoEnsayoRutina(r, b, { distractores: a.distractores, semilla: 's' });
      assert.equal(e.esperado.length, b.pasos);
      assert.equal(e.tarjetas.length, b.pasos + b.distractores);
      assert.notEqual(e.tarjetas.filter((t) => t.orden).map((t) => t.id).join(), e.esperado.join(), `${r.id} ${b.id}`);
    }
  const r = a.rutinas.find((x) => x.id === 'vestirse');
  let e = E.nuevoEnsayoRutina(r, a.bandas[2], { semilla: 'x' });
  e = E.tocarPaso(e, 'p1');
  e = E.tocarPaso(e, 'p3');
  e = E.tocarPaso(e, 'p3'); // repetido: no cuenta dos veces
  assert.deepEqual(e.tocados, ['p1', 'p3']);
  e = E.quitarUltimo(e);
  e = E.tocarPaso(e, 'p2');
  assert.equal(e.primerError, 2, 'el error ya registrado se conserva aunque se corrija');
  e = E.tocarPaso(E.tocarPaso(e, 'p3'), 'p4');
  const res = E.resultadoRutina(e);
  assert.equal(res.completada, true);
  assert.equal(res.correcta, true);
  const parada = E.resultadoRutina(E.detener(E.nuevoEnsayoRutina(r, a.bandas[0])));
  assert.equal(parada.detenida, true);
  assert.equal(parada.correcta, false);
  assert.equal(parada.primer_error, null, 'detenerse no es un error');
});

// ---------- ACT-19 ----------

test('ACT-19: sin respuesta correcta; tres modalidades, interruptores sin temporizador y frase «Quiero»', () => {
  const a = act('ACT-19');
  assert.match(a.correccion, /No hay respuesta correcta/);
  assert.deepEqual(Object.keys(E.MODALIDADES_RESPUESTA), ['tocar', 'interruptores', 'adulto']);
  const c = a.conjuntos[0];
  let e = E.nuevoEnsayoEleccion(c, a.bandas[3], { modalidad: 'interruptores', semilla: 'z' });
  assert.equal(e.opciones.length, 4);
  e = E.pasar(E.pasar(e));
  assert.equal(e.cursor, 2);
  e = E.tocarQuiero(e);
  e = E.elegir(e);
  assert.equal(e.elegido, e.opciones[2].id);
  assert.equal(e.fraseCompleta, true);
  assert.match(E.peticion(e), /^Quiero /);
  const r = E.resultadoEleccion(E.confirmarEntrega(e, true));
  assert.equal(r.modalidad, 'interruptores');
  assert.equal(r.entregado, true);
  assert.equal('acierto' in r, false, 'no hay acierto en una elección');
  const adulto = E.elegir(E.nuevoEnsayoEleccion(c, a.bandas[0]), 'o2', { registradoPorAdulto: true });
  assert.equal(E.resultadoEleccion(adulto).modalidad, 'adulto');
  assert.throws(() => E.nuevoEnsayoEleccion(c, a.bandas[0], { modalidad: 'mirada' }), /Modalidad desconocida/);
  const fuente = readFileSync(new URL('../src/biblioteca/ejecutor.js', import.meta.url), 'utf8');
  assert.doesNotMatch(fuente, /setTimeout|setInterval/, 'sin temporizadores');
});

// ---------- ACT-20 ----------

test('ACT-20: registro con sus ocho campos, reporte familiar no es observación directa, y entra como contexto', () => {
  const s = (() => {
    const m = new Map();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  })();
  const base = { codigo: 'N1', habilidad: 'HAB-CR-01', contexto: 'casa', situacion: 'Señaló la manzana al pedir', apoyo: 'ninguno', fuente: 'familia', fecha: '2026-12-12', evidencia: 'reporte' };
  assert.throws(() => nuevaGeneralizacion({ ...base, evidencia: 'directa' }, mapa, T), AprendizajeError);
  assert.throws(() => nuevaGeneralizacion({ ...base, fecha: '2027-05-01' }, mapa, T), /futuro/);
  assert.throws(() => nuevaGeneralizacion({ ...base, situacion: '' }, mapa, T), /situación/);
  const g = guardarGeneralizacion(s, nuevaGeneralizacion(base, mapa, T));
  for (const c of ['habilidad', 'contexto', 'situacion', 'apoyo', 'observacion', 'fuente', 'fecha', 'evidencia']) assert.ok(c in g, c);
  assert.equal(leerTodo(s, 'N1').registros.length, 1);
  const def = mapa.habilidades.find((h) => h.id === 'HAB-CR-01');
  const gen = generalizacionDe(def, serieHabilidad(def, []), [g]);
  assert.equal(gen.fuentes[0].tipo, 'contexto');
  assert.equal(gen.fuentes[0].fuente, 'familia');
  assert.equal(gen.fuentes[0].n, undefined, 'un registro no tiene precisión');
});

// ---------- Recursos ----------

test('biblioteca de recursos: cada recurso con tipo, licencia, procedencia, versión y estado de revisión', () => {
  assert.ok(recursos.length > 200);
  for (const r of recursos) for (const c of ['tipo', 'licencia', 'procedencia', 'version', 'estado']) assert.ok(r[c] !== undefined, `${r.id}: ${c}`);
  const res = resumenRecursos(recursos);
  assert.ok(res.porTipo.pictograma >= 50 && res.porTipo.audio > 0);
  assert.ok(filtrarRecursos(recursos, { tipo: 'pictograma', texto: 'manzana' }).length >= 1);
});

// ---------- Variantes ----------

test('variantes: el contrato de medición no se puede cambiar, ni con recursos sin licencia ni con lenguaje clínico', () => {
  const a = act('ACT-19');
  const ok = { actividad: 'ACT-19', origen: 'ia', titulo: 'Lonche', cambios: { conjunto: { id: 'l', nombre: 'Lonche', opciones: [{ texto: 'pan', recurso: 'assets/picto/pan.svg' }, { texto: 'leche', recurso: 'assets/picto/leche.svg' }] } } };
  assert.deepEqual(verificarVariante(ok, a, { recursos }), []);
  assert.match(verificarVariante({ ...ok, cambios: { ...ok.cambios, correccion: 'acierta si elige pan' } }, a, { recursos }).join(), /contrato de medición/);
  assert.match(verificarVariante({ ...ok, cambios: { conjunto: { ...ok.cambios.conjunto, opciones: [{ texto: 'x', recurso: 'assets/picto/no-existe.svg' }, ok.cambios.conjunto.opciones[0]] } } }, a, { recursos }).join(), /no está en la biblioteca/);
  assert.match(verificarVariante({ ...ok, titulo: 'Para su diagnóstico' }, a, { recursos }).join(), /lenguaje clínico/);
  assert.match(verificarVariante({ ...ok, cambios: { conjunto: { opciones: Array(6).fill(ok.cambios.conjunto.opciones[0]) } } }, a, { recursos }).join(), /4 opciones/);
});

test('variantes: flujo verificada → aprobada → modificada (nueva versión sin aprobación) → retirada, con usos registrados', () => {
  const a = act('ACT-19');
  const [p] = generarLocal(a, { recursos, categoria: 'Alimentos' });
  assert.equal(p.origen, 'local');
  let v = nuevaVariante(p, a, { recursos, ahora: T });
  assert.equal(v.estado, 'verificada');
  assert.throws(() => aprobar({ ...v, estado: 'borrador' }, a, { recursos }), VarianteError);
  assert.throws(() => aprobar(v, { ...a, objetivo: 'otro' }, { recursos }), /contrato de la actividad cambió/);
  v = aprobar(v, a, { persona: 'P1', recursos, ahora: T + 1 });
  assert.equal(v.estado, 'aprobada');
  assert.equal(aplicar(a, v).conjuntos[0].id, v.cambios.conjunto.id, 'la aprobada se aplica a la presentación');
  assert.equal(aplicar(a, v).correccion, a.correccion, 'nunca cambia la corrección');
  v = registrarUso(v, { donde: 'demostración B1', ahora: T + 2 });
  assert.equal(v.usos[0].version, 1);
  const m = modificar(v, a, { consigna: 'Elige lo que quieras' }, { recursos, ahora: T + 3 });
  assert.equal(m.version, 2);
  assert.equal(m.estado, 'verificada');
  assert.equal(m.aprobadaPor, null, 'modificar no hereda la aprobación');
  assert.equal(retirar(m).estado, 'retirada');
  assert.equal(contratoDe(a).bandas.length, 4);
});

// DISP-16 (hallazgo en tableta física): el constructor ofrece las 20 actividades; solo ACT-18 y
// ACT-19 se prueban (en la demostración); las demás son borradores que no se aprueban para usarse.
test('DISP-16: constructor con las 17 del Catálogo y las 3 nuevas; las demás solo como borrador', async () => {
  const { actividadesParaVariantes, soloBorrador, EJECUTABLES_EN_DEMOSTRACION } = await import('../src/biblioteca/variantes.js');
  const fichas = Object.fromEntries(Array.from({ length: 16 }, (_, k) => `ACT-${String(k + 1).padStart(2, '0')}`).map((id) => [id, j(`fichas/${id}.json`)]));
  const lista = actividadesParaVariantes({ fichas, pausa: j('fichas/ACT-17.json'), prototipos: prot.actividades });
  assert.deepEqual(lista.map((a) => a.id), [...Array.from({ length: 17 }, (_, k) => `ACT-${String(k + 1).padStart(2, '0')}`), 'ACT-18', 'ACT-19', 'ACT-20']);
  assert.equal(lista.filter((a) => a.grupo === 'catalogo').length, 17);
  assert.equal(lista.filter((a) => a.grupo === 'nueva').length, 3);
  assert.deepEqual(EJECUTABLES_EN_DEMOSTRACION, ['ACT-18', 'ACT-19']);
  for (const id of ['ACT-01', 'ACT-08', 'ACT-17', 'ACT-20']) assert.equal(soloBorrador(id), true, id);

  // Una actividad del Catálogo: el generador por reglas propone contextos, no toca ítems ni medición.
  const a01 = lista.find((a) => a.id === 'ACT-01');
  const props = generarLocal(a01, { recursos });
  assert.equal(props.length, 3);
  for (const p of props) {
    assert.deepEqual(Object.keys(p.cambios), ['contexto']);
    assert.match(p.justificacion, /Stokes y Baer, 1977/);
    assert.deepEqual(verificarVariante(p, a01, { recursos }), [], 'pasa la verificación del contrato');
  }
  const v = nuevaVariante(props[0], a01, { recursos, ahora: T });
  assert.equal(v.estado, 'verificada');
  assert.throws(() => aprobar(v, a01, { recursos }), /borradores de revisión: no se aprueban/);
  // Cambiar el contrato de una ficha sigue prohibido.
  assert.match(verificarVariante({ ...props[0], cambios: { bandas: [] } }, a01, { recursos }).join(' '), /contrato de medición/);
  // ACT-17 (pausa, sin bandas) y ACT-20 (registro) también generan borradores sin error.
  for (const id of ['ACT-17', 'ACT-20']) assert.equal(generarLocal(lista.find((a) => a.id === id), { recursos }).length, 3, id);
});

test('DISP-16: la pantalla del constructor lista las 20 y aprueba solo prototipos', () => {
  const fuente = readFileSync(new URL('../src/biblioteca/biblioteca-pantalla.js', import.meta.url), 'utf8');
  assert.match(fuente, /datos\.actividades = actividadesParaVariantes\(\{ fichas: ctx\.fichas, pausa: ctx\.pausa, prototipos: datos\.prototipos\.actividades \}\);/);
  assert.match(fuente, /v\.estado === 'verificada' && !soloBorrador\(v\.actividad\) \? `<button type="button" class="primario" data-aprobar/);
  assert.match(fuente, /v\.estado === 'aprobada' && !soloBorrador\(v\.actividad\) \? `<a class="boton" href="#prototipo/);
  assert.doesNotMatch(fuente, /prototipos\.actividades\.filter\(\(a\) => a\.tipo !== 'registro'\)/);
});
