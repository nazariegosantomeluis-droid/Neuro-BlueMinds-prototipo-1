// Autoprueba de la tableta (tanda 13; decisión D7 propuesta). Medir el retraso del dedo a la pantalla
// pide hardware (H8.2) y se hace una vez por modelo de tableta, no en cada tableta vendida. Lo que sí se
// mide en software, en cada tableta y sin nada externo, es lo que el motor necesita para que los tiempos
// sean válidos:
//
// - cuadros de la pantalla: durante 3 s se cuentan los intervalos entre cuadros; un intervalo de k
//   periodos cuenta k − 1 cuadros perdidos (como `cuadros_perdidos` del registro). RNF-03: menos de 2 %;
// - frecuencia de la pantalla: 50 Hz o más (como la comprobación antes de cada bloque);
// - resolución del reloj del navegador (`performance.now`): 1 ms o menos;
// - retraso del audio que el navegador reporta (`AudioContext.outputLatency`, o `baseLatency`): se
//   guarda, no es criterio (su medición real es la de H8.2).
//
// Se corre al iniciar una sesión si la tableta no tiene una autoprueba vigente (misma versión de la
// aplicación, del navegador y de la autoprueba). Si no pasa, la tableta sirve para practicar, pero los
// indicadores de tiempo (A2, A3, A6 y A7) de sus sesiones no se calculan: quedan «no disponibles» con
// el motivo. Los aciertos, las omisiones y el dominio no dependen del reloj y se calculan igual.
import { PERIODO_MAX_MS } from './engine/quality.js';

export const VERSION_AUTOPRUEBA = '0.1.0';
export const AUTOPRUEBA_KEY = 'neuro-blueminds.autoprueba';
export const DURACION_MS = 3000;
export const CRITERIOS = { perdidosMax: 0.02, periodoMaxMs: PERIODO_MAX_MS, relojMaxMs: 1 };
export const TOLERANCIA_RELOJ_MS = 1e-6;
// Indicadores que dependen de los tiempos.
export const INDICADORES_DE_TIEMPO = ['A2', 'A3', 'A6', 'A7'];

const mediana = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const r = (x, d = 2) => (x === null || x === undefined ? null : Math.round(x * 10 ** d) / 10 ** d);

// marcas: tiempos de los cuadros (ms, en orden); resolucionMs: el menor salto positivo del reloj;
// audioMs: retraso del audio que reporta el navegador (o null).
export function evaluarAutoprueba({ marcas, resolucionMs, audioMs = null }) {
  const intervalos = marcas.slice(1).map((t, i) => t - marcas[i]).filter((x) => x > 0);
  const motivos = [];
  if (intervalos.length < 30) {
    return { apta: false, motivos: ['la pantalla dibujó muy pocos cuadros para medir'], periodo_ms: null, perdidos: null, cuadros: intervalos.length, proporcion_perdidos: null, resolucion_ms: r(resolucionMs, 3), audio_ms: r(audioMs, 1), version: VERSION_AUTOPRUEBA };
  }
  const periodo = mediana(intervalos);
  const pasos = intervalos.map((x) => Math.max(1, Math.round(x / periodo)));
  const perdidos = pasos.reduce((s, k) => s + (k - 1), 0);
  const cuadros = pasos.reduce((s, k) => s + k, 0);
  const proporcion = perdidos / cuadros;
  if (periodo > CRITERIOS.periodoMaxMs) motivos.push(`la pantalla se redibuja ${Math.round(1000 / periodo)} veces por segundo (${Math.round(1000 / periodo)} Hz, hercios); hacen falta al menos ${Math.round(1000 / CRITERIOS.periodoMaxMs)}`);
  if (proporcion >= CRITERIOS.perdidosMax) motivos.push(`perdió el ${(100 * proporcion).toFixed(1)} % de los cuadros de la pantalla, los que no alcanzó a dibujar a tiempo (el máximo es ${100 * CRITERIOS.perdidosMax} %)`);
  // Hallazgo de la revisión (DISP-22): restar dos lecturas grandes del reloj da, por redondeo de punto
  // flotante, 1,0000000002 ms aunque el reloj mida exactamente de 1 en 1 ms; se rechazaba un reloj
  // que cumple. La tolerancia es de una millonésima de milisegundo.
  if (!(resolucionMs > 0) || resolucionMs > CRITERIOS.relojMaxMs + TOLERANCIA_RELOJ_MS) motivos.push(`el reloj del navegador mide en pasos de ${r(resolucionMs, 3) ?? '—'} ms (milisegundos); para medir tiempos de respuesta hace falta que mida en pasos de ${CRITERIOS.relojMaxMs} ms o menos`);
  return {
    apta: !motivos.length,
    motivos,
    periodo_ms: r(periodo, 3),
    perdidos,
    cuadros,
    proporcion_perdidos: r(proporcion, 4),
    resolucion_ms: r(resolucionMs, 3),
    audio_ms: r(audioMs, 1),
    version: VERSION_AUTOPRUEBA,
  };
}

// Menor salto positivo del reloj en n lecturas seguidas.
export function resolucionDelReloj(ahora = () => performance.now(), n = 2000) {
  let menor = Infinity;
  let antes = ahora();
  for (let i = 0; i < n; i++) {
    const t = ahora();
    if (t > antes) menor = Math.min(menor, t - antes);
    antes = t;
  }
  return Number.isFinite(menor) ? menor : null;
}

// Retraso del audio que reporta el navegador, en ms (null si no lo reporta).
export async function retrasoDelAudio(Contexto = globalThis.AudioContext ?? globalThis.webkitAudioContext) {
  if (!Contexto) return null;
  let ctx = null;
  try {
    ctx = new Contexto();
    const s = ctx.outputLatency || ctx.baseLatency || null;
    return s ? s * 1000 : null;
  } catch {
    return null;
  } finally {
    ctx?.close?.().catch?.(() => {});
  }
}

// Corre la autoprueba en el navegador (DURACION_MS de cuadros).
export async function correrAutoprueba({ ms = DURACION_MS, raf = globalThis.requestAnimationFrame?.bind(globalThis), ahora = () => performance.now() } = {}) {
  const marcas = await new Promise((resolve) => {
    const xs = [];
    const paso = (t) => {
      xs.push(t);
      if (t - xs[0] < ms) raf(paso);
      else resolve(xs);
    };
    raf(paso);
  });
  return evaluarAutoprueba({ marcas, resolucionMs: resolucionDelReloj(ahora), audioMs: await retrasoDelAudio() });
}

// Firma de la tableta: si cambia el navegador, el modelo o la versión de la aplicación, se repite.
export const firmaDeTableta = ({ userAgent, modelo, version }) => `${modelo ?? ''}|${userAgent ?? ''}|${version ?? ''}|${VERSION_AUTOPRUEBA}`;
export const vigente = (registro, firma) => Boolean(registro && registro.firma === firma);

// Lo que se guarda en la fila de la sesión (`autoprueba` de sesiones.csv).
export const paraLaSesion = (registro) => (registro ? { apta: registro.resultado.apta, motivos: registro.resultado.motivos, fecha: registro.fecha, version: registro.resultado.version } : null);

// Indicadores de una sesión en una tableta que no pasó la autoprueba: los de tiempo quedan sin valor.
export function sinTiemposSiNoApta(x, autoprueba) {
  if (autoprueba?.apta !== false || !INDICADORES_DE_TIEMPO.includes(x.id)) return x;
  return { ...x, valor: null, ic: null, disponible: false, motivo: `la tableta no pasó la autoprueba (${(autoprueba.motivos ?? []).join('; ') || 'sin detalle'})` };
}
