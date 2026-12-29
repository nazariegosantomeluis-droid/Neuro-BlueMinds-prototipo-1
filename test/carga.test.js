// Lote L2: pantalla de carga y preparación sin conexión con avance real.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { textoPreparacion, mostrarPreparacion } from '../src/carga.js';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');

// Ejecuta sw.js en un contexto aislado con caché, red y ventanas simuladas, y dispara «install».
async function instalar({ archivos, fallaEn = null }) {
  const guardados = [];
  const mensajes = [];
  let saltoEspera = 0;
  const oyentes = {};
  const self = {
    addEventListener: (tipo, f) => { oyentes[tipo] = f; },
    clients: { matchAll: async () => [{ postMessage: (m) => mensajes.push(m) }], claim: async () => {} },
    skipWaiting: async () => { saltoEspera += 1; },
    location: { origin: 'https://autipal.local' },
  };
  const caches = {
    open: async () => ({
      addAll: async (lote) => {
        if (fallaEn !== null && lote.includes(fallaEn)) throw new Error('red caída');
        guardados.push(...lote);
      },
    }),
    keys: async () => [],
  };
  const fetch = async () => ({ json: async () => ({ archivos }) });
  vm.runInNewContext(leer('sw.js'), { self, caches, fetch, Response, setTimeout, URL, Promise });
  let espera;
  oyentes.install({ waitUntil: (p) => { espera = p; } });
  let error = null;
  try { await espera; } catch (e) { error = e; }
  return { guardados, mensajes, saltoEspera, error };
}

test('el service worker guarda TODOS los archivos, avisa el avance real y solo entonces se activa', async () => {
  const archivos = Array.from({ length: 61 }, (_, k) => `f${k}.js`);
  const r = await instalar({ archivos });
  assert.equal(r.error, null);
  assert.deepEqual([...r.guardados], archivos);
  const progreso = r.mensajes.filter((m) => m.tipo === 'sw-progreso');
  assert.deepEqual(progreso.map((m) => m.guardados), [25, 50, 61]);
  assert.ok(progreso.every((m) => m.total === 61));
  assert.equal(r.mensajes.at(-1).tipo, 'sw-listo');
  assert.equal(r.mensajes.at(-1).total, 61);
  assert.equal(r.saltoEspera, 1);
});

test('si falla un archivo, la instalación falla entera: no se anuncia «listo» ni se activa', async () => {
  const archivos = Array.from({ length: 61 }, (_, k) => `f${k}.js`);
  const r = await instalar({ archivos, fallaEn: 'f30.js' });
  assert.ok(r.error);
  assert.equal(r.saltoEspera, 0);
  assert.ok(!r.mensajes.some((m) => m.tipo === 'sw-listo'));
});

test('el aviso de preparación muestra solo el avance que llega, nunca uno inventado', () => {
  assert.equal(textoPreparacion({ tipo: 'sw-progreso', guardados: 120, total: 491 }), 'Preparando el uso sin conexión: 120 de 491 archivos.');
  assert.match(textoPreparacion({ tipo: 'sw-listo', total: 491 }), /ya funciona sin conexión/);
  assert.equal(textoPreparacion({ tipo: 'otro' }), null);
  assert.equal(textoPreparacion({ tipo: 'sw-progreso', guardados: 'x', total: 10 }), null);
  const el = { hidden: true, dataset: {}, innerHTML: '' };
  assert.equal(mostrarPreparacion(el, { tipo: 'sw-progreso', guardados: 50, total: 100 }), true);
  assert.equal(el.hidden, false);
  assert.match(el.innerHTML, /<progress max="100" value="50"/);
  assert.match(el.innerHTML, /<span aria-live="off" data-cuenta>50 de 100 archivos<\/span>/, 'la cuenta no se anuncia en cada lote');
  // Una segunda actualización solo cambia los números (no se vuelve a anunciar la frase).
  const cuenta = { textContent: '' };
  const barra = { max: 0, value: 0 };
  const el2 = { hidden: true, dataset: { estado: 'preparando' }, innerHTML: 'sin tocar', querySelector: (s) => (s === 'progress' ? barra : cuenta) };
  mostrarPreparacion(el2, { tipo: 'sw-progreso', guardados: 75, total: 100 });
  assert.equal(el2.innerHTML, 'sin tocar');
  assert.equal(cuenta.textContent, '75 de 100 archivos');
  assert.equal(barra.value, 75);
  let ocultar = null;
  mostrarPreparacion(el, { tipo: 'sw-listo', total: 100 }, { reloj: (f) => { ocultar = f; } });
  assert.equal(el.dataset.estado, 'listo');
  ocultar();
  assert.equal(el.hidden, true);
  assert.equal(mostrarPreparacion(el, null), false);
});

test('la pantalla de carga es estática, accesible y sin scripts en línea', () => {
  const html = leer('index.html');
  assert.match(html, /<div class="carga-inicial" role="status" aria-live="polite" data-carga-inicial>/);
  assert.match(html, /No es una herramienta diagnóstica\./);
  // v7: el fondo es siempre tinta, así que el logo va siempre en blanco, en claro y en oscuro.
  assert.match(html, /data-carga-nombre src="assets\/marca\/logotipo-invertido\.svg" alt="AutiPal"/);
  assert.match(html, /<div class="estado-sin-conexion" id="estado-sin-conexion" role="status" aria-live="polite" hidden><\/div>/);
  assert.doesNotMatch(html.replace(/<script type="module" src="src\/app\.js"><\/script>/, ''), /<script/, 'sin scripts en línea (CSP)');
  const css = leer('src/styles.css');
  // Quieta: ni animación ni transición; se reemplaza una sola vez (RNF-05).
  const bloque = css.match(/\.carga-inicial \{([^}]*)\}/)[1];
  assert.doesNotMatch(bloque, /animation|transition|visibility: hidden/);
  assert.match(css, /body:has\(\.nino\) \.estado-sin-conexion/);
  assert.match(css, /\.estado-sin-conexion\[hidden\] \{\s*display: none;/, 'oculto de verdad cuando no hay nada que decir');
  assert.match(leer('src/app.js'), /navigator\.serviceWorker\.addEventListener\('message', \(e\) => mostrarPreparacion\(document\.getElementById\('estado-sin-conexion'\), e\.data\)\);/);
});
