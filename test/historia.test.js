// Historial resumido tras el recibo (Arquitectura 6.1 y 9.3; src/historia.js). Con una parte de las
// sesiones resumida (en dos lotes) y el resto todavía por ensayo, el panel, los indicadores, la
// línea base de la regulación, el dominio, las sondas, la ficha de calidad y la pantalla «Sesiones»
// dan lo mismo que con todos los ensayos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { simularSesiones } from '../tools/simular-sesiones.mjs';
import { comoSeExporta } from '../src/engine/logger.js';
import { paraExportar } from '../src/engine/quality.js';
import { resumirSesiones, reglasACT07, lineaBaseDeRegulacion, historiaDeSondas, medidasPrevias } from '../src/historia.js';
import { historialDelNino, sesionHTML, historialHTML, paresACT07, lecturasDePares, lecturasACT07 } from '../src/panel/panel.js';
import { calcularIndicadores } from '../src/indicadores/exportar.js';
import { lineaBaseRegulacion } from '../src/adaptacion.js';
import { unidadesDominadas, criterioDe } from '../src/indicadores/dominio.js';
import { conceptoDeFila, sesionesEnOrden } from '../src/sondas.js';
import { bloquesDeSesion, lineasDeBloqueEnSesion, indiceDeItems } from '../src/sesiones.js';
import { medidasDeSesion } from '../src/clinico/ficha-calidad.js';

const leer = (ruta) => JSON.parse(readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8'));
const fichas = Object.fromEntries(['ACT-01', 'ACT-02', 'ACT-07'].map((id) => [id, leer(`fichas/${id}.json`)]));
const items = leer('items/items.json').items;
const config = leer('fichas/sesion.json');
const plantillas = leer('src/panel/plantillas.json');
const reglas = reglasACT07(items);

const historia = await simularSesiones({ ninos: 2, semilla: 11, secuencia: [['familiarizacion', 1], ['fase1', 6], ['fase3', 8]] });
const completo = paraExportar(comoSeExporta(historia.ensayos), { sinTiempos: [] });
const sesiones = historia.sesiones;
const codigos = [...new Set(sesiones.map((s) => s.codigo_nino))];

// Dos lotes con recibo: el primero, las sesiones del primer niño y unas del segundo; el segundo, otras
// del segundo. Quedan por ensayo las últimas del segundo niño.
const ids = sesiones.map((s) => s.sesion_id);
const lote1 = ids.slice(0, 20);
const lote2 = ids.slice(20, 24);
const r1 = resumirSesiones(lote1, { sesiones, ensayos: completo, fichas, items, config });
const quedan1 = completo.filter((r) => !lote1.includes(r.sesion_id));
const r2 = resumirSesiones(lote2, { sesiones, ensayos: quedan1, resumenes: r1, fichas, items, config });
const resumenes = [...r1, ...r2];
const quedan = quedan1.filter((r) => !lote2.includes(r.sesion_id));

test('el resumen no lleva ensayos y cubre cada sesión del lote una vez', () => {
  assert.deepEqual(resumenes.map((r) => r.sesion_id), [...lote1, ...lote2]);
  assert.ok(quedan.length > 0 && quedan.every((r) => !lote1.includes(r.sesion_id) && !lote2.includes(r.sesion_id)));
  const texto = JSON.stringify(resumenes);
  for (const c of ['t_toque', 't_opciones', 'tr_bruto_ms', 'pos_correcta', 'toques_fuera', 'dispositivo', 'version_app', 'item"']) assert.ok(!texto.includes(`"${c}`), c);
});

test('indicadores y panel: lo mismo con el historial resumido que con todos los ensayos', () => {
  assert.deepEqual(calcularIndicadores(quedan, sesiones, { fichas, items, resumenes }), calcularIndicadores(completo, sesiones, { fichas, items }));
  for (const codigo of codigos) {
    const a = historialDelNino({ codigo, sesiones, ensayos: completo, fichas, items });
    const b = historialDelNino({ codigo, sesiones, ensayos: quedan, resumenes, fichas, items });
    assert.equal(b.length, a.length);
    assert.equal(historialHTML(plantillas, b, { config, fichas }), historialHTML(plantillas, a, { config, fichas }), 'lista de sesiones del panel');
    for (let k = 0; k < a.length; k++) {
      assert.equal(sesionHTML(plantillas, b, k, { config, fichas, reglas }), sesionHTML(plantillas, a, k, { config, fichas, reglas }), `panel de la sesión ${k + 1} de ${codigo}`);
    }
  }
});

test('las lecturas de ACT-07 acumuladas (decisión P10): los pares guardados son los de los ensayos', () => {
  const codigo = codigos[0];
  const deNino = completo.filter((r) => r.codigo_nino === codigo && r.actividad === 'ACT-07');
  const guardados = resumenes.filter((r) => r.codigo_nino === codigo).flatMap((r) => r.por_actividad['ACT-07']?.pares ?? []);
  const esperados = [...new Set(deNino.map((r) => r.sesion_id))].flatMap((id) => paresACT07(deNino.filter((r) => r.sesion_id === id), reglas));
  assert.ok(guardados.length >= 40, `${guardados.length} pares`);
  assert.deepEqual(guardados, esperados);
  assert.deepEqual(lecturasDePares(guardados), lecturasACT07(deNino, reglas));
});

test('regla de adaptación, dominio y sondas de la sesión siguiente: lo mismo', () => {
  const codigo = codigos[1];
  const hoy = 'S-siguiente';
  for (const actividad of ['ACT-01', 'ACT-02', 'ACT-07']) {
    const de = (rows) => rows.filter((r) => r.codigo_nino === codigo && r.actividad === actividad);
    assert.deepEqual(lineaBaseDeRegulacion({ resumenes, filas: de(quedan), codigo, actividad, hoy }), lineaBaseRegulacion(de(completo)), `regulación ${actividad}`);
    const porCodigo = new Map(items.map((i) => [i.codigo, i]));
    const concepto = conceptoDeFila(porCodigo);
    const unidad = (r) => concepto(r) ?? r.item;
    const criterio = criterioDe(fichas[actividad]);
    const h = historiaDeSondas({ resumenes, filas: de(quedan), codigo, actividad, hoy, unidad, concepto, criterio });
    assert.deepEqual([...h.alcanzados], [...unidadesDominadas(de(completo), { unidad, criterio })], `dominio ${actividad}`);
    assert.deepEqual([...h.sondeados].sort(), [...new Set(de(completo).filter((r) => r.sonda).map(concepto))].sort(), `sondeados ${actividad}`);
    assert.deepEqual(h.sesiones, sesionesEnOrden(de(completo)), `sesiones ${actividad}`);
  }
});

test('ficha de calidad y pantalla «Sesiones»: las medidas y las líneas de cada bloque se conservan', () => {
  const codigo = codigos[0];
  const previas = [...new Set(completo.filter((r) => r.codigo_nino === codigo).map((r) => r.sesion_id))].map((id) => medidasDeSesion(completo.filter((r) => r.sesion_id === id)));
  assert.deepEqual(medidasPrevias({ resumenes, codigo, hoy: null }), JSON.parse(JSON.stringify(previas)));
  const indice = indiceDeItems(items);
  for (const r of resumenes) {
    const s = sesiones.find((x) => x.sesion_id === r.sesion_id);
    const bloques = bloquesDeSesion(completo.filter((x) => x.sesion_id === r.sesion_id));
    assert.deepEqual(r.bloques.map((b) => b.lineas), bloques.map((b, k) => lineasDeBloqueEnSesion(b, s, fichas, indice, bloques.slice(0, k).flatMap((x) => x.filas), config)));
    assert.deepEqual(r.bloques.map((b) => b.ensayos), bloques.map((b) => b.filas.length));
  }
});

test('sondas y reapariciones en sesiones resumidas: conceptos sondeados, dominio y sesiones', () => {
  // La simulación no trae sondas: se marcan algunas presentaciones de ACT-02 del segundo niño.
  const codigo = codigos[1];
  let k = 0;
  const conSondas = completo.map((r) => (r.codigo_nino === codigo && r.actividad === 'ACT-02' && r.modo_fase === 'fase3' && ++k % 9 === 0 ? { ...r, sonda: true } : r));
  assert.ok(k > 9);
  const a1 = resumirSesiones(lote1, { sesiones, ensayos: conSondas, fichas, items, config });
  const resto = conSondas.filter((r) => !lote1.includes(r.sesion_id));
  const a2 = resumirSesiones(lote2, { sesiones, ensayos: resto, resumenes: a1, fichas, items, config });
  const filas = resto.filter((r) => !lote2.includes(r.sesion_id) && r.codigo_nino === codigo && r.actividad === 'ACT-02');
  const concepto = conceptoDeFila(new Map(items.map((i) => [i.codigo, i])));
  const unidad = (r) => concepto(r) ?? r.item;
  const criterio = criterioDe(fichas['ACT-02']);
  const h = historiaDeSondas({ resumenes: [...a1, ...a2], filas, codigo, actividad: 'ACT-02', hoy: 'S-siguiente', unidad, concepto, criterio });
  const todas = conSondas.filter((r) => r.codigo_nino === codigo && r.actividad === 'ACT-02');
  const esperados = new Set(todas.filter((r) => r.sonda).map(concepto));
  assert.ok(esperados.size > 0);
  assert.deepEqual([...h.sondeados].sort(), [...esperados].sort());
  assert.deepEqual([...h.alcanzados], [...unidadesDominadas(todas, { unidad, criterio })]);
  assert.deepEqual(calcularIndicadores(resto.filter((r) => !lote2.includes(r.sesion_id)), sesiones, { fichas, items, resumenes: [...a1, ...a2] }), calcularIndicadores(conSondas, sesiones, { fichas, items }));
});
