// Lote L8: resumen para la familia (plantillas cerradas) y espacio de la familia.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { borradorResumen, compartirResumen, leerResumenCompartido, retirarResumen, lugarRespectoDeSuVariacion, valoresPorSesion, FRASES, PIE_FAMILIA, ResumenError, NOTA_MAXIMA, usoFamiliar } from '../src/familia-resumen.js';
import { AprendizajeError } from '../src/inteligencia/almacen-aprendizaje.js';
import { readFileSync } from 'node:fs';
import { familiaHTML, usoEnElDiaHTML, resumenFamiliaHTML } from '../src/familia-pantalla.js';
import { paraLaFamiliaHTML } from '../src/inteligencia/aprendizaje-pantalla.js';

const memoria = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
const obs = (act, aciertos, i) => ({ actividad: act, sesion_id: `${act}-${i}`, fecha: Date.UTC(2026, 0, 1 + i), resumida: false, secuencia: Array.from({ length: 10 }, (_, x) => ({ banda: 'B1', acierto: x < aciertos })) });

test('la última sesión se describe respecto de su propia variación, con frases neutrales', () => {
  assert.equal(lugarRespectoDeSuVariacion([0.5, 0.6, 0.5, 0.6, 0.5]), 'insuficiente', 'con solo la línea base no hay comparación');
  // Misma banda que el panel (mediana ± 3 MAD escalada de las 5 primeras sesiones; P8 y R17).
  const base = [0.4, 0.6, 0.5, 0.7, 0.5];
  assert.equal(lugarRespectoDeSuVariacion([...base, 0.55]), 'dentro');
  // Decisión P16: una sola sesión fuera no se compara; hacen falta dos seguidas del mismo lado.
  assert.equal(lugarRespectoDeSuVariacion([...base, 1]), 'una_fuera');
  assert.equal(lugarRespectoDeSuVariacion([...base, 0]), 'una_fuera');
  assert.equal(lugarRespectoDeSuVariacion([...base, 0.55, 1]), 'una_fuera');
  assert.equal(lugarRespectoDeSuVariacion([...base, 1, 0]), 'una_fuera', 'dos fuera, pero hacia lados opuestos');
  assert.equal(lugarRespectoDeSuVariacion([...base, 1, 1]), 'arriba');
  assert.equal(lugarRespectoDeSuVariacion([...base, 0, 0]), 'abajo');
  assert.doesNotMatch(FRASES.una_fuera, /arriba|abajo/);
  for (const f of Object.values(FRASES)) assert.doesNotMatch(f, /progres|retroces|mejor|peor|bien|mal\b/i, f);
  assert.match(PIE_FAMILIA, /nunca con otros niños/);
  assert.match(PIE_FAMILIA, /No es una evaluación ni un diagnóstico/);
});

test('el borrador usa solo plantillas cerradas y los datos de ESE niño', () => {
  const sesiones = [{ codigo_nino: 'A-07', inicio: '2026-01-02T10:00:00Z' }, { codigo_nino: 'B-02', inicio: '2026-01-03T10:00:00Z' }, { codigo_nino: 'A-07', inicio: '2026-01-09T10:00:00Z' }];
  // Dos sesiones seguidas por arriba de la franja (P16).
  const o = [4, 6, 5, 7, 5, 10, 10].map((k, i) => obs('ACT-05', k, i));
  const b = borradorResumen({ codigo: 'A-07', sesiones, observaciones: o, objetivos: [{ id: 'O1', codigo: 'A-07', estado: 'activo', habilidad: 'HAB-1' }, { id: 'O2', codigo: 'B-02', estado: 'activo', habilidad: 'HAB-2' }], nombreActividad: () => 'Sonido e imagen', nombreHabilidad: (id) => (id === 'HAB-1' ? 'Pedir lo que quiere' : 'Otra') });
  assert.match(b.lineas[0].texto, /tuvo 2 sesiones con el terapeuta/);
  // Fase 2 (lote 2.3): al final, una invitación a observar en casa por objetivo activo.
  assert.deepEqual(b.lineas.map((l) => l.id), ['participacion', 'objetivo:O1', 'actividad:ACT-05', 'casa:O1']);
  assert.equal(b.lineas[3].texto, 'Para casa: si ves que usa «Pedir lo que quiere» en su día, cuéntaselo al terapeuta.');
  assert.equal(b.lineas[2].texto, `Sonido e imagen: 7 sesiones. ${FRASES.arriba}`);
  const una = borradorResumen({ codigo: 'A-07', sesiones, observaciones: o.slice(0, 6), nombreActividad: () => 'Sonido e imagen' });
  assert.equal(una.lineas.at(-1).texto, `Sonido e imagen: 6 sesiones. ${FRASES.una_fuera}`, 'una sola sesión fuera no se compara');
  assert.doesNotMatch(JSON.stringify(b), /B-02|Otra/, 'nunca otro niño');
  assert.deepEqual(valoresPorSesion([obs('ACT-05', 5, 0), { ...obs('ACT-05', 5, 1), secuencia: [{ banda: 'B1', acierto: true }] }], 'ACT-05'), [0.5]);
});

test('compartir guarda solo las líneas elegidas, sin reescribirlas; se puede retirar', () => {
  const s = memoria();
  const b = borradorResumen({ codigo: 'A-07', sesiones: [{ codigo_nino: 'A-07', inicio: '2026-01-02T10:00:00Z' }], observaciones: [obs('ACT-05', 5, 0)], nombreActividad: () => 'ACT-05' });
  assert.throws(() => compartirResumen(s, 'A-07', { borrador: b, elegidas: [] }), ResumenError);
  assert.throws(() => compartirResumen(s, 'A-07', { borrador: b, elegidas: ['participacion'], nota: 'x'.repeat(NOTA_MAXIMA + 1) }), /hasta 500/);
  const c = compartirResumen(s, 'A-07', { borrador: b, elegidas: ['participacion', 'inventada'], nota: '  Trabajamos muy contentos.  ', persona: { nombre: 'Ana' }, ahora: 1 });
  assert.deepEqual(c.lineas, [b.lineas[0].texto]);
  assert.equal(c.nota, 'Trabajamos muy contentos.');
  assert.equal(leerResumenCompartido(s, 'A-07').por, 'Ana');
  assert.equal(leerResumenCompartido(s, 'B-02'), null);
  retirarResumen(s, 'A-07');
  assert.equal(leerResumenCompartido(s, 'A-07'), null);
});

test('la familia ve el resumen compartido fuera del estudio; en el estudio, solo participación', () => {
  const base = { persona: { rol: 'familia', codigo: 'A-07' }, nino: { codigo: 'A-07' }, sesiones: [] };
  const resumen = { fecha: Date.UTC(2026, 0, 9), por: 'Ana', lineas: ['Línea uno.'], nota: 'Nota.', pie: PIE_FAMILIA };
  const fuera = familiaHTML({ ...base, resumen, uso: { permitido: true, habilidades: [{ id: 'H', nombre: 'Pedir' }] }, preferencias: { contraste: { valor: '' }, texto: { valor: '' } } });
  assert.match(fuera, /Lo que te cuenta el terapeuta/);
  assert.match(fuera, /por Ana/);
  assert.match(fuera, /data-familia-uso-form/);
  assert.match(fuera, /Cómo prefieres leer/);
  const estudio = familiaHTML({ ...base, estudio: true, resumen, uso: { permitido: true, habilidades: [{ id: 'H', nombre: 'Pedir' }] } });
  assert.doesNotMatch(estudio, /Lo que te cuenta el terapeuta|data-familia-uso-form/);
  assert.match(estudio, /data-familia-estudio/);
  assert.equal(resumenFamiliaHTML(null), '');
});

test('«Lo uso en mi día» respeta la compuerta de ACT-20 y los objetivos activos', () => {
  assert.match(usoEnElDiaHTML({ permitido: false, motivo: 'ACT-20 es un prototipo pendiente' }), /ACT-20 es un prototipo pendiente/);
  assert.doesNotMatch(usoEnElDiaHTML({ permitido: false, motivo: 'x' }), /<form/);
  assert.match(usoEnElDiaHTML({ permitido: true, habilidades: [] }), /Cuando el terapeuta defina objetivos/);
  const f = usoEnElDiaHTML({ permitido: true, habilidades: [{ id: 'H', nombre: 'Pedir' }] });
  assert.match(f, /no es una medición ni una calificación/);
  assert.doesNotMatch(f, /name="fuente"/, 'la fuente es siempre la familia');
});

test('el terapeuta revisa el borrador antes de compartir', () => {
  const h = paraLaFamiliaHTML({ lineas: [{ id: 'participacion', texto: 'Uno.' }], pie: PIE_FAMILIA }, null);
  assert.match(h, /sin IA/);
  assert.match(h, /<input type="checkbox" name="linea" value="participacion" checked>/);
  assert.match(h, /Compartir con la familia/);
  assert.match(h, /data-sin-resumen/);
});

test('«Lo uso en mi día» de la familia se guarda como reporte, nunca como observación directa', () => {
  const mapa = JSON.parse(readFileSync(new URL('../config/mapa-habilidades.json', import.meta.url), 'utf8'));
  const [h, otra] = mapa.habilidades;
  const habilidades = [{ id: h.id, nombre: h.nombre }];
  const datos = { habilidad: h.id, contexto: 'casa', situacion: 'Lo pidió en la cocina.', apoyo: 'ninguno', fecha: '2026-11-20' };
  const g = usoFamiliar(datos, { codigo: 'NB-001', mapa, habilidades, ahora: Date.UTC(2026, 10, 21) });
  assert.equal(g.fuente, 'familia');
  assert.equal(g.evidencia, 'reporte');
  assert.equal(g.actividad, 'ACT-20');
  // Solo las habilidades de los objetivos activos.
  assert.throws(() => usoFamiliar({ ...datos, habilidad: otra.id }, { codigo: 'NB-001', mapa, habilidades }), ResumenError);
  // El resto de la validación del almacén sigue aplicándose (situación vacía).
  assert.throws(() => usoFamiliar({ ...datos, situacion: '' }, { codigo: 'NB-001', mapa, habilidades }), AprendizajeError);
});

test('la fecha elegida en el calendario se guarda en ese mismo día, también en México (UTC−6)', () => {
  const tz = process.env.TZ;
  process.env.TZ = 'America/Mexico_City';
  try {
    const mapa = JSON.parse(readFileSync(new URL('../config/mapa-habilidades.json', import.meta.url), 'utf8'));
    const h = mapa.habilidades[0];
    const g = usoFamiliar({ habilidad: h.id, contexto: 'casa', situacion: 'En la tienda.', apoyo: 'ninguno', fecha: '2026-11-20' }, { codigo: 'NB-001', mapa, habilidades: [h], ahora: Date.UTC(2026, 10, 21, 18) });
    const d = new Date(g.fecha);
    assert.deepEqual([d.getFullYear(), d.getMonth() + 1, d.getDate()], [2026, 11, 20]);
    // Hoy sigue siendo válido aunque falten horas para que termine el día.
    const hoy = usoFamiliar({ habilidad: h.id, contexto: 'casa', situacion: 'En la tienda.', apoyo: 'ninguno', fecha: '2026-11-21' }, { codigo: 'NB-001', mapa, habilidades: [h], ahora: Date.UTC(2026, 10, 21, 7) });
    assert.equal(new Date(hoy.fecha).getDate(), 21);
  } finally {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  }
});

test('hoyLocal da la fecha del calendario local, no la de UTC', async () => {
  const { hoyLocal } = await import('../src/fecha-local.js');
  const tz = process.env.TZ;
  process.env.TZ = 'America/Mexico_City';
  try {
    // 20 de noviembre, 20:30 en México = 21 de noviembre, 02:30 UTC.
    assert.equal(hoyLocal(new Date(Date.UTC(2026, 10, 21, 2, 30))), '2026-11-20');
  } finally {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  }
});
