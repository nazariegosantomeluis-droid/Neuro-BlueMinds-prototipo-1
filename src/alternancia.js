// Alternancia entre las sesiones del mismo niño (revisión integral, CLI-01 y CLI-02). Catálogo 5.3:
// en ACT-07 B1, «una sola regla en toda la sesión, alternando color y forma entre sesiones»;
// Catálogo 5.4: «dos parejas de cajas que alternan entre sesiones». Se cuenta con las sesiones del
// propio niño, no con el contador de la tableta (que suben también otros niños, la demostración y el
// modo experto).
import { seedOf } from './engine/selector.js';

// Sesiones del niño, anteriores a la actual, cuyo plan incluyó la actividad.
export function sesionesPreviasConActividad(sesiones, codigo, actividad, actual) {
  return sesiones.filter((s) => s.codigo_nino === codigo && s.sesion_id !== actual && (s.plan_sesion ?? []).some((b) => b.actividad === actividad)).length;
}

// Orden de las dimensiones en la k-ésima sesión del niño con la actividad: la primera sale de la
// semilla del código del niño (al azar entre niños) y después alterna.
export function ordenAlterno(dimensiones, k, codigo) {
  const inicio = seedOf(`${codigo}:dimensiones`) % dimensiones.length;
  const primera = (inicio + k) % dimensiones.length;
  return [...dimensiones.slice(primera), ...dimensiones.slice(0, primera)];
}

export const parejaAlterna = (parejas, k) => parejas?.[k % parejas.length];
