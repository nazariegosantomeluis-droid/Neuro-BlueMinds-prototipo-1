// F1 · Laboratorio de reglas para especialistas (etapa 3). Lógica pura, sin DOM.
//
// En el entorno de revisión, un especialista mueve umbrales de la decisión de dificultad (MOD-20) sobre
// una COPIA de los parámetros del motor y ve, con los escenarios ficticios, qué decisiones cambiarían y
// cuánto margen tendrían (MOD-28). El motor real no cambia, nada se guarda como parámetro y los datos
// son ficticios. Adoptar un cambio exige anotarlo en el paquete de revisión y una versión nueva del motor.
import { PARAMETROS_MOTOR as M } from '../inteligencia/parametros.js';
import { perfilDeDificultad, ESTADOS_DIFICULTAD } from '../inteligencia/dificultad.js';
import { robustezDificultad } from '../inteligencia/robustez.js';

export const AJUSTABLES = Object.freeze([
  Object.freeze({ id: 'respuestas', ruta: ['reciente', 'respuestas'], nombre: 'Ventana de respuestas recientes', min: 12, max: 40, paso: 2, unidad: 'respuestas' }),
  Object.freeze({ id: 'minimo', ruta: ['reciente', 'minimo'], nombre: 'Mínimo de respuestas para juzgar', min: 8, max: 20, paso: 1, unidad: 'respuestas' }),
  Object.freeze({ id: 'certeza', ruta: ['precision', 'certeza'], nombre: 'Certeza que hace falta', min: 0.6, max: 0.95, paso: 0.05, unidad: 'probabilidad' }),
  Object.freeze({ id: 'altoSobreAzar', ruta: ['precision', 'altoSobreAzar'], nombre: 'Umbral alto (fracción sobre el azar)', min: 0.6, max: 0.95, paso: 0.05, unidad: 'fracción' }),
  Object.freeze({ id: 'bajoSobreAzar', ruta: ['precision', 'bajoSobreAzar'], nombre: 'Umbral bajo (fracción sobre el azar)', min: 0.1, max: 0.5, paso: 0.05, unidad: 'fracción' }),
]);

export const valorActual = (aj) => aj.ruta.reduce((o, k) => o[k], M);

export class LaboratorioError extends Error {}

// Copia profunda de los parámetros con los cambios aplicados (validados y dentro de sus límites).
export function parametrosCon(cambios = {}) {
  const copia = JSON.parse(JSON.stringify(M));
  for (const aj of AJUSTABLES) {
    if (!(aj.id in cambios)) continue;
    const v = Number(cambios[aj.id]);
    if (!Number.isFinite(v) || v < aj.min - 1e-9 || v > aj.max + 1e-9) throw new LaboratorioError(`${aj.nombre}: debe estar entre ${aj.min} y ${aj.max}.`);
    copia[aj.ruta[0]][aj.ruta[1]] = v;
  }
  if (copia.precision.bajoSobreAzar >= copia.precision.altoSobreAzar) throw new LaboratorioError('El umbral bajo debe quedar por debajo del umbral alto.');
  if (copia.reciente.minimo > copia.reciente.respuestas) throw new LaboratorioError('El mínimo no puede ser mayor que la ventana de respuestas.');
  return copia;
}

const decision = (perfil, certeza) => {
  const rb = robustezDificultad(perfil, { certeza });
  return { estado: perfil.estado, nombre: ESTADOS_DIFICULTAD[perfil.estado] ?? perfil.estado, margen: rb.disponible ? rb.margen.k : null, firmeza: rb.disponible ? rb.firmeza : null };
};

// escenario: { id, titulo, observaciones }. Devuelve una fila por actividad con decisión de dificultad.
export function compararEscenario(escenario, fichas = {}, cambios = {}) {
  const P = parametrosCon(cambios);
  const actividades = [...new Set(escenario.observaciones.map((o) => o.actividad))].sort();
  return actividades
    .map((id) => {
      const obs = escenario.observaciones.filter((o) => o.actividad === id);
      const hoy = perfilDeDificultad(obs, { ficha: fichas[id] ?? null });
      const prueba = perfilDeDificultad(obs, { ficha: fichas[id] ?? null, parametros: P });
      if (!hoy.banda) return null;
      const antes = decision(hoy, M.precision.certeza);
      const despues = decision(prueba, P.precision.certeza);
      return { escenario: escenario.id, actividad: id, banda: hoy.banda, antes, despues, cambia: antes.estado !== despues.estado };
    })
    .filter(Boolean);
}

export function resumenTexto(cambios, filas) {
  const ajustes = AJUSTABLES.filter((aj) => aj.id in cambios && Number(cambios[aj.id]) !== valorActual(aj)).map((aj) => `- ${aj.nombre}: ${valorActual(aj)} → ${cambios[aj.id]}`);
  const cambian = filas.filter((f) => f.cambia).map((f) => `- ${f.escenario} · ${f.actividad} ${f.banda}: ${f.antes.nombre} → ${f.despues.nombre}`);
  return [
    'Laboratorio de reglas (datos ficticios; el motor no cambió)',
    ajustes.length ? 'Cambios probados:' : 'Sin cambios: parámetros actuales del motor.',
    ...ajustes,
    cambian.length ? `Decisiones que cambiarían (${cambian.length} de ${filas.length}):` : `Ninguna de las ${filas.length} decisiones cambia.`,
    ...cambian,
  ].join('\n');
}
