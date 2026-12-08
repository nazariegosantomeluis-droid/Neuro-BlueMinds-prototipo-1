// Capa longitudinal (Documento Maestro, anexos M8 y M13; tanda 15, modo clínico).
// - Tendencia (M8.1): modelo de tendencia lineal local con filtro de Kalman: nivel y pendiente por
//   sesión con su incertidumbre. El ruido de observación se estima con la MAD de las diferencias; los
//   ruidos del nivel y de la pendiente son parámetros declarados (proporciones del de observación).
// - Cambio fiable (M8.2): RCI de Jacobson y Truax y su versión ajustada por práctica (Chelune). Sin la
//   fiabilidad test-retest del piloto no se calcula (Modelo 6.3: sin índice de cambio fiable hasta
//   tener fiabilidad ≥ 0.75).
// - Puntos de cambio (M8.4): segmentación binaria de la media con penalización BIC.
// - Red de indicadores (M13): correlaciones parciales con contracción entre los indicadores por
//   sesión, con intervalo bootstrap por sesiones. Exploratoria: con un solo niño y pocas sesiones es
//   inestable (M13.5).
import { generador, intervalo, media, varianza, inversa } from './numerico.js';

export const PARAMETROS_TENDENCIA = { ruidoNivel: 0.1, ruidoPendiente: 0.01 };
export const MINIMO_TENDENCIA = 4;
export const FIABILIDAD_MINIMA = 0.75;
export const MINIMO_RED = 15;

const madDe = (xs) => {
  const o = [...xs].sort((a, b) => a - b);
  const med = o[Math.floor(o.length / 2)];
  const d = xs.map((x) => Math.abs(x - med)).sort((a, b) => a - b);
  return 1.4826 * d[Math.floor(d.length / 2)];
};

// ys: valores por sesión, en orden (null = sin dato: el filtro solo predice).
export function tendencia(ys, { parametros = PARAMETROS_TENDENCIA, minimo = MINIMO_TENDENCIA } = {}) {
  const obs = ys.filter((y) => y !== null && Number.isFinite(y));
  if (obs.length < minimo) return { disponible: false, n: obs.length, motivo: `Hacen falta ${minimo} sesiones con el indicador; hay ${obs.length}.` };
  const dif = obs.slice(1).map((y, i) => y - obs[i]);
  const sigmaE2 = Math.max((madDe(dif) / Math.SQRT2) ** 2, 1e-9);
  const q1 = parametros.ruidoNivel * sigmaE2;
  const q2 = parametros.ruidoPendiente * sigmaE2;
  let x = [obs[0], 0];
  let P = [[sigmaE2 * 10, 0], [0, sigmaE2]];
  const salida = [];
  for (const y of ys) {
    // Predicción: x = F x, P = F P F' + Q, con F = [[1, 1], [0, 1]].
    x = [x[0] + x[1], x[1]];
    P = [
      [P[0][0] + 2 * P[0][1] + P[1][1] + q1, P[0][1] + P[1][1]],
      [P[0][1] + P[1][1], P[1][1] + q2],
    ];
    if (y !== null && Number.isFinite(y)) {
      const S = P[0][0] + sigmaE2;
      const K = [P[0][0] / S, P[0][1] / S];
      const e = y - x[0];
      x = [x[0] + K[0] * e, x[1] + K[1] * e];
      P = [
        [(1 - K[0]) * P[0][0], (1 - K[0]) * P[0][1]],
        [P[0][1] - K[1] * P[0][0], P[1][1] - K[1] * P[0][1]],
      ];
    }
    salida.push({ nivel: x[0], nivelIC: [x[0] - 1.96 * Math.sqrt(P[0][0]), x[0] + 1.96 * Math.sqrt(P[0][0])], pendiente: x[1], pendienteIC: [x[1] - 1.96 * Math.sqrt(P[1][1]), x[1] + 1.96 * Math.sqrt(P[1][1])] });
  }
  return { disponible: true, n: obs.length, ruidoObservacion: Math.sqrt(sigmaE2), serie: salida, ultimo: salida[salida.length - 1] };
}

// RCI (Jacobson y Truax, 1991) y ajustado por práctica (Chelune et al., 1993): sd y fiabilidad de la
// línea base; practica = cambio medio esperado entre aplicaciones (0 si no se conoce).
export function cambioFiable({ pre, post, sd, fiabilidad = null, practica = 0 }) {
  if (fiabilidad === null || !Number.isFinite(fiabilidad)) return { disponible: false, motivo: 'Falta la fiabilidad test-retest del estudio piloto (Modelo 6.3).' };
  if (fiabilidad < FIABILIDAD_MINIMA) return { disponible: false, motivo: `La fiabilidad (${fiabilidad}) es menor de ${FIABILIDAD_MINIMA}.` };
  const eem = sd * Math.sqrt(1 - fiabilidad);
  const sdif = Math.SQRT2 * eem;
  const rci = (post - pre - practica) / sdif;
  return { disponible: true, rci, fiable: Math.abs(rci) > 1.96, eem, sdif };
}

// Segmentación binaria de la media con penalización BIC (varianza común estimada con la MAD de las
// diferencias). Devuelve los índices (0-based) donde empieza un tramo nuevo.
export function puntosDeCambio(ys, { minimoTramo = 3, maximo = 3 } = {}) {
  const n = ys.length;
  if (n < 2 * minimoTramo) return [];
  const dif = ys.slice(1).map((y, i) => y - ys[i]);
  const s2 = Math.max((madDe(dif) / Math.SQRT2) ** 2, 1e-9);
  const costo = (a, b) => {
    const seg = ys.slice(a, b);
    const m = media(seg);
    return seg.reduce((s, y) => s + (y - m) ** 2, 0) / s2;
  };
  const penal = 2 * Math.log(n);
  const cortes = [];
  const partir = (a, b) => {
    if (cortes.length >= maximo || b - a < 2 * minimoTramo) return;
    const total = costo(a, b);
    let mejor = null;
    for (let k = a + minimoTramo; k <= b - minimoTramo; k++) {
      const g = total - costo(a, k) - costo(k, b);
      if (!mejor || g > mejor.g) mejor = { k, g };
    }
    if (mejor && mejor.g > penal) {
      cortes.push(mejor.k);
      partir(a, mejor.k);
      partir(mejor.k, b);
    }
  };
  partir(0, n);
  return cortes.sort((a, b) => a - b);
}

// Correlaciones parciales con contracción hacia la identidad (λ fijo) de una matriz sesiones ×
// indicadores (sin datos faltantes). Intervalos por bootstrap de sesiones.
export function redDeIndicadores(filas, nombres, { minimo = MINIMO_RED, lambda = 0.2, semilla = 'red', remuestras = 300 } = {}) {
  const completas = filas.filter((f) => nombres.every((k) => Number.isFinite(f[k])));
  if (completas.length < minimo) return { disponible: false, n: completas.length, motivo: `Hacen falta ${minimo} sesiones con todos los indicadores; hay ${completas.length}.` };
  const parciales = (lista) => {
    const z = nombres.map((k) => {
      const xs = lista.map((f) => f[k]);
      const m = media(xs);
      const s = Math.sqrt(varianza(xs)) || 1;
      return xs.map((x) => (x - m) / s);
    });
    const p = nombres.length;
    const R = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => (i === j ? 1 : (1 - lambda) * (z[i].reduce((s, x, k) => s + x * z[j][k], 0) / (lista.length - 1)))));
    const K = inversa(R);
    if (!K) return null;
    const out = {};
    for (let i = 0; i < p; i++) for (let j = i + 1; j < p; j++) out[`${nombres[i]}~${nombres[j]}`] = -K[i][j] / Math.sqrt(K[i][i] * K[j][j]);
    return out;
  };
  const base = parciales(completas);
  const u = generador(semilla);
  const reps = Object.fromEntries(Object.keys(base).map((k) => [k, []]));
  for (let b = 0; b < remuestras; b++) {
    const q = parciales(Array.from({ length: completas.length }, () => completas[Math.floor(u() * completas.length)]));
    if (q) for (const k of Object.keys(reps)) if (Number.isFinite(q[k])) reps[k].push(q[k]);
  }
  const aristas = Object.entries(base).map(([k, v]) => {
    const ic = intervalo(reps[k]);
    const [a, b] = k.split('~');
    return { a, b, peso: Math.round(v * 1000) / 1000, ic: ic?.map((x) => Math.round(x * 1000) / 1000) ?? null, estable: Boolean(ic && (ic[0] > 0 || ic[1] < 0)) };
  });
  return { disponible: true, n: completas.length, aristas };
}
