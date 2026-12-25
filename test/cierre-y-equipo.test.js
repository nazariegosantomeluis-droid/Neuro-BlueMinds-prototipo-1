// v5, tarea 3: ficha del equipo dibujada y contexto al cerrar una sesión con niño.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fichaDispositivo, fichaVisualHTML, gruposDeFicha } from '../src/ficha-dispositivo.js';
import { contextoSesionHTML, enlazarContextoSesion, textoRespondidas } from '../src/contexto-sesion.js';
import * as A from '../src/inteligencia/almacen-aprendizaje.js';

const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const E = { fecha: '2026-12-24', version: '0.1.0', modelo: 'SM-X210', sistema: '14', ua: 'UA', pantalla: { ancho: 800, alto: 1280 }, escala: 1.5, ventana: { ancho: 1280, alto: 720 }, orientacion: 'horizontal', cmPx: 50, calibrada: true, aptitud: { apta: true, clasificacion: { clase: 'tableta', diagonalPulgadas: 11 }, calibracion: { estado: 'valida' } }, manual: { modelo: 'Tab A9+ <b>' }, tactil: true, idioma: 'es-MX' };

test('la ficha dibujada y el texto que se copia llevan exactamente los mismos datos', () => {
  const texto = fichaDispositivo(E).split('\n');
  const dibujados = gruposDeFicha(E).flatMap((g) => g.datos.map(([k, v]) => `- ${k}: ${v}`));
  assert.deepEqual([...dibujados].sort(), [...texto].sort());
  assert.ok(gruposDeFicha(E).every((g) => g.datos.length >= 3));
});

test('los centímetros solo se dibujan con la pantalla calibrada, y lo escrito a mano va escapado', () => {
  const si = fichaVisualHTML(E);
  assert.match(si, /Ventana de 25,6 cm por 14,4 cm, con la calibración de este equipo/);
  assert.match(si, /Tab A9\+ &lt;b&gt;/);
  assert.match(si, /data-tono="ok">Pantalla del niño: disponible/);
  const no = fichaVisualHTML({ ...E, calibrada: false, aptitud: { apta: false, clasificacion: { clase: 'desconocido' }, calibracion: { estado: 'sin_calibrar' } } });
  assert.match(no, /Ventana de 1280 px por 720 px, sin calibrar/);
  assert.doesNotMatch(no.match(/<svg[\s\S]*?<\/svg>/)[0], / cm/);
  assert.match(no, /data-tono="bloqueo">Pantalla del niño: bloqueada/);
  assert.match(no, /href="#calibracion"/);
});

// Zona mínima con los controles que usa enlazarContextoSesion.
function zona() {
  const el = (x = {}) => ({ dataset: {}, textContent: '', hidden: true, oyentes: {}, addEventListener(t, f) { this.oyentes[t] = f; }, focus() { this.enfocado = true; }, ...x });
  const partes = { '[data-contexto-estado]': el(), '[data-contexto-cuenta]': el(), '[data-contexto-borrar]': el() };
  const radios = ['lugar', 'ruido'].map((k, i) => el({ name: `cx-${k}`, value: i ? 'alto' : 'casa', checked: false }));
  const z = { querySelector: (s) => partes[s], querySelectorAll: () => radios };
  return { root: { querySelector: () => z }, partes, radios };
}

test('contexto: cuenta lo respondido, guarda al elegir y se puede deshacer', () => {
  const m = new Map();
  const storage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const { root, partes, radios } = zona();
  enlazarContextoSesion(root, (campos) => A.guardarContextoSesion(storage, { codigo: 'N1', sesion: 'S-1', ...campos }));
  radios[0].checked = true;
  radios[0].oyentes.change();
  assert.equal(partes['[data-contexto-cuenta]'].textContent, '1 de 4 respondidas');
  assert.equal(partes['[data-contexto-borrar]'].hidden, false);
  radios[1].oyentes.change();
  assert.equal(partes['[data-contexto-cuenta]'].textContent, '2 de 4 respondidas');
  partes['[data-contexto-borrar]'].oyentes.click();
  assert.equal(partes['[data-contexto-cuenta]'].textContent, 'opcional');
  assert.ok(radios.every((r) => !r.checked) && radios[0].enfocado);
  const c = A.contextosDeSesion(A.leerTodo(storage, 'N1').registros).get('S-1');
  assert.deepEqual([c.lugar, c.ruido, c.momento, c.cambiosRutina], [null, null, null, null]);
});

test('contexto: si no se guarda, lo dice y no borra lo que está marcado', () => {
  const { root, partes, radios } = zona();
  enlazarContextoSesion(root, () => { throw new Error('sin espacio'); });
  radios[0].checked = true;
  partes['[data-contexto-borrar]'].oyentes.click();
  assert.match(partes['[data-contexto-estado]'].textContent, /No se guardó: sin espacio/);
  assert.equal(radios[0].checked, true);
});

test('contexto: sigue siendo opcional y no entra en los registros obligatorios', () => {
  assert.equal(textoRespondidas(0), 'opcional');
  assert.match(contextoSesionHTML(), /data-contexto-borrar hidden/);
  assert.match(contextoSesionHTML({ lugar: 'casa', ruido: 'alto' }), /2 de 4 respondidas/);
  assert.doesNotMatch(leer('src/registros-terapeuta.js'), /contexto_sesion|cx-lugar/);
});
