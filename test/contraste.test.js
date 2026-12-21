// Contraste de los tokens de color (etapa 3, lote L1; docs/propuesta/propuesta.md, B.1 y C.1).
// Lee los valores de src/styles.css y src/diseno/sistema.css, en tema claro y oscuro, y comprueba cada
// par contra su mínimo de WCAG 2.2: 4.5 a 1 para texto (1.4.3) y 3 a 1 para bordes de controles y
// el anillo de foco (1.4.11). Si un cambio de color baja de su mínimo, esta prueba falla.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');

// Primer bloque «:root { … }» del texto dado (sin anidar).
function bloqueRoot(css) {
  const i = css.indexOf(':root {');
  assert.ok(i >= 0, 'falta :root');
  return css.slice(i, css.indexOf('\n}', i));
}
// El :root del @media (prefers-color-scheme: dark) que va justo después del :root principal.
function bloqueOscuro(css) {
  const i = css.indexOf('@media (prefers-color-scheme: dark) {\n  :root {');
  assert.ok(i >= 0, 'falta el tema oscuro');
  return css.slice(i, css.indexOf('\n  }', i));
}
function tokens(bloque) {
  const t = {};
  for (const m of bloque.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)) t[m[1]] = m[2].toLowerCase();
  return t;
}
function luminancia(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contraste(a, b) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

const estilos = leer('src/styles.css');
const sistema = leer('src/diseno/sistema.css');
const claro = { ...tokens(bloqueRoot(estilos)), ...tokens(bloqueRoot(sistema)) };
const oscuro = { ...claro, ...tokens(bloqueOscuro(estilos)), ...tokens(bloqueOscuro(sistema)) };

// [primer plano, fondo, mínimo]
const PARES = [
  ['texto', 'fondo', 4.5],
  ['texto', 'tarjeta', 4.5],
  ['suave', 'fondo', 4.5],
  ['suave', 'tarjeta', 4.5],
  ['acento', 'tarjeta', 4.5],
  ['acento', 'fondo', 4.5],
  ['acento-texto', 'acento', 4.5],
  ['acento', 'acento-suave', 4.5],
  ['problema', 'tarjeta', 4.5],
  ['nb-atencion', 'tarjeta', 4.5],
  ['nb-dato', 'tarjeta', 4.5],
  ['borde-campo', 'tarjeta', 3],
  ['borde-campo', 'fondo', 3],
  // Rediseño R1: el espacio de la familia (acento propio sobre su fondo, sus tarjetas y su tono suave).
  ['fam-acento', 'tarjeta', 4.5],
  ['fam-acento', 'fam-fondo', 4.5],
  ['fam-acento', 'fam-suave', 4.5],
  ['acento-texto', 'fam-acento', 4.5],
  ['texto', 'fam-fondo', 4.5],
  ['suave', 'fam-fondo', 4.5],
  ['suave', 'fam-suave', 4.5],
];

for (const [nombre, t] of [['claro', claro], ['oscuro', oscuro]]) {
  test(`contraste de los tokens en tema ${nombre} (WCAG 1.4.3 y 1.4.11)`, () => {
    for (const [a, b, min] of PARES) {
      assert.ok(t[a] && t[b], `faltan --${a} o --${b} en tema ${nombre}`);
      const r = contraste(t[a], t[b]);
      assert.ok(r >= min, `--${a} sobre --${b} en tema ${nombre}: ${r.toFixed(2)} a 1, mínimo ${min}`);
    }
  });
}

test('la pantalla del niño conserva sus colores neutros (no toma la paleta del adulto)', () => {
  // Valores de antes del rediseño: el fondo neutro y las opciones blancas son parte de la medición.
  assert.equal(claro['fondo-nino'], '#ecebe6');
  assert.equal(claro['opcion-fondo'], '#ffffff');
  assert.equal(oscuro['fondo-nino'], '#1e2023');
  assert.equal(oscuro['opcion-fondo'], '#e4e4e1');
});

test('el texto del adulto usa Atkinson Hyperlegible, servida desde el repositorio', () => {
  assert.match(estilos, /--fuente-texto: 'Atkinson Hyperlegible'/);
  assert.match(estilos, /url\('\.\.\/assets\/fonts\/atkinson-hyperlegible-latin-400-normal\.woff2'\)/);
  assert.match(estilos, /url\('\.\.\/assets\/fonts\/atkinson-hyperlegible-latin-700-normal\.woff2'\)/);
});
