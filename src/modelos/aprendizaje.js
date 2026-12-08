// Modelos de aprendizaje (Documento Maestro, anexo M4; tanda 15, modo clínico).
// - Refuerzo (M4.3): Rescorla–Wagner con dos tasas (α⁺ tras un resultado mejor de lo esperado, α⁻
//   tras uno peor) y elección softmax con temperatura inversa β, por máxima verosimilitud sobre las
//   elecciones de ACT-12 (dos cofres). Errores estándar por aproximación de Laplace.
// - Curva de adquisición (M4.1): P(t) = g + (λ − g)(1 − e^{−αt}) sobre las presentaciones sucesivas
//   de los ítems de una actividad, con g = 1/opciones.
// - Retención (M4.5): R(Δ) = R∞ + (1 − R∞)e^{−Δ/T} con los aciertos de las reapariciones a 1, 3 y 7
//   sesiones (Catálogo 7.2).
import { nelderMead, hessiana, inversa, generador, intervalo } from './numerico.js';

export const MINIMO_REFUERZO = 40;
export const MINIMO_CURVA = 60;
// α acotada: con más de 5 por presentación el ítem se aprende en la primera; mayor no se distingue.
export const ALFA_MAXIMA = 5;
export const MINIMO_RETENCION = { demoras: 3, ensayosPorDemora: 5 };

const sig = (x) => 1 / (1 + Math.exp(-x));
const logit = (p) => Math.log(p / (1 - p));
const r3 = (x) => Math.round(x * 1000) / 1000;

// elecciones: [{ opcion: 0|1, recompensa: 0|1 }] en orden. Devuelve −ln L para α⁺, α⁻ y β.
export function nllRefuerzo(elecciones, alfaMas, alfaMenos, beta) {
  const Q = [0.5, 0.5];
  let nll = 0;
  for (const { opcion, recompensa } of elecciones) {
    const p1 = sig(beta * (Q[1] - Q[0]));
    const p = opcion === 1 ? p1 : 1 - p1;
    nll -= Math.log(Math.min(Math.max(p, 1e-12), 1));
    const delta = recompensa - Q[opcion];
    Q[opcion] += (delta >= 0 ? alfaMas : alfaMenos) * delta;
  }
  return nll;
}

export function refuerzo(elecciones, { minimo = MINIMO_REFUERZO } = {}) {
  const n = elecciones.length;
  if (n < minimo) return { disponible: false, n, motivo: `Hacen falta ${minimo} elecciones; hay ${n}.` };
  // Parámetros transformados: α en logit, β en ln (β entre ~0.05 y ~50).
  const f = ([a, b, c]) => nllRefuerzo(elecciones, sig(a), sig(b), Math.exp(c));
  let mejor = null;
  for (const inicio of [[0, 0, 1], [-1, 1, 1.5], [1, -1, 0.5], [-2, -2, 2], [2, 2, 0]]) {
    const r = nelderMead(f, inicio, { paso: 0.8, iteraciones: 500 });
    if (!mejor || r.valor < mejor.valor) mejor = r;
  }
  const [a, b, c] = mejor.x;
  const nllAzar = n * Math.log(2);
  // Intervalos por Laplace en la escala transformada, devueltos a la escala original.
  const cov = inversa(hessiana(f, mejor.x));
  const ic = (k, trans) => {
    const se = cov && cov[k][k] > 0 ? Math.sqrt(cov[k][k]) : null;
    return se ? [r3(trans(mejor.x[k] - 1.96 * se)), r3(trans(mejor.x[k] + 1.96 * se))] : null;
  };
  return {
    disponible: true,
    n,
    alfaMas: { valor: r3(sig(a)), ic: ic(0, sig) },
    alfaMenos: { valor: r3(sig(b)), ic: ic(1, sig) },
    beta: { valor: r3(Math.exp(c)), ic: ic(2, Math.exp) },
    asimetria: r3(sig(a) - sig(b)),
    // Pseudo-R² de McFadden frente a elegir al azar.
    pseudoR2: r3(1 - mejor.valor / nllAzar),
  };
}

// presentaciones: [{ t: presentación 1, 2, …, acierto, g }]. Ajuste por máxima verosimilitud
// binomial de λ y α (g fijo); intervalo por bootstrap de ítems.
export function curvaDeAdquisicion(porItem, { minimo = MINIMO_CURVA, semilla = 'curva', remuestras = 200 } = {}) {
  const todas = porItem.flat();
  const n = todas.length;
  if (n < minimo) return { disponible: false, n, motivo: `Hacen falta ${minimo} presentaciones con respuesta; hay ${n}.` };
  const ajustar = (lista) => {
    const g = lista.reduce((s, e) => s + e.g, 0) / lista.length;
    const f = ([l, a]) => {
      const lam = g + (1 - g) * sig(l);
      const alfa = ALFA_MAXIMA * sig(a);
      let nll = 0;
      for (const e of lista) {
        const p = Math.min(Math.max(e.g + (lam - e.g) * (1 - Math.exp(-alfa * (e.t - 1))), 1e-9), 1 - 1e-9);
        nll -= e.acierto ? Math.log(p) : Math.log(1 - p);
      }
      return nll;
    };
    const r = nelderMead(f, [1, logit(0.5 / ALFA_MAXIMA)], { paso: 0.7 });
    return { lambda: g + (1 - g) * sig(r.x[0]), alfa: ALFA_MAXIMA * sig(r.x[1]) };
  };
  const p = ajustar(todas);
  const u = generador(semilla);
  const reps = { lambda: [], alfa: [] };
  for (let b = 0; b < remuestras; b++) {
    const m = Array.from({ length: porItem.length }, () => porItem[Math.floor(u() * porItem.length)]).flat();
    if (!m.length) continue;
    const q = ajustar(m);
    reps.lambda.push(q.lambda);
    reps.alfa.push(q.alfa);
  }
  return { disponible: true, n, items: porItem.length, lambda: { valor: r3(p.lambda), ic: intervalo(reps.lambda)?.map(r3) ?? null }, alfa: { valor: r3(p.alfa), ic: intervalo(reps.alfa)?.map(r3) ?? null } };
}

// reapariciones: [{ demora: sesiones, acierto }]. R(0) = 1 (el ítem estaba dominado).
export function retencion(reapariciones, { minimo = MINIMO_RETENCION, semilla = 'retencion', remuestras = 200 } = {}) {
  const porDemora = new Map();
  for (const r of reapariciones) porDemora.set(r.demora, [...(porDemora.get(r.demora) ?? []), r.acierto ? 1 : 0]);
  const suficientes = [...porDemora].filter(([, xs]) => xs.length >= minimo.ensayosPorDemora);
  if (suficientes.length < minimo.demoras)
    return { disponible: false, n: reapariciones.length, motivo: `Hacen falta reapariciones en ${minimo.demoras} demoras distintas, con ${minimo.ensayosPorDemora} o más cada una.` };
  const ajustar = (lista) => {
    const f = ([r, lt]) => {
      const rinf = sig(r);
      const T = Math.exp(lt);
      let nll = 0;
      for (const e of lista) {
        const p = Math.min(Math.max(rinf + (1 - rinf) * Math.exp(-e.demora / T), 1e-9), 1 - 1e-9);
        nll -= e.acierto ? Math.log(p) : Math.log(1 - p);
      }
      return nll;
    };
    const r = nelderMead(f, [0, Math.log(3)], { paso: 0.7 });
    return { rinf: sig(r.x[0]), T: Math.exp(r.x[1]) };
  };
  const p = ajustar(reapariciones);
  const u = generador(semilla);
  const reps = { rinf: [], T: [] };
  for (let b = 0; b < remuestras; b++) {
    const q = ajustar(Array.from({ length: reapariciones.length }, () => reapariciones[Math.floor(u() * reapariciones.length)]));
    reps.rinf.push(q.rinf);
    reps.T.push(q.T);
  }
  const porcentajes = Object.fromEntries([...porDemora].sort(([a], [b]) => a - b).map(([d, xs]) => [d, { aciertos: xs.reduce((s, x) => s + x, 0), n: xs.length }]));
  return { disponible: true, n: reapariciones.length, porDemora: porcentajes, rinf: { valor: r3(p.rinf), ic: intervalo(reps.rinf)?.map(r3) ?? null }, T: { valor: r3(p.T), ic: intervalo(reps.T)?.map(r3) ?? null } };
}

export { logit };
