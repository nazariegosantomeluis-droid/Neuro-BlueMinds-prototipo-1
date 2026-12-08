// Latencia de cada modelo de tableta (H8.2; RNF-02; Arquitectura 4.3, 5.3 y 13.2; tanda 14).
//
// Prueba #latencia, en tres modos:
// - «toque» (la oficial, Arquitectura 13.2): la pantalla está negra; al tocarla, el cuadro de arriba a
//   la izquierda se pone blanco. Un montaje que no depende de la aplicación (Arduino con un piezo en
//   el vidrio y un sensor de luz sobre el cuadro, o una cámara de 240 cuadros por segundo) mide del
//   toque al cambio en pantalla. Al menos 100 repeticiones; el modelo se admite si la desviación
//   estándar es de 8 ms o menos (RNF-02). La media es `latencia_dispositivo_ms`, que se resta de cada
//   tiempo de respuesta (`tr_corregido_ms`).
// - «audio»: igual, pero el toque suena un clic; con un micrófono en lugar del sensor de luz se mide
//   del toque al sonido (Arquitectura 13.2). Va a la tabla (5.3); no se resta de nada.
// - «aparicion» (comprobación): el cuadro aparece solo, con el mismo reloj que las actividades
//   (nextPaint), y se toca al verlo. La diferencia entre lo que registró la tableta y el tiempo
//   verdadero es lo que de verdad se le suma a `tr_bruto_ms`; se compara con la media del modo
//   «toque». No cambia la tabla.
//
// La tabla vive en config/latencias.json (la escribe tools/latencia.mjs) y viaja con la aplicación:
// cada tableta toma la de su modelo. Un modelo sin medir, no admitido o medido con otra versión
// mayor de Android deja la columna vacía, como antes.
import { now, eventTime, nextPaint } from './engine/clock.js';
import { correrAutoprueba } from './autoprueba.js';
import { esc } from './paginas.js';

export const PRUEBAS = ['toque', 'audio', 'aparicion'];
export const ENSAYOS_LATENCIA = 110;
export const MINIMO_ENSAYOS = 100;
export const DE_MAXIMA_MS = 8;
export const ESPERA_MS = [1000, 2500];
export const COLUMNAS_LATENCIA = ['prueba', 'ensayo', 't_aparicion_ms', 't_toque_ms', 'tr_bruto_ms', 'modelo', 'sistema', 'navegador', 'pantalla', 'hz', 'cuadros_perdidos_pct', 'audio_reportado_ms', 'version_app', 'fecha'];

// Latencia para el registro de esta tableta, o null: modelo sin medir, no admitido, o medido con
// otra versión mayor del sistema (Arquitectura 5.3: hay que repetir la medición).
export function latenciaDelModelo(tabla, modelo, sistema = '') {
  const e = estadoDelModelo(tabla, modelo, sistema);
  return e.estado === 'medida' ? e.datos.latencia_ms : null;
}

export function estadoDelModelo(tabla, modelo, sistema = '') {
  const m = String(modelo ?? '').trim();
  if (!m) return { estado: 'sin-modelo' };
  const d = tabla?.modelos?.[m];
  if (!d || !Number.isFinite(d.latencia_ms)) return { estado: 'sin-medir', modelo: m };
  if (!d.admitido) return { estado: 'no-admitido', modelo: m, datos: d };
  if (d.sistema && sistema && String(d.sistema) !== String(sistema)) return { estado: 'otro-sistema', modelo: m, datos: d };
  return { estado: 'medida', modelo: m, datos: d };
}

const r1 = (x) => Math.round(x * 10) / 10;
// Cuantil tipo 7 (el de R por omisión).
function cuantil(ordenados, p) {
  const h = (ordenados.length - 1) * p;
  const i = Math.floor(h);
  return ordenados[i] + (h - i) * ((ordenados[i + 1] ?? ordenados[i]) - ordenados[i]);
}
export function resumen(xs) {
  const n = xs.length;
  const media = xs.reduce((s, x) => s + x, 0) / n;
  const de = n > 1 ? Math.sqrt(xs.reduce((s, x) => s + (x - media) ** 2, 0) / (n - 1)) : 0;
  const o = [...xs].sort((a, b) => a - b);
  return { media_ms: r1(media), de_ms: r1(de), mediana_ms: r1(cuantil(o, 0.5)), min_ms: r1(o[0]), max_ms: r1(o[n - 1]), n };
}

// Tiempo medido por fuera en cada ensayo. Del Arduino: { ensayo, ms }. Del video: { ensayo,
// cuadro_inicio, cuadro_fin } (con fps): en «toque» y «audio», inicio = el dedo toca el vidrio y fin =
// el cuadro se pone blanco (o empieza el sonido); en «aparicion», inicio = aparece el cuadro y fin =
// el dedo toca el vidrio. Vacío = ensayo perdido.
export function tiemposExternos(anotaciones, { fps = null } = {}) {
  const out = new Map();
  for (const a of anotaciones) {
    const n = Number(a.ensayo);
    let ms = NaN;
    if ('ms' in a) ms = a.ms === '' || a.ms == null ? NaN : Number(a.ms);
    else if (a.cuadro_inicio !== '' && a.cuadro_fin !== '' && a.cuadro_inicio != null && a.cuadro_fin != null) {
      if (!fps) throw new Error('Las anotaciones del video necesitan los cuadros por segundo (--fps).');
      ms = ((Number(a.cuadro_fin) - Number(a.cuadro_inicio)) * 1000) / fps;
    }
    out.set(n, ms);
  }
  return out;
}

// Resultado de una prueba: tableta = filas del CSV que descargó #latencia; anotaciones = lo medido
// por fuera. En «toque» y «audio», la latencia de cada ensayo es la medida externa; en «aparicion»,
// tr_bruto_ms − la medida externa.
export function medirPrueba(tableta, anotaciones, { fps = null, minimo = MINIMO_ENSAYOS } = {}) {
  const prueba = tableta[0]?.prueba || 'toque';
  if (!PRUEBAS.includes(prueba)) throw new Error(`Prueba desconocida: ${prueba}.`);
  const externos = tiemposExternos(anotaciones, { fps });
  const filas = new Map(tableta.map((f) => [Number(f.ensayo), f]));
  const valores = [];
  const sinPareja = [];
  for (const [n, ms] of externos) {
    const f = filas.get(n);
    const v = !f || !Number.isFinite(ms) ? NaN : prueba === 'aparicion' ? Number(f.tr_bruto_ms) - ms : ms;
    if (Number.isFinite(v)) valores.push(v);
    else sinPareja.push(n);
  }
  if (valores.length < minimo) throw new Error(`Hay ${valores.length} ensayos medidos; hacen falta al menos ${minimo} (Arquitectura 13.2).`);
  const r = resumen(valores);
  return { prueba, ...r, admitido: prueba === 'toque' ? r.de_ms <= DE_MAXIMA_MS : undefined, sin_pareja: sinPareja };
}

export function csvDeLatencia(filas) {
  const celda = (v) => (v === null || v === undefined ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  return [COLUMNAS_LATENCIA.join(','), ...filas.map((f) => COLUMNAS_LATENCIA.map((c) => celda(f[c])).join(','))].join('\n') + '\n';
}

// Texto de la latencia de esta tableta para «Personas y tableta».
export function latenciaHTML(tabla, modelo, sistema = '') {
  const e = estadoDelModelo(tabla, modelo, sistema);
  const enlace = '<a href="#latencia">Prueba de latencia</a>';
  if (e.estado === 'sin-modelo') return '<p class="aviso" data-latencia="sin-modelo">El navegador no informa el modelo de esta tableta: no se le puede asignar su latencia. Usa Chrome actualizado.</p>';
  if (e.estado === 'sin-medir') return `<p class="meta" data-latencia="sin-medir">Modelo ${esc(e.modelo)}: la latencia del toque a la pantalla todavía no está medida; los tiempos se registran sin corregir. ${enlace}.</p>`;
  const d = e.datos;
  const detalle = `${d.latencia_ms} ms de media, desviación estándar de ${d.de_ms} ms, ${d.n} repeticiones, ${esc(d.metodo ?? '')}, ${esc(d.fecha ?? '')}`;
  if (e.estado === 'no-admitido') return `<p class="aviso" data-latencia="no-admitido">Modelo ${esc(e.modelo)}: no admitido para el estudio (${detalle}; el máximo de la desviación estándar es ${DE_MAXIMA_MS} ms). Los tiempos se registran sin corregir.</p>`;
  if (e.estado === 'otro-sistema') return `<p class="aviso" data-latencia="otro-sistema">Modelo ${esc(e.modelo)}: se midió con Android ${esc(d.sistema)} y esta tableta tiene Android ${esc(sistema)}. Hay que repetir la medición; mientras, los tiempos se registran sin corregir. ${enlace}.</p>`;
  return `<p class="meta" data-latencia="medida">Modelo ${esc(e.modelo)}: latencia del toque a la pantalla de ${detalle}. Se resta de cada tiempo de respuesta (tr_corregido_ms).</p>`;
}

const TEXTOS = {
  toque: { titulo: 'Del toque a la pantalla (la medición oficial)', paso: 'Toca la mitad de abajo de la pantalla con la yema del dedo (o con el lápiz del servo), firme y sin arrastrar, una vez por segundo más o menos. Cada toque pone blanco el cuadro de arriba a la izquierda.' },
  audio: { titulo: 'Del toque al sonido', paso: 'Sube el volumen al máximo y pon el micrófono pegado a la bocina. Toca la mitad de abajo de la pantalla una vez por segundo más o menos; cada toque suena un clic.' },
  aparicion: { titulo: 'Comprobación: de la aparición al toque', paso: 'Cuando aparezca el cuadro blanco de arriba a la izquierda, toca la mitad de abajo de la pantalla, rápido y firme. Si tocas antes, no cuenta.' },
};

// Pantalla #latencia. ctx: { prueba, modelo, sistema, navegador, pantalla, version, descargar(nombre, texto), ensayos }.
export function renderLatencia(app, ctx) {
  const prueba = PRUEBAS.includes(ctx.prueba) ? ctx.prueba : 'toque';
  const total = ctx.ensayos ?? ENSAYOS_LATENCIA;
  app.innerHTML = `
    <div class="adulto">
      <h1>Prueba de latencia de la tableta</h1>
      <div class="panel">
        <p>Se hace una vez por modelo de tableta (y otra vez si cambia la versión mayor de Android), nunca con niños. El paso a paso, con el material, está en <code>docs/pendientes-del-equipo.md</code>, sección «Latencia de las tabletas».</p>
        <p class="meta" data-latencia-modelo>Modelo: ${esc(ctx.modelo || 'el navegador no lo informa')} · Android ${esc(ctx.sistema || '?')} · pantalla ${esc(ctx.pantalla)} · versión ${esc(ctx.version)}</p>
        <nav class="acciones" aria-label="Modo de la prueba">${PRUEBAS.map((p) => `<a href="#latencia?prueba=${p}" ${p === prueba ? 'aria-current="page"' : ''}>${esc(TEXTOS[p].titulo)}</a>`).join(' · ')}</nav>
        <h2>${esc(TEXTOS[prueba].titulo)}</h2>
        <ol>
          <li>Conecta la tableta a la corriente, quita el ahorro de energía, sube el brillo al máximo y cierra las demás aplicaciones.</li>
          <li>${prueba === 'audio' ? 'Coloca el micrófono del Arduino junto a la bocina' : 'Pega el sensor de luz del Arduino (o apunta la cámara lenta) sobre el cuadro de arriba a la izquierda'} y el piezo en una esquina de abajo del vidrio.</li>
          <li>Son ${total} ensayos. ${esc(TEXTOS[prueba].paso)}</li>
          <li>Al final, descarga las mediciones de la tableta y únelas con las del Arduino o del video con <code>node tools/latencia.mjs</code>.</li>
        </ol>
        <div class="acciones"><button type="button" class="primario" data-latencia-empezar>Empezar</button> <a href="#ajustes">Volver</a></div>
      </div>
    </div>`;
  app.querySelector('[data-latencia-empezar]').onclick = () => correr(app, { ...ctx, prueba, ensayos: total });
}

// Clic de 10 ms por Web Audio, como las consignas (src/engine/audio.js), sin el adelanto programado.
function crearClic(AC = globalThis.AudioContext ?? globalThis.webkitAudioContext) {
  if (!AC) return () => {};
  const c = new AC();
  const b = c.createBuffer(1, Math.round(c.sampleRate / 100), c.sampleRate);
  b.getChannelData(0).fill(0.9);
  return () => {
    c.resume?.();
    const s = c.createBufferSource();
    s.buffer = b;
    s.connect(c.destination);
    s.start();
  };
}

async function correr(app, ctx) {
  const ahora = ctx.ahora ?? now;
  const raf = ctx.raf ?? globalThis.requestAnimationFrame;
  const esperar = ctx.esperar ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const azar = ctx.azar ?? Math.random;
  const clic = ctx.prueba === 'audio' ? (ctx.clic ?? crearClic()) : null;
  app.innerHTML = `<div class="latencia-escena" data-latencia-escena><div class="latencia-blanco" hidden></div><p class="latencia-numero" aria-live="off">…</p></div>`;
  const escena = app.querySelector('[data-latencia-escena]');
  const blanco = escena.querySelector('.latencia-blanco');
  const numero = escena.querySelector('.latencia-numero');
  // Frecuencia de la pantalla y cuadros perdidos, con la autoprueba (Arquitectura 5.3).
  const auto = ctx.autoprueba ? await ctx.autoprueba() : await correrAutoprueba({ ms: 2000, raf, ahora });
  const fecha = new Date().toISOString();
  const comun = {
    prueba: ctx.prueba,
    modelo: ctx.modelo || '',
    sistema: ctx.sistema || '',
    navegador: ctx.navegador || '',
    pantalla: ctx.pantalla,
    hz: auto.periodo_ms ? r1(1000 / auto.periodo_ms) : '',
    cuadros_perdidos_pct: auto.proporcion_perdidos === null ? '' : r1(100 * auto.proporcion_perdidos),
    audio_reportado_ms: auto.audio_ms ?? '',
    version_app: ctx.version,
    fecha,
  };
  const filas = [];
  for (let n = 1; n <= ctx.ensayos; n++) {
    numero.textContent = String(n);
    let aparicion = null;
    if (ctx.prueba === 'aparicion') {
      await esperar(ESPERA_MS[0] + azar() * (ESPERA_MS[1] - ESPERA_MS[0]));
      blanco.hidden = false;
      await nextPaint(raf);
      aparicion = ahora();
    }
    const toque = await new Promise((resolve) => {
      escena.addEventListener(
        'pointerdown',
        (e) => {
          const t = eventTime(e, ahora);
          if (ctx.prueba === 'toque') blanco.hidden = false;
          if (clic) clic();
          resolve(t);
        },
        { once: true },
      );
    });
    await esperar(300);
    blanco.hidden = true;
    filas.push({ ...comun, ensayo: n, t_aparicion_ms: aparicion === null ? '' : r1(aparicion), t_toque_ms: r1(toque), tr_bruto_ms: aparicion === null ? '' : r1(toque - aparicion) });
    await esperar(400);
  }
  const nombre = `latencia-${ctx.prueba}-${(ctx.modelo || 'sin-modelo').replace(/[^\w.-]+/g, '_')}-${fecha.slice(0, 10)}.csv`;
  app.innerHTML = `
    <div class="adulto">
      <h1>Prueba de latencia terminada</h1>
      <div class="panel">
        <p data-latencia-fin>${filas.length} ensayos (${esc(TEXTOS[ctx.prueba].titulo)}). Descarga las mediciones de la tableta (${esc(nombre)}) y únelas con las del Arduino o del video con <code>node tools/latencia.mjs</code>.</p>
        <div class="acciones"><button type="button" class="primario" data-latencia-descargar>Descargar las mediciones</button> <button type="button" data-latencia-repetir>Repetir</button> <a href="#ajustes">Volver</a></div>
      </div>
    </div>`;
  app.querySelector('[data-latencia-descargar]').onclick = () => ctx.descargar(nombre, csvDeLatencia(filas));
  app.querySelector('[data-latencia-repetir]').onclick = () => renderLatencia(app, ctx);
  return filas;
}
