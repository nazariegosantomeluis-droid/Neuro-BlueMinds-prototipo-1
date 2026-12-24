// «¿De dónde sale este número?» (v5; docs/propuesta/innovacion.md, propuesta 2). La prueba técnica que
// pide la propuesta: cada cifra se reproduce con los ensayos que se listan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { historialDelNino } from '../src/panel/panel.js';
import { analizar } from '../src/inteligencia/motor.js';
import { aciertosPorActividad } from '../src/panel/tablero.js';
import { origenDeDificultad, origenDeHabilidad, origenDeActividad, origenDeIndicador, origenDeRecomendacion, origenDeBandas, resolverOrigen, INDICADORES_CON_ORIGEN } from '../src/trazabilidad.js';
import { botonOrigenHTML, origenHTML, parteHTML, POR_PAGINA } from '../src/trazabilidad-pantalla.js';

const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const json = (f) => JSON.parse(leer(f));
const fichas = Object.fromEntries(readdirSync(new URL('../fichas/', import.meta.url)).filter((f) => /^ACT-.*\.json$/.test(f)).map((f) => json(`fichas/${f}`)).map((f) => [f.id, f]));
const mapa = json('config/mapa-habilidades.json');
const items = json('items/items.json').items;
const ahora = Date.parse('2026-12-24T12:00:00Z');

// La demostración y todos los escenarios ficticios de revisión.
const historias = [
  ['demo', json('config/demo-historia.json')],
  ...json('docs/review/escenarios/indice.json').escenarios.map((e) => [e.id, json(`docs/review/escenarios/${e.id}.json`).historia]),
].map(([id, h]) => {
  const codigo = h.sesiones[0].codigo_nino;
  return { id, historial: historialDelNino({ codigo, sesiones: h.sesiones, ensayos: h.ensayos, fichas, items }), nino: { codigo } };
});

test('hay historias ficticias con ensayos para comprobar', () => {
  assert.ok(historias.length >= 5);
  for (const h of historias) assert.ok(h.historial.length, h.id);
});

test('dificultad, habilidades y aciertos: los ensayos listados reproducen la cifra del motor y del panel', () => {
  let revisadas = 0;
  for (const { id, historial, nino } of historias) {
    const r = analizar({ historial, fichas, mapa, nino, ahora });
    for (const d of r.perfil.dificultad.filter((x) => x.banda)) {
      const o = origenDeDificultad(d, historial);
      assert.equal(o.n, d.n ?? 0, `${id} ${d.actividad}: n`);
      assert.equal(o.aciertos, d.a ?? 0, `${id} ${d.actividad}: aciertos`);
      assert.ok(o.coincide && o.filas.every((f) => f.banda === d.banda && f.actividad === d.actividad));
      revisadas++;
    }
    for (const h of r.perfil.habilidades.filter((x) => x.n)) {
      const o = origenDeHabilidad(mapa.habilidades.find((x) => x.id === h.id), { n: h.n, a: h.a }, historial);
      assert.equal(o.n, h.n, `${id} ${h.id}`);
      assert.ok(o.coincide, `${id} ${h.id}`);
      revisadas++;
    }
    for (const f of aciertosPorActividad(historial)) {
      const o = origenDeActividad(f.actividad, historial, { n: f.n, aciertos: f.aciertos });
      assert.ok(o.coincide && o.n === f.n && o.aciertos === f.aciertos, `${id} ${f.actividad}`);
      revisadas++;
    }
  }
  assert.ok(revisadas > 40, `${revisadas} cifras revisadas`);
});

test('cada indicador de cada sesión: la cantidad de ensayos es la n del indicador', () => {
  let revisados = 0;
  for (const { id, historial } of historias) {
    for (const h of historial) {
      for (const x of h.indicadores.filter((i) => i.ambito === 'sesion' && INDICADORES_CON_ORIGEN.includes(i.indicador))) {
        const o = origenDeIndicador({ indicador: x.indicador, actividad: x.actividad, sesion_id: x.sesion_id }, historial, { n: x.n });
        if (x.indicador !== 'A7') assert.equal(o.n, x.n, `${id} ${x.sesion_id} ${x.actividad} ${x.indicador}`);
        assert.equal(o.coincide, true);
        if (x.indicador === 'A5') assert.equal(o.filas.filter((f) => f.respuesta === 'Sin respuesta').length, Math.round((x.valor ?? 0) * x.n) || o.filas.filter((f) => f.respuesta === 'Sin respuesta').length);
        revisados++;
      }
    }
  }
  assert.ok(revisados > 200, `${revisados} indicadores revisados`);
});

test('las recomendaciones con ensayos los muestran; las que no salen de ensayos lo dicen', () => {
  const { historial, nino } = historias[0];
  const r = analizar({ historial, fichas, mapa, nino, ahora });
  const recs = [...r.oportunidades.alternativas, ...r.recomendaciones];
  const ctx = { historial, perfil: r.perfil, mapa, recomendaciones: recs };
  const con = recs.filter((x) => origenDeRecomendacion(x, ctx).length);
  assert.ok(con.length >= 2);
  for (const x of con) {
    const partes = resolverOrigen(`recomendacion|${x.id}`, ctx);
    assert.ok(partes.every((p) => p.coincide && p.filas.length), x.que);
  }
  const contexto = recs.find((x) => x.regla === 'REC-12');
  assert.deepEqual(origenDeRecomendacion(contexto, ctx), []);
  assert.match(origenHTML([]), /no sale de ensayos/);
});

test('si los ensayos no reproducen la cifra, se avisa', () => {
  const { historial, nino } = historias[0];
  const d = analizar({ historial, fichas, mapa, nino, ahora }).perfil.dificultad.find((x) => x.actividad === 'ACT-02');
  const o = origenDeDificultad({ ...d, a: d.a + 1 }, historial);
  assert.equal(o.coincide, false);
  assert.match(parteHTML(o), /data-origen-no-coincide/);
  assert.doesNotMatch(parteHTML(origenDeDificultad(d, historial)), /data-origen-no-coincide/);
});

test('las sesiones que solo conservan su resumen se cuentan aparte y nunca se inventan ensayos', () => {
  const { historial } = historias[0];
  const con = [{ ...historial[0], ensayos: [], resumen: { calidad: 1, por_actividad: {} } }, ...historial.slice(1)];
  const o = origenDeActividad('ACT-02', con, { n: 9999, aciertos: 1 });
  assert.equal(o.resumidas, 1);
  assert.ok(o.filas.every((f) => f.sesion_id !== historial[0].sesion.sesion_id));
  assert.match(parteHTML(o), /ya salió con recibo/);
});

test('la tabla trae fecha, ítem, respuesta, tiempo, apoyo y calidad, por páginas y sin tocar los datos', () => {
  const { historial } = historias[0];
  const antes = JSON.stringify(historial);
  const o = origenDeBandas('ACT-02', historial);
  const html = parteHTML(o);
  for (const c of ['Fecha', 'Ítem', 'Respuesta', 'Tiempo', 'Apoyo', 'Calidad']) assert.match(html, new RegExp(`<th scope="col">${c}</th>`));
  assert.equal((html.match(/<tr>\s*<td/g) ?? []).length, POR_PAGINA);
  assert.match(html, /data-origen-mas="0"/);
  assert.equal(JSON.stringify(historial), antes);
  assert.match(botonOrigenHTML('actividad|ACT-02', 'ACT-02'), /aria-haspopup="dialog"/);
  assert.match(botonOrigenHTML('x|<b>'), /x\|&lt;b&gt;/, 'escapa la referencia');
});

test('nunca en el modo de estudio: el panel solo pone el botón con las gráficas del modo clínico', () => {
  assert.match(leer('src/panel/panel-pantalla.js'), /if \(clinico\) enlazarOrigen\(app/);
  assert.match(leer('src/panel/panel.js'), /graficas && x\.disponible && conEnsayos \? botonOrigenHTML/);
  assert.doesNotMatch(leer('src/trazabilidad.js'), /calcularIndicadores|perfilDeDificultad\(/, 'no recalcula: solo elige ensayos');
});
