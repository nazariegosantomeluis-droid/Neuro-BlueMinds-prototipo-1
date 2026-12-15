// Seguimiento bayesiano del conocimiento (Bayesian Knowledge Tracing; Corbett y Anderson, 1995).
// Lógica pura. Componente MOD-17 del registro de modelos (src/inteligencia/registro-modelos.js).
//
// Estado oculto binario por habilidad: aprendida (L) o no. En cada oportunidad:
//   P(L | acierto) = P(L)(1 − S) / [P(L)(1 − S) + (1 − P(L)) G]
//   P(L | error)   = P(L) S       / [P(L) S + (1 − P(L))(1 − G)]
//   P(L siguiente) = P(L | obs) + (1 − P(L | obs)) T
// G (adivinar) es el azar del ensayo, 1/opciones, no un parámetro libre. L0, T y S son declarados
// (src/inteligencia/parametros.js): sin datos de niños no se estiman. Por eso el resultado va con un
// intervalo de sensibilidad: el mínimo y el máximo de P(L) sobre una rejilla de parámetros
// plausibles. Un P(L) alto es un dominio ESTADÍSTICO en estas tareas, no una competencia.
import { PARAMETROS_MOTOR, azarDe } from './parametros.js';

export function paso(pL, acierto, { pT, pS, pG }) {
  const post = acierto ? (pL * (1 - pS)) / (pL * (1 - pS) + (1 - pL) * pG) : (pL * pS) / (pL * pS + (1 - pL) * (1 - pG));
  return post + (1 - post) * pT;
}

// secuencia: [{ acierto, opciones }] en orden. Devuelve P(L) tras la última oportunidad.
export function trazar(secuencia, { pL0, pT, pS }, azarPorDefecto = 0.5) {
  let pL = pL0;
  for (const o of secuencia) {
    const pG = o.opciones ? azarDe(o.opciones) : azarPorDefecto;
    // Modelo degenerado si G + S ≥ 1 (un acierto no daría información): se salta el ensayo.
    if (pG + pS >= 1) continue;
    pL = paso(pL, o.acierto, { pT, pS, pG });
  }
  return pL;
}

// Probabilidad de acertar la siguiente oportunidad.
export const prediccion = (pL, { pS }, opciones) => pL * (1 - pS) + (1 - pL) * azarDe(opciones);

// Resultado completo con su intervalo de sensibilidad.
export function seguimiento(secuencia, p = PARAMETROS_MOTOR.bkt) {
  const n = secuencia.length;
  if (!n) return { disponible: false, motivo: 'Sin respuestas sin apoyo registradas ensayo por ensayo.', n: 0 };
  const pL = trazar(secuencia, p);
  const valores = [];
  for (const pL0 of p.rejilla.pL0) for (const pT of p.rejilla.pT) for (const pS of p.rejilla.pS) valores.push(trazar(secuencia, { pL0, pT, pS }));
  return {
    disponible: true,
    n,
    pL,
    sensibilidad: [Math.min(...valores), Math.max(...valores)],
    parametros: { pL0: p.pL0, pT: p.pT, pS: p.pS },
    nota: 'Parámetros declarados, no estimados con datos de niños. El intervalo muestra cuánto cambia P(L) con otros parámetros plausibles.',
  };
}
