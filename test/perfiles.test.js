// Lote L3: perfiles de terapeuta y de familia, y rutas protegidas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearAlmacen, memoriaIDB, ROLES } from '../src/almacen.js';
import { PERFILES, RUTAS_FAMILIA, rutaPermitida, puedeAbrirPantallaNino, personasDelPerfil, participacion, perfilDeRol } from '../src/perfiles.js';
import { familiaHTML } from '../src/familia-pantalla.js';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');
const R = { iteraciones: 1000 };
const nuevo = async () => {
  const a = crearAlmacen({ db: memoriaIDB(), claves: ['neuro-blueminds.registro'] });
  await a.crearPin('11112222', { ...R, nombre: 'Luis' });
  await a.listo();
  return a;
};

test('el rol familia existe y exige el código de UN niño', async () => {
  assert.deepEqual(ROLES, ['administrador', 'terapeuta', 'familia']);
  const a = await nuevo();
  await assert.rejects(a.agregarPersona({ nombre: 'Mamá de A', rol: 'familia', pin: '55556666' }, { ...R, pinAdministrador: '11112222' }), /Elige el niño de esta familia/);
  const f = await a.agregarPersona({ nombre: 'Mamá de A', rol: 'familia', pin: '55556666', codigo: 'A-07' }, { ...R, pinAdministrador: '11112222' });
  assert.equal(f.rol, 'familia');
  assert.equal(f.codigo, 'A-07');
  const t = await a.agregarPersona({ nombre: 'Ana', rol: 'terapeuta', pin: '33334444', codigo: 'A-07' }, { ...R, pinAdministrador: '11112222' });
  assert.equal(t.codigo, undefined, 'solo la familia lleva código');
  // Al abrir con su PIN, la persona de familia conserva su código (y no es administradora).
  await a.bloquear();
  assert.equal(await a.desbloquear('55556666', { personaId: f.id }), true);
  assert.equal(a.persona.rol, 'familia');
  assert.equal(a.persona.codigo, 'A-07');
  await assert.rejects(a.agregarPersona({ nombre: 'X', pin: '12345678' }, { ...R, pinAdministrador: '55556666' }), /Solo un administrador/);
});

test('un PIN nuevo para la familia conserva su niño', async () => {
  const a = await nuevo();
  const f = await a.agregarPersona({ nombre: 'Papá de B', rol: 'familia', pin: '55556666', codigo: 'B-02' }, { ...R, pinAdministrador: '11112222' });
  await a.restablecerPin(f.id, { ...R, pinAdministrador: '11112222', pin: '77778888' });
  const p = (await a.personas()).find((x) => x.id === f.id);
  assert.equal(p.codigo, 'B-02');
});

test('rutas: la familia solo abre su espacio y los créditos; el terapeuta, todo', () => {
  const familia = { rol: 'familia', codigo: 'A-07' };
  for (const r of ['inicio', 'ninos', 'sesiones', 'galeria', 'modelos', 'panel', 'aprendizaje', 'ajustes', 'calibracion', 'pausa', 'biblioteca', 'prototipo', 'clinico', 'revision']) assert.equal(rutaPermitida(familia, r), false, r);
  for (const r of RUTAS_FAMILIA) assert.equal(rutaPermitida(familia, r), true, r);
  for (const rol of ['administrador', 'terapeuta']) for (const r of ['inicio', 'ninos', 'modelos', 'ajustes']) assert.equal(rutaPermitida({ rol }, r), true, `${rol} ${r}`);
  assert.equal(rutaPermitida(null, 'inicio'), true, 'sin persona decide el bloqueo por PIN');
});

test('la pantalla del niño solo la abre el profesional', () => {
  assert.equal(puedeAbrirPantallaNino({ rol: 'terapeuta' }), true);
  assert.equal(puedeAbrirPantallaNino({ rol: 'administrador' }), true);
  assert.equal(puedeAbrirPantallaNino({ rol: 'familia' }), false);
  assert.equal(puedeAbrirPantallaNino(null), false);
});

test('perfiles de entrada: cada uno con sus roles', () => {
  assert.deepEqual([...PERFILES.terapeuta.roles], ['administrador', 'terapeuta']);
  assert.deepEqual([...PERFILES.familia.roles], ['familia']);
  const personas = [{ id: 1, rol: 'administrador' }, { id: 2, rol: 'terapeuta' }, { id: 3, rol: 'familia' }];
  assert.deepEqual(personasDelPerfil(personas, 'terapeuta').map((p) => p.id), [1, 2]);
  assert.deepEqual(personasDelPerfil(personas, 'familia').map((p) => p.id), [3]);
  assert.equal(perfilDeRol('familia'), 'familia');
  assert.equal(perfilDeRol('administrador'), 'terapeuta');
});

test('participación: solo hechos registrados de SU niño, sin desempeño', () => {
  const sesiones = [
    { sesion_id: 's1', codigo_nino: 'A-07', inicio: '2026-12-01T10:00:00Z', duracion_uso_ms: 600000, ensayos: 30, terminada_antes: 'false' },
    { sesion_id: 's2', codigo_nino: 'B-02', inicio: '2026-12-02T10:00:00Z', duracion_uso_ms: 300000, ensayos: 10 },
    { sesion_id: 's3', codigo_nino: 'A-07', inicio: '2026-12-05T10:00:00Z', duracion_uso_ms: 240000, ensayos: 12, terminada_antes: 'true' },
  ];
  const p = participacion(sesiones, 'A-07');
  assert.deepEqual(p.map((x) => x.sesion), ['s3', 's1']);
  assert.deepEqual(p[0], { sesion: 's3', fecha: '2026-12-05T10:00:00Z', minutos: 4, ensayos: 12, terminoAntes: true });
  const html = familiaHTML({ persona: { rol: 'familia', codigo: 'A-07' }, nino: { codigo: 'A-07', icono: '' }, sesiones, estudio: true });
  assert.match(html, /data-familia-estudio/);
  assert.doesNotMatch(html, /B-02/, 'nunca otro niño');
  assert.doesNotMatch(html, /precisi|acierto|banda|recomend|modelo/i, 'sin desempeño en el estudio');
  assert.match(html, /no es una evaluación ni un diagnóstico/);
  assert.match(familiaHTML({ persona: { rol: 'familia', codigo: null }, nino: null, sesiones }), /no está ligado a ningún niño/);
});

test('app.js aplica la guarda en el enrutador, en la pantalla del niño y lo audita', () => {
  const app = leer('src/app.js');
  assert.match(app, /if \(almacen\.desbloqueado && !rutaPermitida\(almacen\.persona, ruta\)\) \{\s*auditar\('ruta_denegada'/);
  // La guarda va antes de cualquier pantalla (también de las que no piden PIN).
  assert.ok(app.indexOf('rutaPermitida(almacen.persona, ruta)') < app.indexOf("if (ruta === 'galeria'"));
  assert.match(app, /function pantallaNinoBloqueada\(\) \{\s*\/\/[^\n]*\n\s*if \(almacen\.desbloqueado && almacen\.persona && !puedeAbrirPantallaNino\(almacen\.persona\)\)/);
  // La entrada pregunta por el perfil.
  assert.match(leer('src/bloqueo.js'), /<legend>¿Quién usa la tableta\?<\/legend>/);
});

test('el espacio de la familia no muestra el interruptor del modo experto', () => {
  const html = familiaHTML({ persona: { rol: 'familia', codigo: 'A-07' }, nino: { codigo: 'A-07' }, sesiones: [] });
  assert.doesNotMatch(html, /Modo experto/);
});
