// Modelos generativos del tiempo de respuesta (Documento Maestro, anexo M2; tanda 15, modo clínico):
// ex-Gaussiana (M2.1) y difusión EZ (M2.2). Describen la forma de los tiempos de un niño en una
// actividad; no deciden nada y no se interpretan como un proceso único (ver los límites en el README).
import { nelderMead, logPhi, generador, media, varianza, intervalo } from './numerico.js';

// Mínimos de datos (M0.2; resumen de evidencia del proyecto «Can ex-Gaussian tau and drift-diffusion
// parameters…», 8 oct 2026): τ necesita la cola de la distribución, así que pide más ensayos.
export const MINIMO_EXGAUSS = 150;
export const MINIMO_EZ = 100;
export const REMUESTRAS = 200;

// ln f(x; μ, σ, τ) de la ex-Gaussiana.
export function logDensidadExGauss(x, mu, sigma, tau) {
  return -Math.log(tau) + (mu - x) / tau + (sigma * sigma) / (2 * tau * tau) + logPhi((x - mu) / sigma - sigma / tau);
}

// Ajuste por máxima verosimilitud (Nelder–Mead en μ, ln σ, ln τ), con arranque por momentos.
export function ajustarExGauss(xs) {
  const m = media(xs);
  const s = Math.sqrt(varianza(xs));
  const asim = xs.reduce((a, x) => a + ((x - m) / s) ** 3, 0) / xs.length;
  const tau0 = Math.max(0.1 * s, s * Math.cbrt(Math.max(asim, 0.05) / 2));
  const sigma0 = Math.sqrt(Math.max(s * s - tau0 * tau0, (0.2 * s) ** 2));
  const nll = ([mu, ls, lt]) => {
    const sigma = Math.exp(ls);
    const tau = Math.exp(lt);
    let t = 0;
    for (const x of xs) t -= logDensidadExGauss(x, mu, sigma, tau);
    return Number.isFinite(t) ? t : 1e300;
  };
  const r = nelderMead(nll, [m - tau0, Math.log(sigma0), Math.log(tau0)], { paso: 0.3, iteraciones: 800 });
  return { mu: r.x[0], sigma: Math.exp(r.x[1]), tau: Math.exp(r.x[2]), logverosimilitud: -r.valor };
}

const r1 = (x) => Math.round(x * 10) / 10;

// τ, μ y σ con intervalo bootstrap (semilla fija). tiempos en ms.
export function exGaussiana(tiempos, { semilla = 'exgauss', remuestras = REMUESTRAS, minimo = MINIMO_EXGAUSS } = {}) {
  const n = tiempos.length;
  if (n < minimo) return { disponible: false, n, motivo: `Hacen falta ${minimo} tiempos válidos de la actividad; hay ${n}.` };
  const p = ajustarExGauss(tiempos);
  const u = generador(semilla);
  const reps = { mu: [], sigma: [], tau: [] };
  for (let b = 0; b < remuestras; b++) {
    const m = Array.from({ length: n }, () => tiempos[Math.floor(u() * n)]);
    const q = ajustarExGauss(m);
    for (const k of Object.keys(reps)) reps[k].push(q[k]);
  }
  const conIC = (k) => ({ valor: r1(p[k]), ic: intervalo(reps[k])?.map(r1) ?? null });
  return { disponible: true, n, mu: conIC('mu'), sigma: conIC('sigma'), tau: conIC('tau') };
}

// Difusión EZ (Wagenmakers, van der Maas y Grasman, 2007). pc: proporción de aciertos; vrt y mrt:
// varianza (s²) y media (s) de los tiempos de los aciertos. Con pc = 1, 0 o 0.5 se corrige pc con
// la regla de los autores (medio error o medio acierto): pc = 1 − 1/(2n).
export function ez({ pc, vrt, mrt, n, s = 0.1 }) {
  let p = pc;
  if (p >= 1) p = 1 - 1 / (2 * n);
  if (p <= 0) p = 1 / (2 * n);
  if (p === 0.5) p = 0.5 + 1 / (2 * n);
  const L = Math.log(p / (1 - p));
  const x = (L * (p * p * L - p * L + p - 0.5)) / vrt;
  const v = Math.sign(p - 0.5) * s * Math.pow(x, 0.25);
  const a = (s * s * L) / v;
  const y = (-v * a) / (s * s);
  const mdt = (a / (2 * v)) * ((1 - Math.exp(y)) / (1 + Math.exp(y)));
  return { v, a, ter: mrt - mdt };
}

// EZ con intervalo bootstrap. ensayos: [{ acierto, tiempo_ms }] de una tarea de dos opciones.
export function difusion(ensayos, { semilla = 'ez', remuestras = REMUESTRAS, minimo = MINIMO_EZ } = {}) {
  const n = ensayos.length;
  if (n < minimo) return { disponible: false, n, motivo: `Hacen falta ${minimo} ensayos con respuesta en una tarea de dos opciones; hay ${n}.` };
  const calcular = (lista) => {
    const ac = lista.filter((e) => e.acierto).map((e) => e.tiempo_ms / 1000);
    if (ac.length < 10) return null;
    const r = ez({ pc: ac.length / lista.length, vrt: varianza(ac), mrt: media(ac), n: lista.length });
    return Object.values(r).every(Number.isFinite) ? r : null;
  };
  const p = calcular(ensayos);
  if (!p) return { disponible: false, n, motivo: 'Con estos datos el modelo no tiene solución (muy pocos aciertos o varianza nula).' };
  const u = generador(semilla);
  const reps = { v: [], a: [], ter: [] };
  for (let b = 0; b < remuestras; b++) {
    const q = calcular(Array.from({ length: n }, () => ensayos[Math.floor(u() * n)]));
    if (q) for (const k of Object.keys(reps)) reps[k].push(q[k]);
  }
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const conIC = (k) => ({ valor: r3(p[k]), ic: intervalo(reps[k])?.map(r3) ?? null });
  return { disponible: true, n, v: conIC('v'), a: conIC('a'), ter: conIC('ter') };
}
