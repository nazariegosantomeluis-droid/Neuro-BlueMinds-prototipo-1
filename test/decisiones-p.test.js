// Decisiones P6 a P16 de la revisión integral (1 dic 2026), las que no tienen su propia prueba en
// el archivo del módulo: P11 (veto visible de la adaptación) y P15 (texto de B1 de ACT-07).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearMenu } from '../src/menu-terapeuta.js';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');
const app = leer('src/app.js');

test('P11: al terminar un bloque con un cambio de banda de la regla, se muestra y se anula con un toque', () => {
  assert.match(app, /const cambiosDelBloque = \(s\) =>\n\s+\(sesiones\.rows\(\)\.find\(\(r\) => r\.sesion_id === s\.id\)\?\.adaptacion_propuestas \?\? \[\]\)\.filter\(\(p\) => p\.bloque === s\.bloque && p\.ejecutada && p\.banda_propuesta !== p\.banda_actual\);/);
  assert.match(app, /data-cambio-banda><p>La plataforma cambió la banda de/);
  assert.match(app, /<button type="button" data-anular-cambio>Anular el cambio: volver a/);
  assert.match(app, /app\.querySelector\('\[data-anular-cambio\]'\)\?\.addEventListener\('click', \(\) => renderResumen\(anularDesdeResumen\(s, ficha\)\)\);/);
  // La orden es la misma que la del menú: queda registrada y pasa por la envolvente.
  assert.match(app, /const res = menu\.tocar\('anular'\);/);
  assert.match(app, /if \(env && !res\.orden\.bloqueada\) env\.terapeuta\(\{ \.\.\.res\.orden, ensayosValidos: validos \}\);/);
  const config = { modos: { fase3: { dificultad: 'adaptativa' } } };
  const menu = crearMenu({ modo: 'fase3', config, actividad: 'ACT-02', banda: 'B3', adaptacion: true, cambios: [{ actividad: 'ACT-02', de: 'B2', a: 'B3' }] });
  const r = menu.tocar('anular');
  assert.equal(r.orden.accion, 'anular_cambio_banda');
  assert.equal(menu.estado.banda, 'B2');
  assert.equal(menu.estado.toques, 1, 'un toque');
});

test('P15: la ficha de ACT-07 dice que la regla de B1 alterna entre sesiones; la versión subió', () => {
  const f = JSON.parse(leer('fichas/ACT-07.json'));
  const b1 = f.bandas.find((b) => b.id === 'B1');
  assert.match(b1.descripcion, /alternando entre sesiones/);
  assert.doesNotMatch(JSON.stringify(f), /sorteada al iniciar/);
  assert.equal(f.version, '0.3.0');
  assert.equal(JSON.parse(leer('fichas/huellas.json'))['ACT-07.json'].version, '0.3.0');
});
