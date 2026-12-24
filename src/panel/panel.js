// Panel del terapeuta (H5.1 a H5.5; Arquitectura 6.4, 8.2, 8.3, 8.5 y 14; Modelo 4.4, 6.3 y 6.4).
// Lógica pura y HTML, sin DOM: app.js le pasa los datos del dispositivo y dibuja el resultado.
//
// - Historial por niño (H5.1): sus sesiones del dispositivo, con los indicadores calculados desde
//   el registro por ensayo (sin mostrar ensayos ni identidad: el niño aparece por su código).
// - Línea base (H5.2; decisión D3): las 5 primeras sesiones válidas de la fase 1 (calidad de 0.80 o
//   más). Banda de variación: mediana ± 2 MAD de los valores de esas sesiones (Modelo 6.3). Un cambio
//   se señala solo si el valor sale de la banda, hacia el mismo lado, en dos sesiones seguidas del
//   niño (Modelo 6.4). Sin índice de cambio fiable hasta tener fiabilidad de 0.75 o más.
// - Texto (H5.3): todo sale de src/panel/plantillas.json, por identificador; el código solo llena
//   los huecos con números, códigos y nombres de las fichas.
// - Qué se ve (H5.4): con indicadores solo en la fase 3; en las demás fases, solo el resumen de la
//   sesión (Arquitectura 14; Protocolo 3.1).
// - Marca «coincide / no coincide con mi observación» (H5.5): se guarda como dato en la sesión
//   (marcas_observacion) y nunca cambia parámetros ni indicadores.
//
// El panel describe, no califica: no usa colores de «bien» o «mal», ni flechas de mejora.
// Decisión R17 (24 nov 2026): la banda de 3 MAD es poco sensible (11 a 13 % para un cambio de 1 DE)
// y se acepta en la etapa 1, así que el panel nunca dice ni sugiere «sin cambio»: un valor dentro de
// la banda se describe como «dentro de su variación habitual» (CMP-01; test/panel.test.js).
// Nunca muestra las señales de alerta temprana (INV-9) ni compara con otros niños.
import { PARAMETROS as P, NOMBRES } from '../indicadores/parametros.js';
import { mediana, mad, binomialCDF, bootstrap } from '../indicadores/estadistica.js';
import { utilizable, validoLatencia, rtDe, calidadDeSesion, calidadBaja } from '../indicadores/nucleo.js';
import { calcularIndicadores } from '../indicadores/exportar.js';
import { motivoDeBloqueo } from '../envolvente.js';
import { conHistoria } from '../ninos.js';
import { tabletaDe } from '../dispositivo.js';
import { INDICADORES_DE_TIEMPO } from '../autoprueba.js';
import { botonOrigenHTML } from '../trazabilidad-pantalla.js';
import { intervaloSVG, evolucionSVG, histogramaSVG } from './graficas.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---------- Plantillas (H5.3) ----------

// Texto de una plantilla con sus huecos llenos. Falla si la plantilla no existe o falta un valor:
// el panel no tiene otra forma de escribir.
export function texto(plantillas, id, valores = {}) {
  const p = plantillas.plantillas[id];
  if (!p) throw new Error(`No existe la plantilla ${id}.`);
  return p.texto.replace(/\{(\w+)\}/g, (_, k) => {
    if (!(k in valores)) throw new Error(`Falta «${k}» en la plantilla ${id}.`);
    return String(valores[k]);
  });
}

// Frase lista para el HTML, marcada con su identificador.
export const frase = (plantillas, id, valores = {}, etiqueta = 'p') => `<${etiqueta} data-plantilla="${id}">${esc(texto(plantillas, id, valores))}</${etiqueta}>`;

// Expresión regular de una plantilla: los huecos aceptan cualquier texto sin saltos de línea.
export const patronDe = (t) => new RegExp(`^${t.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{\w+\\?\}/g, '[^\\n]*?')}$`);

// ---------- Formato de los números ----------

const UNIDAD = { A2: ' ms', A6: ' ln(ms)/min', A7: ' ms' };
const decimales = (id) => (['A2', 'A7'].includes(id) ? 0 : id === 'A6' ? 3 : 2);
export const numero = (x, d = 2) => (x === null || x === undefined || !Number.isFinite(x) ? '—' : x.toFixed(d));
const valorDe = (id, x) => numero(x, decimales(id));

// ---------- Historial y línea base (H5.1 y H5.2) ----------

// Sesiones del niño, en orden, con sus ensayos e indicadores. resumenes: el historial resumido de las
// sesiones que ya salieron con recibo (src/historia.js); de esas, `resumen` trae lo que el panel usa
// y `ensayos` queda vacío.
export function historialDelNino({ codigo, sesiones, ensayos, resumenes = [], fichas = {}, items = [] }) {
  const propias = sesiones.filter((s) => s.codigo_nino === codigo && conHistoria(s.sesion_id));
  const ids = new Set(propias.map((s) => s.sesion_id));
  const deNino = ensayos.filter((r) => ids.has(r.sesion_id));
  const resumidas = new Map(resumenes.filter((r) => ids.has(r.sesion_id)).map((r) => [r.sesion_id, r]));
  const indicadores = calcularIndicadores(deNino, propias, { fichas, items, resumenes: [...resumidas.values()] });
  return propias.map((s, k) => ({
    numero: k + 1,
    sesion: s,
    ensayos: resumidas.has(s.sesion_id) ? [] : deNino.filter((r) => r.sesion_id === s.sesion_id),
    resumen: resumidas.get(s.sesion_id) ?? null,
    indicadores: indicadores.filter((x) => x.sesion_id === s.sesion_id),
  }));
}

// Calidad de una sesión del historial: la del resumen o la de sus ensayos.
export const calidadDe = (h) => (h.resumen ? h.resumen.calidad : calidadDeSesion(h.ensayos));

// Respuestas de una actividad en una sesión del historial (utilizables, sin sondas ni omisiones):
// aciertos y total.
export function respuestasDe(h, actividad) {
  if (h.resumen) return h.resumen.por_actividad?.[actividad]?.respuestas ?? { aciertos: 0, n: 0 };
  const resp = h.ensayos.filter((x) => x.actividad === actividad && utilizable(x) && !x.sonda && !x.omision);
  return { aciertos: resp.filter((x) => x.acierto).length, n: resp.length };
}

// Sesiones de la línea base (decisión D3): las primeras 5 de la fase 1 con calidad de 0.80 o más.
export function sesionesDeLineaBase(historial) {
  const validas = historial.filter((h) => h.sesion.modo_fase === P.lineaBase.modo && !calidadBaja(calidadDe(h) ?? 0));
  return validas.length >= P.lineaBase.sesiones ? validas.slice(0, P.lineaBase.sesiones) : null;
}

// Tanda 13: los tiempos no se comparan entre tabletas distintas. Una sesión está «en otra tableta» si
// su tableta (modelo y pantalla) no es la de ninguna sesión de la línea base.
const TIEMPO = new Set(INDICADORES_DE_TIEMPO);
export function enOtraTableta(historial, h) {
  const base = sesionesDeLineaBase(historial);
  if (!base || !h) return false;
  return !new Set(base.map((b) => tabletaDe(b.sesion.dispositivo))).has(tabletaDe(h.sesion.dispositivo));
}

// Banda de variación de una serie de valores de línea base: mediana ± 3 MAD (escalada). Decisión
// P8: solo con un valor de cada una de las 5 sesiones de la línea base; con menos, no hay banda.
export function bandaDeVariacion(valores, { mads = P.bandaVariacion.mads, minimo = P.lineaBase.sesiones } = {}) {
  const xs = valores.filter((x) => x !== null && Number.isFinite(x));
  if (xs.length < minimo) return null;
  const m = mediana(xs);
  const d = mad(xs, P.madEscala.valor);
  return { mediana: m, minimo: m - mads * d, maximo: m + mads * d, n: xs.length };
}

// Banda binomial (decisión P7) para A4 y A5: p0 de las sesiones de la línea base juntas, con
// corrección de 0.5. Pide las 5 sesiones (P8). conteos: [{ eventos, ensayos }].
export function bandaBinomial(conteos, { minimo = P.lineaBase.sesiones, alfa = P.bandaVariacion.binomial.alfa } = {}) {
  const cs = conteos.filter((c) => c && c.ensayos > 0);
  if (cs.length < minimo) return null;
  const eventos = cs.reduce((a, c) => a + c.eventos, 0);
  const ensayos = cs.reduce((a, c) => a + c.ensayos, 0);
  return { tipo: 'binomial', p0: (eventos + 0.5) / (ensayos + 1), eventos, ensayos, alfa, n: cs.length };
}

const colaArriba = (x, n, p) => 1 - binomialCDF(x - 1, n, p);
// Rango de proporciones que no salen de la banda binomial con n ensayos en la sesión.
export function rangoBinomial(banda, n) {
  let lo = 0;
  while (lo < n && binomialCDF(lo, n, banda.p0) < banda.alfa / 2) lo++;
  let hi = n;
  while (hi > 0 && colaArriba(hi, n, banda.p0) < banda.alfa / 2) hi--;
  return { minimo: lo / n, maximo: hi / n };
}

// 'arriba', 'abajo' o null (dentro, o sin banda). n: ensayos de la sesión (para la banda binomial).
export function ladoFuera(valor, banda, n = null) {
  if (!banda || valor === null || !Number.isFinite(valor)) return null;
  if (banda.tipo === 'binomial') {
    if (!n) return null;
    const x = Math.round(valor * n);
    return colaArriba(x, n, banda.p0) < banda.alfa / 2 ? 'arriba' : binomialCDF(x, n, banda.p0) < banda.alfa / 2 ? 'abajo' : null;
  }
  return valor > banda.maximo ? 'arriba' : valor < banda.minimo ? 'abajo' : null;
}

const BINOMIALES = new Set(P.bandaVariacion.binomial.indicadores);

// Bandas por actividad e indicador (A1 a A10, por sesión).
export function bandasDeLineaBase(historial) {
  const base = sesionesDeLineaBase(historial);
  if (!base) return null;
  const out = new Map();
  for (const h of base) {
    for (const x of h.indicadores.filter((i) => i.ambito === 'sesion' && i.actividad)) {
      const k = `${x.actividad}|${x.indicador}`;
      if (!out.has(k)) out.set(k, []);
      out.get(k).push(x);
    }
  }
  return new Map(
    [...out.entries()].map(([k, xs]) => [
      k,
      BINOMIALES.has(k.split('|')[1])
        ? bandaBinomial(xs.map((x) => (x.disponible && x.n > 0 ? { eventos: Math.round(x.valor * x.n), ensayos: x.n } : null)))
        : bandaDeVariacion(xs.map((x) => (x.disponible ? x.valor : null))),
    ]),
  );
}

// Cambio que persiste (Modelo 6.4): el valor sale de la banda, hacia el mismo lado, en la sesión k y
// en las anteriores del niño hasta completar sesionesConsecutivas (2: esta y la anterior).
export function persiste(historial, k, actividad, indicador, bandas, { consecutivas = P.bandaVariacion.sesionesConsecutivas } = {}) {
  if (k < consecutivas - 1 || !bandas) return null;
  const banda = bandas.get(`${actividad}|${indicador}`);
  const de = (h) => h.indicadores.find((x) => x.actividad === actividad && x.indicador === indicador && x.disponible);
  const lados = Array.from({ length: consecutivas }, (_, j) => ladoFuera(de(historial[k - j])?.valor ?? null, banda, de(historial[k - j])?.n ?? null));
  return lados[0] && lados.every((l) => l === lados[0]) ? lados[0] : null;
}

// Señal de la regla en una simulación: la banda de una línea base de n valores y `consecutivas`
// sesiones fuera hacia el mismo lado. z: generador de ruido; desplazamiento: lo que cambió el
// valor real después de la línea base (0 = sin cambio: señal falsa). Para la prueba de H5.2 y la
// calibración de la decisión R12 (tools/simular-banda.mjs).
export function senalSimulada(z, { n = P.lineaBase.sesiones, mads = P.bandaVariacion.mads, consecutivas = P.bandaVariacion.sesionesConsecutivas, desplazamiento = 0 } = {}) {
  const banda = bandaDeVariacion(Array.from({ length: n }, z), { mads, minimo: Math.min(n, 3) });
  const lados = Array.from({ length: consecutivas }, () => ladoFuera(z() + desplazamiento, banda));
  return Boolean(lados[0]) && lados.every((l) => l === lados[0]);
}

// ---------- Lecturas de las fichas ----------

// ACT-07: ensayos en que la regla cambió respecto al anterior del mismo bloque de la misma sesión
// (Catálogo, ACT-07). reglas: código del ensayo → regla.
export function cambioDeRegla(rows, reglas) {
  const out = [];
  for (let k = 0; k < rows.length; k++) {
    const r = rows[k];
    const antes = rows[k - 1];
    if (!antes || antes.sesion_id !== r.sesion_id || antes.bloque !== r.bloque || !reglas.has(r.item) || !reglas.has(antes.item)) continue;
    out.push({ r, cambio: reglas.get(r.item) !== reglas.get(antes.item) });
  }
  return out;
}

const media = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const L7 = P.lecturasACT07;

// Lecturas de ACT-07 (las dos de su ficha). Decisión P10: rows son los ensayos de ACT-07 acumulados
// en las sesiones de la fase 3 del niño hasta la que se ve; cada lectura pide 20 ensayos de cambio y
// 20 de repetición, lleva su intervalo de 95 % (bootstrap con semilla fija) y solo se dice si el
// intervalo queda de un lado del cero. Decisión R15: cada una con su par simétrico.
export function lecturasACT07(rows, reglas, { pares = [] } = {}) {
  return lecturasDePares([...pares, ...paresACT07(rows, reglas)]);
}

// Lo que las lecturas de ACT-07 usan de cada ensayo: si la regla cambió, si acertó y su tiempo (si es
// válido para la latencia). Es lo que queda de ACT-07 en el historial resumido (src/historia.js): el
// intervalo bootstrap necesita los ensayos en orden, no solo los conteos.
export const paresACT07 = (rows, reglas) =>
  cambioDeRegla(rows.filter(utilizable).filter((r) => !r.omision), reglas).map(({ r, cambio }) => ({ cambio, acierto: Boolean(r.acierto), tr: validoLatencia(r) ? rtDe(r) : null }));

export function lecturasDePares(pares) {
  const de = (c) => pares.filter((p) => p.cambio === c);
  const [cambio, repite] = [de(true), de(false)];
  const out = [];
  if (Math.min(cambio.length, repite.length) < L7.minimoPorTipo) return out;
  const n = { cambio: cambio.length, repite: repite.length };
  const opciones = { remuestras: L7.remuestras, semilla: L7.semilla };
  const pp = (v) => Math.round(v * 100);
  // Errores: diferencia de proporciones (cambio − repetición), en puntos porcentuales.
  const err = (xs) => xs.filter((p) => !p.acierto).length / xs.length;
  const icE = bootstrap([cambio, repite], (a, b) => err(a) - err(b), opciones);
  const dE = err(cambio) - err(repite);
  if (icE && icE[0] > 0) out.push({ id: 'LEC-08', valores: { diferencia: pp(dE), inferior: pp(icE[0]), superior: pp(icE[1]), ...n } });
  else if (icE && icE[1] < 0) out.push({ id: 'LEC-13', valores: { diferencia: pp(-dE), inferior: pp(-icE[1]), superior: pp(-icE[0]), ...n } });
  // Tiempo: diferencia de medias de los ensayos con latencia válida (cambio − repetición), en ms.
  const [tc, tr] = [cambio.filter((p) => p.tr !== null).map((p) => p.tr), repite.filter((p) => p.tr !== null).map((p) => p.tr)];
  if (Math.min(tc.length, tr.length) < L7.minimoPorTipo) return out;
  const icT = bootstrap([tc, tr], (a, b) => media(a) - media(b), opciones);
  const dT = media(tc) - media(tr);
  const nT = { cambio: tc.length, repite: tr.length };
  if (icT && icT[0] > 0) out.push({ id: 'LEC-09', valores: { ms: Math.round(dT), inferior: Math.round(icT[0]), superior: Math.round(icT[1]), ...nT } });
  else if (icT && icT[1] < 0) out.push({ id: 'LEC-14', valores: { ms: Math.round(-dT), inferior: Math.round(-icT[1]), superior: Math.round(-icT[0]), ...nT } });
  return out;
}

// ---------- Resumen (siempre) ----------

export function resumenDeSesion(h, fichas = {}) {
  const ms = h.sesion.duracion_uso_ms ?? null;
  const nombre = (a) => (fichas[a]?.nombre ? `${a} ${fichas[a].nombre}` : a);
  const comun = {
    minutos: ms === null ? '—' : Math.floor(ms / 60000),
    segundos: ms === null ? '—' : String(Math.floor((ms % 60000) / 1000)).padStart(2, '0'),
    pausas: (h.sesion.pausas ?? []).length,
  };
  if (h.resumen) {
    const R = h.resumen;
    return {
      actividades: R.recorridas.map(([a]) => nombre(a)).join(', ') || '—',
      validos: R.validos,
      ensayos: R.ensayos,
      calidad: R.calidad,
      ...comun,
      bandas: R.recorridas.map(([a, bs]) => `${a}: ${bs.join(' → ')}`).join('; ') || '—',
    };
  }
  const rows = h.ensayos;
  const actividades = [...new Set(rows.map((r) => r.actividad))];
  const recorridas = actividades.map((a) => `${a}: ${[...new Set(rows.filter((r) => r.actividad === a).map((r) => r.banda))].join(' → ')}`);
  return {
    actividades: actividades.map(nombre).join(', ') || '—',
    validos: rows.filter(utilizable).length,
    ensayos: rows.length,
    calidad: calidadDeSesion(rows),
    ...comun,
    bandas: recorridas.join('; ') || '—',
  };
}

// ---------- HTML ----------

const conIndicadores = (modo, config) => config?.modos?.[modo]?.panel === 'completo';

const ORDEN_NUCLEO = ['A1', 'A5', 'A2', 'A3', 'A4', 'A6', 'A7', 'A8', 'A10'];

// Indicadores que son proporciones (eje de 0 a 1 en las gráficas).
const PROPORCIONES = new Set(['A1', 'A4', 'A5', 'A8']);
// Límites de la banda de un indicador con n ensayos en la sesión (la binomial depende de n).
const limitesDeBanda = (banda, n) => (!banda ? null : banda.tipo === 'binomial' ? (n ? rangoBinomial(banda, n) : null) : banda);

// Marca «coincide / no coincide» de un indicador (H5.5).
function marcaHTML(plantillas, { sesion_id, actividad, indicador }, marcas) {
  const m = (marcas ?? []).filter((x) => x.actividad === actividad && x.indicador === indicador).at(-1);
  const boton = (coincide, id) =>
    `<button type="button" data-marca data-sesion="${esc(sesion_id)}" data-actividad="${esc(actividad)}" data-indicador="${esc(indicador)}" data-coincide="${coincide}" aria-pressed="${m?.coincide === coincide}" data-plantilla="${id}">${esc(texto(plantillas, id))}</button>`;
  return `<div class="panel-marca">${boton(true, 'ETQ-13')}${boton(false, 'ETQ-14')}
    <label class="panel-comentario"><span data-plantilla="ETQ-15">${esc(texto(plantillas, 'ETQ-15'))}</span>
      <input data-comentario data-actividad="${esc(actividad)}" data-indicador="${esc(indicador)}" maxlength="120" autocomplete="off" value="${esc(m?.comentario ?? '')}"></label></div>`;
}

// Un indicador del núcleo: valor e intervalo, comparación con la línea base y lecturas permitidas.
function indicadorHTML(plantillas, x, { banda, calidad, marcas, hayBase, persistente = null, graficas = false, conEnsayos = false }) {
  const indicador = NOMBRES[x.indicador] ?? x.indicador;
  const unidad = UNIDAD[x.indicador] ?? '';
  const partes = [];
  if (!x.disponible) {
    // El motivo del cálculo elige la plantilla: calidad, banda que cambió (A6), pocos datos o pocos minutos (A6).
    const m = x.motivo ?? '';
    const minimo = P.minimos[x.indicador]?.valor ?? 0;
    const id = /autoprueba/.test(m) ? 'IND-07' : /calidad/.test(m) ? 'IND-03' : /banda cambió/.test(m) ? 'IND-05' : x.n < minimo ? 'IND-04' : /abarcan/.test(m) ? 'IND-06' : 'IND-04';
    partes.push(frase(plantillas, id, { indicador, calidad: numero(calidad) }));
  } else {
    partes.push(
      x.ic_inferior !== null && x.ic_inferior !== undefined
        ? frase(plantillas, 'IND-01', { indicador, valor: valorDe(x.indicador, x.valor), unidad, inferior: valorDe(x.indicador, x.ic_inferior), superior: valorDe(x.indicador, x.ic_superior), n: x.n })
        : frase(plantillas, 'IND-02', { indicador, valor: valorDe(x.indicador, x.valor), unidad, n: x.n }),
    );
    // Comparación con la línea base (Modelo 6.3): solo con línea base completa. Decisión P16 (1 dic
    // 2026; MOD-11): «por arriba» o «por abajo» solo cuando sale de la banda en 2 sesiones seguidas
    // hacia el mismo lado (Modelo 6.4); una sesión suelta fuera se describe sin frase de comparación.
    if (hayBase && banda) {
      const lado = ladoFuera(x.valor, banda, x.n);
      const limites = banda.tipo === 'binomial' ? rangoBinomial(banda, x.n) : banda;
      const rango = { minimo: valorDe(x.indicador, limites.minimo), maximo: valorDe(x.indicador, limites.maximo), unidad };
      // Decisión R15: por arriba y por abajo, con frases simétricas y sin calificar el sentido.
      const arriba = lado === 'arriba';
      if (!lado) partes.push(frase(plantillas, 'CMP-01', rango));
      else if (persistente !== lado) {
        // Fuera en esta sesión, pero todavía no en dos seguidas: sin frase de comparación.
      }
      else if (x.indicador === 'A2') partes.push(frase(plantillas, arriba ? 'CMP-03' : 'CMP-07', { valor: valorDe('A2', x.valor), minimo: rango.minimo, maximo: rango.maximo }));
      else if (x.indicador === 'A3') partes.push(frase(plantillas, arriba ? 'CMP-04' : 'CMP-08'));
      else partes.push(frase(plantillas, arriba ? 'CMP-02' : 'CMP-06', rango));
    }
    // Lecturas permitidas (Modelo 4.4): solo con el intervalo de un lado del cero, cuando aplica.
    if (x.indicador === 'A6' && x.ic_inferior > 0) partes.push(frase(plantillas, 'LEC-01'));
    if (x.indicador === 'A6' && x.ic_superior < 0) partes.push(frase(plantillas, 'LEC-11'));
    if (x.indicador === 'A7' && x.ic_inferior > 0) partes.push(frase(plantillas, 'LEC-02'));
    if (x.indicador === 'A7' && x.ic_superior < 0) partes.push(frase(plantillas, 'LEC-12'));
    if (x.indicador === 'A4' && x.valor > 0) partes.push(frase(plantillas, 'LEC-03', { porcentaje: Math.round(x.valor * 100) }));
    if (x.indicador === 'A10' && x.valor > 0) partes.push(frase(plantillas, 'LEC-04', { veces: x.detalle?.perseverativos ?? 0, oportunidades: x.n }));
  }
  // Etapa 3: el valor, su intervalo y la banda dibujados (fuera del modo de estudio).
  const grafica = graficas && x.disponible ? intervaloSVG({ nombre: indicador, unidad, valor: x.valor, inferior: x.ic_inferior ?? null, superior: x.ic_superior ?? null, n: x.n, banda: hayBase && banda ? limitesDeBanda(banda, x.n) : null, proporcion: PROPORCIONES.has(x.indicador) }) : '';
  // v5: «¿De dónde sale?» va dentro de la gráfica (solo fuera del estudio): las frases fijas no cambian.
  const origen = graficas && x.disponible && conEnsayos ? botonOrigenHTML(`indicador|${x.indicador}|${x.actividad}|${x.sesion_id}|${x.n}`, `${indicador} en ${x.actividad}`) : '';
  // La marca «coincide / no coincide» solo tiene sentido con un valor que mostrar.
  return `<li class="panel-indicador">${partes.join('')}${grafica.replace('</figure>', () => `${origen}</figure>`)}${x.disponible ? marcaHTML(plantillas, x, marcas) : ''}</li>`;
}

// Resumen de una sesión (siempre). completo: con bandas recorridas y pausas (Arquitectura 8.2);
// en las fases sin indicadores, solo ensayos, calidad y duración (Arquitectura 14).
function resumenHTML(plantillas, r, completo) {
  return `<section class="panel-seccion"><h3 data-plantilla="ETQ-03">${esc(texto(plantillas, 'ETQ-03'))}</h3>
    ${frase(plantillas, 'RES-01', r)}${frase(plantillas, 'RES-02', r)}${frase(plantillas, 'RES-03', { calidad: numero(r.calidad) })}${frase(plantillas, 'RES-04', r)}
    ${completo ? frase(plantillas, 'RES-05', r) + frase(plantillas, 'RES-06', r) : ''}</section>`;
}

// Adaptaciones de la sesión: cada cambio con su regla y las acciones bloqueadas (Arquitectura 8.2).
function adaptacionesHTML(plantillas, sesion) {
  const ps = sesion.adaptacion_propuestas ?? [];
  const lineas = [];
  for (const p of ps) {
    const base = { actividad: p.actividad, desde: p.banda_actual, hasta: p.banda_propuesta, inicio: p.ensayos?.[0] ?? '—', fin: p.ensayos?.[1] ?? '—' };
    if (p.pausa_ofrecida && p.ventana !== null) lineas.push(frase(plantillas, 'ADP-03', base, 'li'));
    if (p.banda_propuesta === p.banda_actual || p.ejecutada === undefined) continue;
    const malestar = p.ventana === null;
    if (p.ejecutada) lineas.push(frase(plantillas, malestar ? 'ADP-06' : 'ADP-01', { ...base, regla: p.regla }, 'li'));
    else if (p.invariante) lineas.push(frase(plantillas, malestar ? 'ADP-05' : 'ADP-02', { ...base, invariante: motivoDeBloqueo(p.invariante) }, 'li'));
  }
  const bloqueos = sesion.envolvente_bloqueos ?? ps.filter((p) => p.invariante).length;
  return `<section class="panel-seccion"><h3 data-plantilla="ETQ-09">${esc(texto(plantillas, 'ETQ-09'))}</h3>
    ${bloqueos >= P.envolvente.bloqueosParaAviso ? frase(plantillas, 'ADP-04', { n: bloqueos }).replace('<p ', '<p class="aviso" role="status" ') : ''}
    ${lineas.length ? `<ul>${lineas.join('')}</ul>` : frase(plantillas, 'PNL-08')}</section>`;
}

// Panel de una sesión del historial. k: su índice. config: fichas/sesion.json. reglas: código del
// ensayo de ACT-07 → regla. resultados: los del niño en la configuración firmada (nivel B y modalidad).
export function sesionHTML(plantillas, historial, k, { config, fichas = {}, reglas = new Map(), resultados = null, graficas = false }) {
  const h = historial[k];
  const modo = h.sesion.modo_fase;
  const completo = conIndicadores(modo, config);
  const r = resumenDeSesion(h, fichas);
  const titulo = `<h2 data-plantilla="ETQ-11">${esc(texto(plantillas, 'ETQ-11', { numero: h.numero, modo: config?.modos?.[modo]?.nombre ?? modo ?? '—' }))}</h2>`;
  if (!completo) return `${titulo}${frase(plantillas, 'PNL-02')}${resumenHTML(plantillas, r, false)}`;
  const partes = [titulo, frase(plantillas, 'PNL-01'), resumenHTML(plantillas, r, true)];
  const calidad = r.calidad;
  const bandas = bandasDeLineaBase(historial);
  if (calidad === null || calidadBaja(calidad)) {
    partes.push(`<section class="panel-seccion"><h3 data-plantilla="ETQ-04">${esc(texto(plantillas, 'ETQ-04'))}</h3>${frase(plantillas, 'RES-07')}</section>`);
  } else {
    const actividades = [...new Set(h.indicadores.filter((x) => x.actividad).map((x) => x.actividad))];
    // Con los tiempos medidos en otra tableta (esta sesión o la anterior), sin banda ni cambio.
    const otra = enOtraTableta(historial, h);
    const otraAntes = k > 0 && enOtraTableta(historial, historial[k - 1]);
    const bandaDe = (a, id) => (TIEMPO.has(id) && otra ? undefined : bandas?.get(`${a}|${id}`));
    const persisteAqui = (a, id) => (!bandas || (TIEMPO.has(id) && (otra || otraAntes)) ? null : persiste(historial, k, a, id, bandas));
    const bloques = actividades.map((a) => {
      const xs = ORDEN_NUCLEO.map((id) => h.indicadores.find((x) => x.actividad === a && x.indicador === id)).filter(Boolean);
      const lecturas = [];
      const resp = respuestasDe(h, a);
      if (a === 'ACT-02' && resp.n) {
        const base = sesionesDeLineaBase(historial);
        const deBase = base?.map((b) => respuestasDe(b, a).aciertos);
        lecturas.push(base ? frase(plantillas, 'LEC-05', { aciertos: resp.aciertos, n: resp.n, minimo: Math.min(...deBase), maximo: Math.max(...deBase) }) : frase(plantillas, 'LEC-06', { aciertos: resp.aciertos, n: resp.n }));
      }
      if (a === 'ACT-07') {
        // Decisión P10: acumuladas en las sesiones con panel completo (fase 3) hasta esta. De las
        // sesiones resumidas, sus pares guardados.
        const fase3 = historial.slice(0, k + 1).filter((hh) => conIndicadores(hh.sesion.modo_fase, config));
        const pares = fase3.flatMap((hh) => (hh.resumen ? (hh.resumen.por_actividad?.[a]?.pares ?? []) : paresACT07(hh.ensayos.filter((x) => x.actividad === a), reglas)));
        for (const l of lecturasDePares(pares)) lecturas.push(frase(plantillas, l.id, l.valores));
      }
      // Etapa 3: distribución de los tiempos de la actividad (solo con los ensayos a la mano).
      const histograma = graficas && h.ensayos.length ? histogramaSVG({ titulo: 'Distribución de los tiempos de respuesta', tiempos: h.ensayos.filter((r) => r.actividad === a && validoLatencia(r)).map(rtDe) }) : '';
      return `<h4 data-plantilla="ETQ-12">${esc(texto(plantillas, 'ETQ-12', { actividad: fichas[a]?.nombre ? `${a} ${fichas[a].nombre}` : a }))}</h4>${lecturas.join('')}${histograma}
        <ul class="panel-indicadores">${xs.map((x) => indicadorHTML(plantillas, x, { banda: bandaDe(a, x.indicador), calidad, marcas: h.sesion.marcas_observacion, hayBase: Boolean(bandas), persistente: persisteAqui(a, x.indicador), graficas, conEnsayos: h.ensayos.length > 0 })).join('')}</ul>`;
    });
    partes.push(`<section class="panel-seccion"><h3 data-plantilla="ETQ-04">${esc(texto(plantillas, 'ETQ-04'))}</h3>${bandas ? '' : frase(plantillas, 'PNL-05')}${bandas && otra ? frase(plantillas, 'PNL-10') : ''}${frase(plantillas, 'PNL-07')}${bloques.join('')}</section>`);
    // Cambios que persisten (Modelo 6.4).
    const persistentes = bandas
      ? actividades.flatMap((a) => ORDEN_NUCLEO.map((id) => [id, persisteAqui(a, id)]).filter(([, lado]) => lado).map(([id, lado]) => frase(plantillas, lado === 'arriba' ? 'CMP-05' : 'CMP-09', { indicador: `${a} · ${NOMBRES[id]}` }, 'li')))
      : [];
    partes.push(`<section class="panel-seccion"><h3 data-plantilla="ETQ-05">${esc(texto(plantillas, 'ETQ-05'))}</h3>${bandas ? (persistentes.length ? `<ul>${persistentes.join('')}</ul>` : frase(plantillas, 'PNL-06')) : frase(plantillas, 'PNL-05')}</section>`);
    // Ítems dominados: lista y ritmo (A9).
    const dom = actividades
      .map((a) => h.indicadores.find((x) => x.actividad === a && x.indicador === 'A9'))
      .filter((x) => x?.detalle)
      .map((x) => {
        const nuevos = x.detalle.nuevos ?? [];
        const linea = nuevos.length
          ? frase(plantillas, 'DOM-01', { actividad: x.actividad, dominados: x.detalle.dominados, nuevos: nuevos.length, ritmo: numero(x.valor, 1) })
          : frase(plantillas, 'DOM-02', { actividad: x.actividad, dominados: x.detalle.dominados });
        const lectura = x.actividad === 'ACT-02' && nuevos.length ? frase(plantillas, 'LEC-07', { n: nuevos.length }) : '';
        return linea + lectura + (nuevos.length ? frase(plantillas, 'DOM-03', { lista: nuevos.join(', ') }) : '');
      });
    partes.push(`<section class="panel-seccion"><h3 data-plantilla="ETQ-06">${esc(texto(plantillas, 'ETQ-06'))}</h3>${dom.join('')}</section>`);
    // Resumen de la fase (A11 y A12, decisión R8).
    const fase = h.indicadores.filter((x) => x.ambito === 'fase').map((x) =>
      x.disponible
        ? frase(plantillas, 'FAS-01', { indicador: NOMBRES[x.indicador], valor: numero(x.valor), unidad: '', n: `${x.n}` })
        : frase(plantillas, 'FAS-02', { indicador: NOMBRES[x.indicador] }),
    );
    partes.push(`<section class="panel-seccion"><h3 data-plantilla="ETQ-10">${esc(texto(plantillas, 'ETQ-10'))}</h3>${fase.join('')}</section>`);
  }
  // Resultados del entorno de análisis (Arquitectura 8.2 y 11): llegan con la configuración firmada
  // (decisión D6), con su fecha de cálculo. Sin ellos, «todavía no hay un resultado».
  const modalidades = (resultados?.mejor_modalidad ?? []).map((m) =>
    m.modalidad === 'sin_diferencia' ? frase(plantillas, 'MOD-02', { actividad: fichas[m.actividad]?.nombre ? `${m.actividad} ${fichas[m.actividad].nombre}` : m.actividad, fecha: m.fecha }) : frase(plantillas, 'MOD-01', { actividad: fichas[m.actividad]?.nombre ? `${m.actividad} ${fichas[m.actividad].nombre}` : m.actividad, modalidad: m.modalidad, fecha: m.fecha }),
  );
  const nivelB = (resultados?.nivel_b ?? []).map((b) => frase(plantillas, 'NVB-01', { parametro: b.parametro, valor: numero(b.valor), inferior: numero(b.ic_inferior), superior: numero(b.ic_superior), fecha: b.fecha }));
  partes.push(`<section class="panel-seccion"><h3 data-plantilla="ETQ-07">${esc(texto(plantillas, 'ETQ-07'))}</h3>${modalidades.join('') || frase(plantillas, 'PNL-04')}</section>`);
  partes.push(`<section class="panel-seccion"><h3 data-plantilla="ETQ-08">${esc(texto(plantillas, 'ETQ-08'))}</h3>${nivelB.join('') || frase(plantillas, 'PNL-04')}</section>`);
  partes.push(adaptacionesHTML(plantillas, h.sesion));
  return partes.join('');
}

// Lista de sesiones del niño (historial resumido, H5.1): número, modo, ensayos, calidad y duración.
export function historialHTML(plantillas, historial, { config, fichas = {}, enlace = (k) => `#panel?sesion=${k}` }) {
  if (!historial.length) return frase(plantillas, 'PNL-03');
  return `<h2 data-plantilla="ETQ-02">${esc(texto(plantillas, 'ETQ-02'))}</h2>
    <ul class="panel-sesiones">${historial
      .map((h, k) => {
        const r = resumenDeSesion(h, fichas);
        return `<li><span data-plantilla="ETQ-11">${esc(texto(plantillas, 'ETQ-11', { numero: h.numero, modo: config?.modos?.[h.sesion.modo_fase]?.nombre ?? h.sesion.modo_fase ?? '—' }))}</span>
          ${frase(plantillas, 'RES-02', r)}${frase(plantillas, 'RES-03', { calidad: numero(r.calidad) })}${frase(plantillas, 'RES-04', r)}
          <a class="boton" href="${esc(enlace(k))}" data-plantilla="ETQ-16">${esc(texto(plantillas, 'ETQ-16'))}</a></li>`;
      })
      .join('')}</ul>`;
}

// Evolución de los indicadores del niño (etapa 3; fuera del modo de estudio). Solo las sesiones con
// panel completo (en el estudio, la fase 3: R16), con su intervalo y la banda de la línea base.
// Describe la serie; no dice si mejoró o empeoró (R17).
export const EVOLUCION = ['A1', 'A5', 'A2', 'A4'];

// Series de los indicadores del niño: por actividad e indicador, un punto por sesión visible (panel
// completo y calidad suficiente) con su valor, intervalo, n, la banda de la línea base y el lado
// fuera de ella. La usan la gráfica de evolución y el redactor (etapa 5).
export function seriesDelNino(historial, { config, indicadores = EVOLUCION }) {
  const bandas = bandasDeLineaBase(historial);
  const visibles = historial.filter((h) => conIndicadores(h.sesion.modo_fase, config) && !calidadBaja(calidadDe(h) ?? 0));
  const actividades = [...new Set(visibles.flatMap((h) => h.indicadores.filter((x) => x.actividad && x.ambito === 'sesion').map((x) => x.actividad)))].sort();
  const out = {};
  for (const a of actividades) {
    for (const id of indicadores) {
      const puntos = visibles.map((h) => {
        const x = h.indicadores.find((i) => i.actividad === a && i.indicador === id && i.disponible);
        const otra = TIEMPO.has(id) && enOtraTableta(historial, h);
        const bruta = otra ? null : bandas?.get(`${a}|${id}`);
        const banda = limitesDeBanda(bruta, x?.n);
        return { sesion: h.numero, valor: x?.valor ?? null, inferior: x?.ic_inferior ?? null, superior: x?.ic_superior ?? null, n: x?.n ?? null, banda, fuera: x ? ladoFuera(x.valor, bruta, x.n) : null };
      });
      if (puntos.some((p) => p.valor !== null)) (out[a] ??= {})[id] = puntos;
    }
  }
  return { lineaBase: Boolean(bandas), visibles: visibles.length, actividades: out };
}

// Evolución de los indicadores del niño (etapa 3; fuera del modo de estudio). Solo las sesiones con
// panel completo (en el estudio, la fase 3: R16), con su intervalo y la banda de la línea base.
// Describe la serie; no dice si mejoró o empeoró (R17).
export function evolucionHTML(historial, { config, fichas = {} }) {
  const series = seriesDelNino(historial, { config });
  const bloques = Object.entries(series.actividades).map(([a, porId]) => {
    const figuras = EVOLUCION.filter((id) => porId[id]).map((id) => evolucionSVG({ titulo: NOMBRES[id], unidad: (UNIDAD[id] ?? '').trim(), puntos: porId[id], proporcion: PROPORCIONES.has(id) })).join('');
    return `<section class="evolucion-actividad"><h3>${esc(fichas[a]?.nombre ? `${a} ${fichas[a].nombre}` : a)}</h3><div class="graficas">${figuras}</div></section>`;
  }).join('');
  if (!bloques) return '';
  return `<section class="panel-evolucion" data-evolucion><h2>Evolución de los indicadores</h2>
    <p class="ayuda">Un punto por sesión con indicadores, con su intervalo de 95 %. ${series.lineaBase ? 'La franja gris es su variación habitual en la línea base (las 5 primeras sesiones válidas de la fase 1).' : 'Todavía no hay línea base: sin franja de variación habitual.'} Una variación dentro de la franja no indica cambio; un punto fuera no basta para hablar de cambio (se necesitan 2 sesiones seguidas del mismo lado).</p>
    ${bloques}</section>`;
}

// Marca del terapeuta lista para guardar (H5.5): solo datos; nunca cambia parámetros.
export const marcaRegistro = ({ actividad, indicador, coincide, comentario = '', hora }) => ({
  actividad,
  indicador,
  coincide: Boolean(coincide),
  comentario: String(comentario).slice(0, 120),
  hora,
});
