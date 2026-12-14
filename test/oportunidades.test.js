// Etapa 8A: siguiente mejor oportunidad de aprendizaje (src/inteligencia/oportunidades.js) y brecha
// corregida del recomendador (solo actividades vigentes). Datos sintéticos: comprueban el cálculo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { siguientesOportunidades, panorama, OPORTUNIDADES } from '../src/inteligencia/oportunidades.js';
import { estadoDeHabilidad } from '../src/inteligencia/perfil.js';
import { perfilDeDificultad } from '../src/inteligencia/dificultad.js';
import { recomendar, actividadVigente } from '../src/inteligencia/recomendador.js';
import { nuevaDecision } from '../src/inteligencia/decisiones.js';

const j = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const mapa = j('config/mapa-habilidades.json');
const fichas = Object.fromEntries(readdirSync(new URL('../fichas/', import.meta.url)).filter((f) => /^ACT-\d+\.json$/.test(f)).map((f) => [f.slice(0, 6), j(`fichas/${f}`)]));
const DIA = 86400000;
const T0 = Date.parse('2026-11-01T10:00:00Z');

function obs({ sesion, actividad, banda = 'B1', aciertos, n, fecha, opciones = 4, calidad = 0.95 }) {
  return { sesion_id: sesion, numero: 1, fecha, modo_fase: 'fase3', actividad, resumida: false, banda, bandas: [banda], modalidades: ['V'], opciones, ensayos: n, n, aciertos, omisiones: 0, prematuras: 0, conApoyo: 0, apoyoMarcado: false, nSinApoyo: n, aciertosSinApoyo: aciertos, sondas: { n: 0, aciertos: 0 }, porModalidad: { V: { n, aciertos } }, calidad, rtMediana: 1000, terminadaAntes: false, motivoTerminacion: null, secuencia: Array.from({ length: n }, (_, k) => ({ acierto: k < aciertos, opciones, banda, modalidad: 'V' })), mitades: null };
}
function perfilDe(observaciones) {
  const acts = [...new Set(observaciones.map((o) => o.actividad))];
  return {
    sesiones: [...new Map(observaciones.map((o) => [o.sesion_id, { sesion_id: o.sesion_id, fecha: o.fecha, terminadaAntes: false }])).values()],
    observaciones,
    dificultad: acts.map((a) => perfilDeDificultad(observaciones.filter((o) => o.actividad === a), { ficha: fichas[a] })),
    habilidades: mapa.habilidades.map((h) => estadoDeHabilidad(h, observaciones, mapa)),
  };
}
const nino = { codigo: 'N1', consentimiento: 'vigente' };

// ACT-08 dominada hace 20 días; ACT-09 en práctica reciente.
const historia = [
  obs({ sesion: 'S1', actividad: 'ACT-08', aciertos: 20, n: 20, fecha: T0 }),
  obs({ sesion: 'S2', actividad: 'ACT-08', aciertos: 20, n: 20, fecha: T0 + DIA }),
  obs({ sesion: 'S3', actividad: 'ACT-09', aciertos: 14, n: 20, fecha: T0 + 18 * DIA }),
  obs({ sesion: 'S4', actividad: 'ACT-09', aciertos: 15, n: 20, fecha: T0 + 20 * DIA }),
];
const AHORA = T0 + 21 * DIA;

test('oportunidades: alternativas distintas, con ventaja, límite y las siete respuestas', () => {
  const { alternativas, criterios } = siguientesOportunidades({ perfil: perfilDe(historia), mapa, fichas, nino, ahora: AHORA });
  assert.ok(alternativas.length >= 2 && alternativas.length <= 3);
  assert.equal(new Set(alternativas.map((a) => `${a.actividad}|${a.oportunidad}`)).size, alternativas.length, 'sin alternativas repetidas');
  for (const a of alternativas) {
    for (const c of ['que', 'porque', 'datos', 'evidencia', 'incertidumbre', 'esperado', 'evaluacion', 'ventaja', 'limite']) assert.ok(a[c], `${a.orden}: falta ${c}`);
    assert.equal(a.regla, 'OPO-01');
  }
  assert.equal(alternativas[0].oportunidad, 'consolidar', 'el repaso tras 19 días va primero sin objetivos');
  assert.equal(criterios.length, 4);
  assert.ok(Object.keys(OPORTUNIDADES).length === 4);
});

test('oportunidades: un objetivo activo va antes y la repetición inmediata no cuenta como retención', () => {
  const objetivos = [{ id: 'O1', estado: 'activo', habilidad: 'HAB-MT-01', actividades: ['ACT-09'], descripcion: 'Reconoce tras 5 s' }];
  const r = siguientesOportunidades({ perfil: perfilDe(historia), mapa, fichas, nino, objetivos, ahora: AHORA });
  assert.equal(r.alternativas[0].habilidad, 'HAB-MT-01');
  assert.match(r.alternativas[0].porque, /objetivo activo/);
  const recien = siguientesOportunidades({ perfil: perfilDe(historia.slice(0, 2)), mapa, fichas, nino, ahora: T0 + 2 * DIA });
  assert.ok(!recien.alternativas.some((a) => a.oportunidad === 'consolidar'), 'un día después no se propone «retención»');
});

test('oportunidades: lo rechazado hace poco va al final y lo dice; con audio a evitar no aparece ACT-05', () => {
  const d = nuevaDecision({ id: 'R-x', regla: 'OPO-01', tipo: 'objetivo', habilidad: 'HAB-DV-02', actividad: 'ACT-08', que: 'q', esperado: 'e', evaluacion: {}, incertidumbre: { nivel: 'media' }, version: 'v', huellaMotor: 'h' }, { codigo: 'N1', decision: 'rechazada', ahora: AHORA - DIA });
  const r = siguientesOportunidades({ perfil: perfilDe(historia), mapa, fichas, nino, decisiones: [d], ahora: AHORA });
  assert.notEqual(r.alternativas[0].habilidad, 'HAB-DV-02');
  const ultimo = r.alternativas.find((a) => a.habilidad === 'HAB-DV-02');
  if (ultimo) assert.match(ultimo.porque, /se rechazó hace menos de 14 días/);
  const audio = [...historia, obs({ sesion: 'S5', actividad: 'ACT-05', aciertos: 10, n: 20, fecha: AHORA - DIA })];
  const conAudio = siguientesOportunidades({ perfil: perfilDe(audio), mapa, fichas, nino, contexto: { sensorial: { audio: 'evitar' } }, ahora: AHORA });
  assert.ok(!conAudio.alternativas.some((a) => a.actividad === 'ACT-05'));
});

test('oportunidades: en modo de estudio no hay ninguna', () => {
  assert.equal(siguientesOportunidades({ perfil: perfilDe(historia), mapa, fichas, nino, estudio: true, ahora: AHORA }).alternativas.length, 0);
});

test('panorama: trabajadas, con evidencia consistente y que necesitan observación', () => {
  const p = panorama(perfilDe(historia), [{ id: 'O1', estado: 'activo' }, { id: 'O2', estado: 'pausado' }]);
  assert.ok(p.conEvidenciaConsistente.includes('HAB-DV-02'));
  assert.ok(p.trabajadas.some((t) => t.id === 'HAB-MT-01'));
  assert.deepEqual(p.objetivosActivos, ['O1']);
});

test('recomendador: solo actividades vigentes (practicadas en las 3 últimas sesiones o en un objetivo)', () => {
  const p = perfilDe([obs({ sesion: 'S0', actividad: 'ACT-01', aciertos: 5, n: 8, fecha: T0 }), ...historia.map((o, k) => ({ ...o, sesion_id: `X${k}` }))]);
  assert.equal(actividadVigente('ACT-01', p), false);
  assert.equal(actividadVigente('ACT-01', p, [{ estado: 'activo', actividades: ['ACT-01'] }]), true);
  const { recomendaciones } = recomendar({ perfil: p, mapa, fichas, nino, ahora: AHORA });
  assert.ok(!recomendaciones.some((r) => r.actividad === 'ACT-01'));
});
