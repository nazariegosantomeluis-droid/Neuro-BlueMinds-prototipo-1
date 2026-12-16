// MOD-28 · Robustez de la decisión de dificultad (etapa 3, lote L10). Lógica pura, sin DOM.
//
// MOD-20 decide si la banda «parece fácil», «adecuada» o «difícil» con la posterior Beta de la
// precisión sin apoyo. Este componente NO cambia esa decisión ni respalda recomendaciones (uso
// «descriptivo»; la regla R7 lo impediría). Le dice al profesional qué tan firme es, con tres análisis:
//
//   1. Margen: cuántas respuestas más en sentido contrario harían que la parte de precisión de la
//      decisión cambiara (por ejemplo, «con 2 errores más dejaría de parecer fácil»).
//   2. Sensibilidad a la previa: la misma decisión con cuatro previas razonables, no solo la uniforme
//      del motor. Si cambia con alguna, la decisión depende de un supuesto y no solo de los datos.
//   3. Predicción: cuántos aciertos se esperan en las próximas 10 respuestas en la misma banda
//      (beta-binomial posterior, intervalo central del 80 %). Sirve para comparar después lo que pasó.
//
// Solo analiza la parte de precisión: las omisiones, el apoyo, la tendencia y la calidad, que MOD-20
// también usa, quedan como están. Ninguna salida es un rasgo del niño ni una causa.
import { betaCDF } from '../indicadores/estadistica.js';
import { PARAMETROS_MOTOR as M } from './parametros.js';

export const VERSION_ROBUSTEZ = 'MOD-28 1.0.0';
export const MARGEN_FRAGIL = 2; // con 2 respuestas o menos en contra, el margen es estrecho
// Hallazgo del lote L10: con la ventana de 20 respuestas, el umbral alto y la certeza de 0.8, toda
// decisión «parece fácil» queda a 1 o 2 errores de cambiar, con 2, 3, 4 o 6 opciones. Es prudencia
// del motor (subir exige casi todo acierto), no un error; se lleva a la revisión de especialistas.
export const PREDICCION = Object.freeze({ respuestas: 10, nivel: 0.8 });
const TOPE = 60;

// Previas con parámetros enteros (betaCDF las exige): la del motor y tres alternativas.
export const PREVIAS = Object.freeze([
  Object.freeze({ id: 'uniforme', a: 1, b: 1, nombre: 'Uniforme, Beta(1, 1): la que usa el motor' }),
  Object.freeze({ id: 'esceptica', a: 2, b: 2, nombre: 'Escéptica, Beta(2, 2): acerca la estimación al 50 %' }),
  Object.freeze({ id: 'baja', a: 1, b: 2, nombre: 'Inclinada hacia abajo, Beta(1, 2)' }),
  Object.freeze({ id: 'alta', a: 2, b: 1, nombre: 'Inclinada hacia arriba, Beta(2, 1)' }),
]);

export const LADOS = { facil: 'parece fácil', dificil: 'parece difícil', intermedia: 'entre los umbrales' };

// Lado de la decisión que depende solo de la precisión, con la regla de certeza del motor.
export function ladoPrecision(a, e, u, previa = PREVIAS[0], certeza = M.precision.certeza) {
  const pAlto = 1 - betaCDF(u.alto, previa.a + a, previa.b + e);
  const pBajo = betaCDF(u.bajo, previa.a + a, previa.b + e);
  const lado = pBajo > certeza ? 'dificil' : pAlto > certeza ? 'facil' : 'intermedia';
  return { lado, pAlto, pBajo };
}

// Menor número de respuestas añadidas (aciertos o errores) que cambia el lado; null si pasa del tope.
function cuantasHasta(a, e, u, { aciertos = 0, errores = 0 }, distinto, certeza = M.precision.certeza) {
  for (let k = 1; k <= TOPE; k += 1) {
    const { lado } = ladoPrecision(a + aciertos * k, e + errores * k, u, PREVIAS[0], certeza);
    if (distinto(lado)) return k;
  }
  return null;
}

// ln C(n, k) y ln B(x, y) con enteros, sin aproximaciones.
const lnFact = (() => {
  const t = [0];
  return (n) => {
    for (let i = t.length; i <= n; i += 1) t[i] = t[i - 1] + Math.log(i);
    return t[n];
  };
})();
const lnBeta = (x, y) => lnFact(x - 1) + lnFact(y - 1) - lnFact(x + y - 1);

// Distribución beta-binomial de los aciertos en m respuestas futuras, con posterior Beta(α, β) entera.
export function betaBinomial(m, alfa, beta) {
  const base = lnBeta(alfa, beta);
  return Array.from({ length: m + 1 }, (_, k) => Math.exp(lnFact(m) - lnFact(k) - lnFact(m - k) + lnBeta(alfa + k, beta + m - k) - base));
}

// Intervalo central: el menor k con acumulada ≥ (1 − nivel)/2 y el menor k con acumulada ≥ 1 − (1 − nivel)/2.
export function intervaloPredictivo(pmf, nivel = PREDICCION.nivel) {
  const cola = (1 - nivel) / 2;
  let acum = 0;
  let lo = null;
  let hi = null;
  pmf.forEach((p, k) => {
    acum += p;
    if (lo === null && acum >= cola - 1e-12) lo = k;
    if (hi === null && acum >= 1 - cola - 1e-12) hi = k;
  });
  return [lo ?? 0, hi ?? pmf.length - 1];
}

// perfil: la salida de perfilDeDificultad (MOD-20).
// certeza (F1): solo el laboratorio de reglas pasa otra; el motor usa siempre la suya.
export function robustezDificultad(perfil, { certeza = M.precision.certeza } = {}) {
  const base = { componente: 'MOD-28', version: VERSION_ROBUSTEZ, disponible: false };
  if (!perfil || !perfil.umbrales || !Number.isInteger(perfil.a) || !Number.isInteger(perfil.e)) return { ...base, motivo: 'Sin datos de precisión.' };
  if (perfil.estado === 'insuficiente' || perfil.estado === 'calidad_baja') return { ...base, motivo: 'MOD-20 no juzga la dificultad con estos datos; no hay decisión que analizar.' };
  const { a, e, umbrales: u } = perfil;
  const motor = ladoPrecision(a, e, u, PREVIAS[0], certeza);
  const lado = motor.lado;

  let margen;
  if (lado === 'facil') {
    const k = cuantasHasta(a, e, u, { errores: 1 }, (l) => l !== 'facil', certeza);
    margen = { hacia: 'errores', k, texto: k === null ? `Haría falta más de ${TOPE} errores seguidos para que deje de parecer fácil.` : `Con ${k} ${k === 1 ? 'error' : 'errores'} más, la precisión dejaría de parecer fácil.` };
  } else if (lado === 'dificil') {
    const k = cuantasHasta(a, e, u, { aciertos: 1 }, (l) => l !== 'dificil', certeza);
    margen = { hacia: 'aciertos', k, texto: k === null ? `Haría falta más de ${TOPE} aciertos seguidos para que deje de parecer difícil.` : `Con ${k} ${k === 1 ? 'acierto' : 'aciertos'} más, la precisión dejaría de parecer difícil.` };
  } else {
    const subir = cuantasHasta(a, e, u, { aciertos: 1 }, (l) => l === 'facil', certeza);
    const bajar = cuantasHasta(a, e, u, { errores: 1 }, (l) => l === 'dificil', certeza);
    const k = Math.min(subir ?? Infinity, bajar ?? Infinity);
    margen = { hacia: 'cualquiera', k: Number.isFinite(k) ? k : null, subir, bajar, texto: `Para parecer fácil harían falta ${subir ?? `más de ${TOPE}`} aciertos seguidos; para parecer difícil, ${bajar ?? `más de ${TOPE}`} errores seguidos.` };
  }

  const sensibilidad = PREVIAS.map((p) => ({ previa: p.id, nombre: p.nombre, ...ladoPrecision(a, e, u, p, certeza) }));
  const estable = sensibilidad.every((s) => s.lado === lado);

  const pmf = betaBinomial(PREDICCION.respuestas, 1 + a, 1 + e);
  const [lo, hi] = intervaloPredictivo(pmf);
  const prediccion = { respuestas: PREDICCION.respuestas, nivel: PREDICCION.nivel, intervalo: [lo, hi], texto: `Si se mantiene la banda, en las próximas ${PREDICCION.respuestas} respuestas sin apoyo se esperan entre ${lo} y ${hi} aciertos (intervalo del ${Math.round(100 * PREDICCION.nivel)} %).` };

  const fragil = (lado !== 'intermedia' && margen.k !== null && margen.k <= MARGEN_FRAGIL) || !estable;
  const firmeza = fragil ? 'estrecho' : 'amplio';
  const resumen = [
    `La parte de precisión de la decisión ${LADOS[lado]} con ${a + e} respuestas sin apoyo (${a} aciertos).`,
    margen.texto,
    estable ? 'Con las cuatro previas probadas sale lo mismo: no depende de la previa.' : `Con alguna de las previas probadas sale distinto (${sensibilidad.filter((s) => s.lado !== lado).map((s) => s.previa).join(', ')}): la decisión depende de un supuesto, no solo de los datos.`,
    prediccion.texto,
  ];
  return { ...base, disponible: true, lado, motor, margen, sensibilidad, estable, prediccion, fragil, firmeza, resumen, limite: 'Analiza solo la precisión sin apoyo. No cambia la recomendación ni describe una capacidad del niño.' };
}
