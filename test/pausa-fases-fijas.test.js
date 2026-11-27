// Revisión integral, PRO-02 (= INN-02): en los modos con dificultad fija la plataforma también ofrece
// la pausa ante la señal de regulación (Arquitectura 14: «Las pausas se ofrecen, pero la banda no
// cambia»; INV-7; Protocolo 8.5). La banda no cambia y no se registran propuestas de banda.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearAdaptacionDeBloque } from '../src/adaptacion-en-linea.js';
import { crearEnvolvente } from '../src/envolvente.js';
import { filas, omision } from '../tools/filas-prueba.mjs';

function enModoFijo() {
  const envolvente = crearEnvolvente({ bandas: { 'ACT-02': ['B1', 'B2', 'B3', 'B4'] }, iniciales: { 'ACT-02': 'B2' }, dificultad: 'fija', adaptacion: false });
  const registros = [];
  const a = crearAdaptacionDeBloque({
    envolvente, actividad: 'ACT-02', bandas: ['B1', 'B2', 'B3', 'B4'], estado: { sinSubir: false }, soloPausa: true,
    ensayosValidos: () => 10, usoMs: () => 60000, registrar: (r) => registros.push(r),
  });
  return { envolvente, registros, a };
}

test('modo fijo: 3 omisiones en la ventana ofrecen pausa sin cambiar la banda ni registrar propuestas', () => {
  const { envolvente, registros, a } = enModoFijo();
  const bloque = filas(10, (k) => (k <= 3 ? omision : {}));
  let res = null;
  for (let i = 1; i <= bloque.length; i++) res = a.alTerminarEnsayo(bloque.slice(0, i)) ?? res;
  assert.equal(res?.pausa, true);
  assert.equal(res.cambio, false);
  assert.equal(envolvente.estado.bandas['ACT-02'], 'B2');
  assert.equal(envolvente.estado.bloqueos.length, 0, 'sin bloqueos que avisar al terapeuta');
  assert.equal(registros.length, 0);
});

test('modo fijo sin señal: no se ofrece nada ni se registra nada', () => {
  const { registros, a } = enModoFijo();
  const bloque = filas(20);
  for (let i = 1; i <= bloque.length; i++) assert.equal(a.alTerminarEnsayo(bloque.slice(0, i)), null);
  assert.deepEqual(a.alTerminarBloque(bloque), []);
  assert.equal(registros.length, 0);
});

test('app.js crea la regla en todas las sesiones con modo de fase: adaptativa en la fase 3 y solo pausa en las demás', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /soloPausa: !adaptativo/);
});
