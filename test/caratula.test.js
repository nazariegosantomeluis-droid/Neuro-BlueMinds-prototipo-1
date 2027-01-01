// v7: «Campo y carátula» (docs/design/redesign/v7-caratula.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { caratulaHTML, COMO_LEER_CARATULA, conteoDe, enlazarSerie, marcasDe, MAXIMO_SERIE, RADIO, serieHTML, textoConteo, TOPE_MS, trazosDe } from '../src/caratula.js';
import { COLORES } from '../src/ninos.js';
import { wilson } from '../src/indicadores/estadistica.js';
import { viajeros } from '../src/diseno/movimiento.js';
import { navHTML } from '../src/paginas.js';
import { centroHTML } from '../src/inicio-centro.js';
import { catalogoEducativoHTML, elegirActividad } from '../src/catalogo-educativo.js';
import { ayudaHTML } from '../src/ayuda.js';
import { rutaVistaHTML } from '../src/perfil-nino.js';
import { rutaDelNino } from '../src/ruta-nino.js';
import { familiaHTML } from '../src/familia-pantalla.js';

const leer = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const css = leer('src/diseno/caratula.css').replace(/\/\*[\s\S]*?\*\//g, '');
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const ensayo = (o = {}) => ({ actividad: 'ACT-02', acierto: true, opcion_elegida: 'a', omision: false, tr_bruto_ms: 1500, ...o });
const radios = (d) => [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Math.hypot(m[1], m[2]), Math.hypot(m[3], m[4])]);

test('una marca por ensayo que cuenta: acierto, otra respuesta o sin respuesta, con los filtros de los indicadores', () => {
  const m = marcasDe([ensayo(), ensayo({ acierto: false }), ensayo({ omision: true, opcion_elegida: null, tr_bruto_ms: null }), ensayo({ interrumpido: true }), ensayo({ fallo_tecnico: true })]);
  assert.deepEqual(m.map((x) => x.tipo), ['acierto', 'otra', 'sin'], 'lo interrumpido no se dibuja');
  assert.equal(m[2].ms, null, 'sin respuesta no hay tiempo');
  assert.deepEqual(conteoDe([ensayo(), ensayo({ acierto: false }), ensayo({ omision: true })]), { aciertos: 1, respuestas: 2, ensayos: 3 });
  assert.equal(textoConteo({ aciertos: 1, respuestas: 2 }), '1 acierto en 2 respuestas');
});

test('el largo es el tiempo, la forma dice la respuesta y nada depende solo del color', () => {
  const t = trazosDe(marcasDe([ensayo({ tr_bruto_ms: 600 }), ensayo({ tr_bruto_ms: 2400 }), ensayo({ tr_bruto_ms: 99999 })]));
  const [corta, larga, tope] = radios(t.acierto);
  assert.ok(corta[1] < larga[1] && larga[1] < tope[1]);
  assert.ok(Math.abs(tope[1] - RADIO.fuera) < 0.2, `a ${TOPE_MS} ms o más, la marca llega al borde`);
  assert.equal(radios(trazosDe(marcasDe([ensayo({ acierto: false })])).otra).length, 2, 'otra respuesta: la marca va partida');
  const sin = radios(trazosDe(marcasDe([ensayo({ omision: true })])).sin)[0];
  assert.ok(sin[1] - sin[0] < 15, 'sin respuesta: una marca corta');
});

test('entre actividades queda un hueco y ninguna sesión llena o vacía un aro', () => {
  const ang = (d) => [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)L/g)].map((m) => Math.atan2(m[2], m[1]));
  const paso = (a, b) => ((b - a + 4 * Math.PI) % (2 * Math.PI));
  const dos = ang(trazosDe(marcasDe([...Array(10).fill(ensayo()), ...Array(10).fill(ensayo({ actividad: 'ACT-07' }))])).acierto);
  assert.ok(paso(dos[9], dos[10]) > 2 * paso(dos[8], dos[9]));
  assert.equal(radios(trazosDe([]).vacia).length, 60, 'sin ensayos, una carátula vacía');
});

test('neutra (estudio y R16): todas las marcas son iguales y no dicen qué contestó', () => {
  const m = marcasDe([ensayo(), ensayo({ acierto: false, tr_bruto_ms: 200 }), ensayo({ omision: true })]);
  const t = trazosDe(m, { neutra: true });
  assert.equal(t.acierto + t.otra + t.sin, '');
  assert.equal(new Set(radios(t.neutra).map((r) => r[1].toFixed(0))).size, 1);
  assert.equal(radios(t.neutra).length, 3);
  const app = leer('src/app.js');
  assert.match(app, /const resultadosVisibles = \(sesion\) => !enEstudio\(\) && muestraIndicadores\(sesion\?\.modo_fase, state\.sesion\);/);
  assert.match(app, /neutra: x \? !resultadosVisibles\(x\.sesion\) : false/);
  assert.match(app, /const conteos = historia\.filter\(\(x\) => resultadosVisibles\(x\.sesion\)\)/, 'la gráfica tampoco los muestra');
});

test('la carátula se describe con texto o se marca como decorativa', () => {
  assert.match(caratulaHTML({ marcas: [], etiqueta: 'Sesión 1: 3 <b>' }), /role="img" aria-label="Sesión 1: 3 &lt;b&gt;"/);
  assert.match(caratulaHTML(), /aria-hidden="true"/);
});

test('aciertos por sesión: el punto y el margen salen de los conteos, con el Wilson que ya existía', () => {
  const s = (k, a, n) => ({ id: `S${k}`, numero: k, aciertos: a, respuestas: n });
  const h = serieHTML([s(1, 8, 10), s(2, 0, 0), s(3, 9, 10)], { actual: 'S3' });
  assert.equal((h.match(/data-ver-caratula/g) ?? []).length, 2, 'sin respuestas no hay punto');
  const [a, b] = wilson(8, 10);
  assert.ok(h.includes(`--p:80.0;--a:${(100 * a).toFixed(1)};--b:${(100 * b).toFixed(1)}`));
  assert.match(h, /data-ver-caratula="S3" aria-pressed="true" aria-label="Sesión 3: 9 aciertos en 10 respuestas"/);
  assert.equal(serieHTML([]), '');
  assert.equal((serieHTML(Array.from({ length: 30 }, (_, k) => s(k, 1, 2))).match(/<li>/g) ?? []).length, MAXIMO_SERIE);
});

test('tocar una sesión cambia la carátula, su texto y el enlace para abrirla', () => {
  const nodo = (o) => ({ dataset: {}, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(_, f) { this.f = f; }, ...o });
  const [b1, b2] = ['A', 'B'].map((id) => nodo({ dataset: { verCaratula: id } }));
  const pie = {}, abrir = {}, cara = {};
  let girado = 0;
  const raiz = { querySelector: (s) => ({ '[data-caratula-pie]': pie, '[data-abrir-sesion]': abrir, '[data-caratula]': cara })[s] ?? 'g', querySelectorAll: () => [b1, b2] };
  enlazarSerie(raiz, { caratulas: new Map([['B', { html: '<x>', pie: 'Sesión 2: 60 ensayos', nombre: 'sesión 2' }]]), girar: () => (girado += 1) });
  b2.f();
  assert.equal(cara.outerHTML, '<x>');
  assert.equal(pie.textContent, 'Sesión 2: 60 ensayos');
  assert.equal(abrir.href, '#sesiones?sesion=B');
  assert.equal(abrir.textContent, 'Abrir la sesión 2');
  assert.deepEqual([b1.attrs['aria-pressed'], b2.attrs['aria-pressed'], girado], ['false', 'true', 1]);
  b1.f(); // una sesión sin carátula no rompe nada
  assert.equal(girado, 1);
});

test('cada color de niño tiene su campo: blanco encima 7 a 1 o más y su figura 3 a 1 o más', () => {
  const de = (id) => css.match(new RegExp(`\\[data-color-nino='${id}'\\],[^{]*\\{\\s*--campo: (#[0-9a-f]{6});\\s*--campo-vivo: (#[0-9a-f]{6});`)).slice(1);
  const otra = css.match(/--campo-otra: (#[0-9a-f]{6})/)[1];
  const campos = COLORES.map((c) => {
    const [hondo, vivo] = de(c.id);
    assert.ok(contraste('#ffffff', hondo) >= 7, `${c.id} ${hondo}`);
    assert.ok(contraste(vivo, hondo) >= 3, `figura ${c.id}`);
    assert.ok(contraste(otra, hondo) >= 4.5, `marca ámbar en ${c.id}`);
    return hondo;
  });
  assert.equal(new Set(campos).size, 7);
  assert.ok(contraste('#ffffff', css.match(/--campo-tinta: (#[0-9a-f]{6})/)[1]) >= 7);
});

test('caratula.css: solo el espacio del adulto, sin @keyframes, tiempos de 150 a 450 ms y colores en tokens', () => {
  assert.doesNotMatch(css, /\.(nino|stage|estimulo|opcion|muestra)(?![\w-])/);
  assert.doesNotMatch(css, /--(cm|objetivo|opcion)\s*:/);
  assert.doesNotMatch(css, /@keyframes|infinite/);
  for (const [d, n, u] of css.matchAll(/(\d*\.?\d+)(ms|s)\b/g)) {
    const ms = Number(n) * (u === 's' ? 1000 : 1);
    assert.ok(ms >= 150 && ms <= 450, d);
  }
  for (const t of css.match(/transition:[^;]+;/g) ?? []) assert.match(t, /var\(--nb-(rapido|medio|lento)\)/, t);
  const sueltos = [...css.matchAll(/^\s*(?!--)([\w-]+):[^;]*(#[0-9a-f]{3,8})/gim)].map((m) => m[2].toLowerCase());
  assert.deepEqual([...new Set(sueltos)].filter((c) => c !== '#ffffff'), []);
  for (const f of css.match(/font-size: [^;]+;/g).filter((x) => /rem/.test(x))) assert.match(f, /--escala|: 2\.25rem/, f);
  assert.match(leer('sw-archivos.json'), /src\/diseno\/caratula\.css[\s\S]*src\/caratula\.js|src\/caratula\.js[\s\S]*src\/diseno\/caratula\.css/, 'disponible sin conexión');
});

test('la letra nueva es solo del adulto: la pantalla del niño y sus muestras conservan la suya', () => {
  assert.match(css, /\.adulto \{\s*--fuente-texto: 'Atkinson Hyperlegible Next'/);
  assert.match(css, /\.adulto :is\(\.previa,[^{]*\{\s*--fuente-texto: 'Atkinson Hyperlegible', -apple/);
  assert.doesNotMatch(leer('src/styles.css'), /Hyperlegible Next/);
  const lic = leer('items/licencias.csv');
  assert.match(lic, /atkinson-hyperlegible-next-latin-wght-normal\.woff2,fuente/);
  assert.match(leer('assets/fonts/OFL-atkinson-hyperlegible-next.txt'), /SIL Open Font License, Version 1\.1/i);
});

test('el campo de cada pantalla se escapa y el aviso sigue en todas', () => {
  const h = navHTML('sesiones', { color: '"><b>', codigo: '"><i>' });
  assert.doesNotMatch(h, /"><b>|"><i>/);
  assert.match(h, /No es una herramienta diagnóstica/);
});

test('lo que viaja de una pantalla a la otra es lo visible, una sola vez por nombre', () => {
  const el = (v) => ({ getClientRects: () => (v ? [1] : []) });
  const [oculto, a, b] = [el(false), el(true), el(true)];
  const pares = viajeros({ querySelectorAll: (s) => (s.includes('campo') ? [oculto, a, b] : s.includes('figura') ? [oculto] : []) });
  assert.deepEqual(pares, [['campo', a]]);
  assert.deepEqual(viajeros(null), []);
});

// v9 (docs/design/redesign/v9-una-hoja.md): cinco a la vista; antes, de seis a nueve se apretaban en renglones.
test('Niños: con más de cinco la lista se desplaza en su lugar y lo pendiente se anuncia arriba', () => {
  const lista = (n) => Array.from({ length: n }, (_, k) => ({ codigo: `c${k}`, nombre: `N${k}`, color: 'azul' }));
  assert.match(centroHTML({ lista: lista(5) }), /data-cuantos="5"/);
  assert.match(centroHTML({ lista: lista(6) }), /data-cuantos="muchos"/);
  assert.match(centroHTML({ lista: lista(1), pendientes: [{ titulo: 'T', detalle: '', enlace: '#x', accion: 'A' }] }), /data-ir-pendientes>Por hacer: 1<[\s\S]*id="pendientes-titulo" tabindex="-1"/);
  assert.match(leer('src/diseno/hoja.css'), /\[data-cuantos='muchos'\] \{\s*overflow: auto hidden;/);
});

test('Actividades: solo una abierta, y su dibujo pasa al campo', () => {
  const h = catalogoEducativoHTML(['ACT-01', 'ACT-02'].map((id) => ({ id, nombre: id, objetivo: 'o', estado: 'piloto', habilidades: [], dominios: [], enlace: '#', accion: 'Ver', iniciar: '#', revision: 'r', complejidad: '', adaptaciones: '', materiales: '', procedencia: '' })));
  assert.equal((h.match(/aria-expanded="true"/g) ?? []).length, 1);
  assert.equal((h.match(/class="nb-ficha-cuerpo" id="act-ACT-0\d" hidden/g) ?? []).length, 1);
  const li = (dibujo) => {
    const boton = { setAttribute: (_, v) => (boton.v = v) }, cuerpo = { hidden: false };
    return { boton, cuerpo, querySelector: (s) => ({ '[data-elegir-actividad]': boton, '.nb-ficha-cuerpo': cuerpo, '.nb-ficha-esquema': { innerHTML: dibujo } })[s] };
  };
  const [a, b] = [li('A'), li('B')], campo = {};
  const root = { querySelectorAll: () => [a, b], querySelector: () => campo };
  elegirActividad(root, b);
  assert.deepEqual([a.cuerpo.hidden, b.cuerpo.hidden, a.boton.v, b.boton.v, campo.innerHTML], [true, false, 'false', 'true', 'B']);
  elegirActividad(root, b, { abrir: false });
  assert.equal(b.cuerpo.hidden, true, 'se puede cerrar');
});

test('la familia ve el color de su niño, no la carátula ni los ensayos', () => {
  const h = familiaHTML({ persona: { codigo: 'A' }, nino: { codigo: 'A', color: 'azul', icono: 'luna' }, sesiones: [] });
  assert.match(h, /fam-portada" data-color-nino="azul"/);
  assert.doesNotMatch(h, /data-caratula|c-acierto/);
});

test('la sesión con un niño: «Empezar» es el centro de la carátula y la compuerta sigue mandando', () => {
  const js = leer('src/inicio.js');
  assert.match(js, /\$\{directo \? \(ctx\.caratulaVacia\?\.\(directo\) \?\? ''\) : ''\}/);
  assert.match(js, /<button type="submit" class="primario" \$\{lista && !bloqueoNino \? '' : 'disabled'\}/);
  assert.match(css, /button:disabled \{[^}]*border: 3px dashed/, 'apagado también se distingue por la forma');
});

test('la carátula se explica donde se ve y en Ayuda, y dice que no es una calificación', () => {
  for (const t of ['acertó', 'otra respuesta', 'no respondió', 'No es una calificación']) assert.ok(COMO_LEER_CARATULA.includes(t), t);
  assert.ok(ayudaHTML().includes(COMO_LEER_CARATULA));
  const ruta = rutaDelNino({ codigo: 'A' });
  assert.ok(rutaVistaHTML({ codigo: 'A', ruta, serie: '<div></div>', sesiones: 1 }).includes(COMO_LEER_CARATULA));
  assert.doesNotMatch(rutaVistaHTML({ codigo: 'A', ruta, sesiones: 1, estudio: true }), /Aciertos por sesión|acertó/, 'en el estudio no se habla de aciertos');
});
