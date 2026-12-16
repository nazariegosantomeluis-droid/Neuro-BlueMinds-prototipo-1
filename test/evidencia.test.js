// F4 · Nivel de evidencia de cada regla.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVIDENCIA_REGLA, NIVELES_EVIDENCIA, evidenciaDe, ESTADO_CLASIFICACION } from '../src/inteligencia/evidencia.js';
import { REGLAS_RECOMENDACION } from '../src/inteligencia/recomendador.js';
import { recomendacionHTML } from '../src/inteligencia/aprendizaje-pantalla.js';

test('cada regla de recomendación tiene su nivel, y ninguno dice «validado con niños»', () => {
  for (const id of Object.keys(REGLAS_RECOMENDACION)) assert.ok(EVIDENCIA_REGLA[id], `${id} sin nivel`);
  for (const n of Object.values(NIVELES_EVIDENCIA)) assert.doesNotMatch(`${n.nombre} ${n.detalle}`, /validad[oa] con niños/i);
  assert.match(ESTADO_CLASIFICACION, /pendiente de confirmar por los especialistas/);
});

test('solo las prácticas de la lista de Hume et al. (2021) se marcan como basadas en evidencia', () => {
  const pbe = Object.entries(EVIDENCIA_REGLA).filter(([, v]) => v === 'pbe').map(([k]) => k).sort();
  assert.deepEqual(pbe, ['REC-03', 'REC-05'], 'apoyo y su desvanecimiento (prompting)');
  assert.equal(evidenciaDe('REC-08').id, 'general', 'práctica distribuida: evidencia en otras poblaciones');
  assert.equal(evidenciaDe('REC-04').id, 'propuesta');
  assert.equal(evidenciaDe('NO-EXISTE').id, 'propuesta', 'lo desconocido nunca sube de nivel');
  assert.match(evidenciaDe('REC-05').umbrales, /umbrales .* sin validar/);
});

test('la ficha muestra el nivel con símbolos y texto, y el aviso de los umbrales', () => {
  const r = { id: 'R-x', tipo: 'apoyo', regla: 'REC-05', version: 't', que: 'Desvanecer', porque: 'p', datos: [], incertidumbre: { nivel: 'media', detalle: '' }, esperado: 'e', evaluacion: { criterio: 'c' }, modelos: ['MOD-20'] };
  const h = recomendacionHTML(r);
  assert.match(h, /data-evidencia="pbe"><span aria-hidden="true">◆◆◆<\/span> Práctica basada en evidencia en autismo/);
  assert.match(h, /data-nivel-evidencia="pbe"/);
  assert.match(h, /Los umbrales que disparan esta regla son propuestas sin validar con niños\./);
});
