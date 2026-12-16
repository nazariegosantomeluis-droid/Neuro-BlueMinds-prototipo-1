// Lote L4: ruta de cada niño (reglas deterministas) y su dibujo accesible.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaDelNino, MINIMO_EVOLUCION } from '../src/ruta-nino.js';
import { rutaHTML, rutasHTML, actividadesFranjaHTML, centroHTML } from '../src/inicio-centro.js';

const ses = (n, extra = {}) => Array.from({ length: n }, (_, k) => ({ codigo_nino: 'A-07', sesion_id: `s${k}`, registros_completos: 'true', ...extra }));

test('cada paso se cumple con su regla, y el actual es el primero sin hacer', () => {
  const vacio = rutaDelNino({ codigo: 'A-07' });
  assert.equal(vacio.actual, 'plan');
  assert.deepEqual(vacio.siguiente, { texto: 'Definir sus objetivos', href: '#aprendizaje?nino=A-07&vista=plan' });
  const sinActividades = rutaDelNino({ codigo: 'A-07', objetivos: [{ codigo: 'A-07', estado: 'activo', actividades: [] }] });
  assert.equal(sinActividades.actual, 'actividades');
  const objetivo = [{ codigo: 'A-07', estado: 'activo', actividades: ['ACT-05'] }];
  assert.equal(rutaDelNino({ codigo: 'A-07', objetivos: objetivo }).actual, 'sesion');
  assert.equal(rutaDelNino({ codigo: 'A-07', objetivos: objetivo, sesiones: ses(1, { registros_completos: 'false' }) }).actual, 'registro');
  assert.equal(rutaDelNino({ codigo: 'A-07', objetivos: objetivo, sesiones: ses(1) }).actual, 'revision');
  const casi = rutaDelNino({ codigo: 'A-07', objetivos: objetivo, sesiones: ses(1), decisiones: [{ codigo: 'A-07' }] });
  assert.equal(casi.actual, 'evolucion');
  assert.match(casi.siguiente.texto, new RegExp(`faltan ${MINIMO_EVOLUCION - 1}`));
  const toda = rutaDelNino({ codigo: 'A-07', objetivos: objetivo, sesiones: ses(MINIMO_EVOLUCION), decisiones: [{ codigo: 'A-07' }] });
  assert.equal(toda.actual, null);
  assert.equal(toda.siguiente.href, '#aprendizaje?nino=A-07&vista=evolucion');
});

test('solo cuentan los datos de ESE niño, y un objetivo no activo no hace el plan', () => {
  const r = rutaDelNino({ codigo: 'A-07', objetivos: [{ codigo: 'B-02', estado: 'activo', actividades: ['ACT-05'] }, { codigo: 'A-07', estado: 'pausado', actividades: ['ACT-05'] }], sesiones: [{ codigo_nino: 'B-02', registros_completos: 'true' }], decisiones: [{ codigo: 'B-02' }] });
  assert.equal(r.actual, 'plan');
  assert.equal(r.pasos.find((p) => p.id === 'sesion').hecho, false);
});

test('en el modo de estudio la ruta solo tiene Inscrito, Sesión y Registro', () => {
  const r = rutaDelNino({ codigo: 'A-07', sesiones: ses(2), estudio: true });
  assert.deepEqual(r.pasos.map((p) => p.id), ['inscrito', 'sesion', 'registro']);
  assert.equal(r.actual, null);
  assert.equal(r.siguiente.href, '#inicio?ir=nueva-sesion', 'en el estudio no lleva a la evolución del motor');
});

test('el dibujo de la ruta no depende del color: texto, marca y aria-current', () => {
  const h = rutaHTML(rutaDelNino({ codigo: 'A-07', objetivos: [{ codigo: 'A-07', estado: 'activo', actividades: ['ACT-05'] }] }));
  assert.match(h, /aria-label="Ruta: paso actual, Sesión"/);
  assert.equal((h.match(/aria-current="step"/g) ?? []).length, 1);
  assert.match(h, /<span class="visualmente-oculto"> \(hecho\)<\/span>/);
  assert.equal((h.match(/data-estado="hecho"/g) ?? []).length, 3);
});

test('el Inicio muestra las rutas, la franja de las actividades y avisa que la ruta no es un orden de desarrollo', () => {
  const ruta = rutaDelNino({ codigo: 'A-07' });
  const h = centroHTML({ rutas: [{ etiqueta: 'A-07', iconoHTML: '', ruta }], totalRutas: 15, actividades: [{ id: 'ACT-18', nombre: 'Mi rutina', href: '#prototipo?actividad=ACT-18', estado: 'Prototipo' }] });
  assert.match(h, /data-rutas/);
  assert.match(h, /No es un orden de desarrollo/);
  assert.match(h, /Ver los 15/);
  assert.match(h, /data-siguiente-paso>Definir sus objetivos</);
  assert.match(h, /data-actividad-franja="ACT-18"/);
  assert.equal(rutasHTML([]), '');
  assert.equal(actividadesFranjaHTML([]), '');
});
