// Compuerta de las actividades nuevas (etapa 8B). Lógica pura.
//
// Niveles de validación (docs/validation/specialist-review-package.md): prototipo → técnicamente
// probada → revisada por especialistas → validada en contexto real → preparada para uso educativo →
// autorizada para investigación. Una actividad en prototipo o solo probada técnicamente se puede abrir
// en la DEMOSTRACIÓN (para que la revisen los especialistas), nunca con un niño real ni en el modo de
// estudio. Pasa a uso educativo solo cuando el campo «revision» de config/actividades-prototipo.json
// tiene la aprobación de los dos revisores, con fecha: el de la revisión clínica y educativa («clinica») y el
// de la medición y el modelo matemático («medicion»). Las claves son roles, no nombres, para que la compuerta
// no cambie si cambian las personas (24 de diciembre de 2026). Este módulo no inventa aprobaciones.

export const NIVELES = Object.freeze([
  ['prototipo', 'Prototipo'],
  ['probada', 'Técnicamente probada'],
  ['revisada', 'Revisada por especialistas'],
  ['validada', 'Validada en contexto real'],
  ['educativa', 'Preparada para uso educativo'],
  ['investigacion', 'Autorizada para investigación'],
]);
export const NOMBRE_NIVEL = Object.fromEntries(NIVELES);

const aprobada = (r) => Boolean(r && r.decision === 'aprobada' && r.fecha && r.revisor);

// Nivel actual de una actividad según su revisión. «probada»: tiene pruebas automáticas (la etapa 8B
// las agrega); «revisada»: aprobada por los dos revisores; los niveles siguientes necesitan datos reales
// y una decisión documentada, que este archivo todavía no registra.
export function nivelDe(act, { probada = true } = {}) {
  if (aprobada(act?.revision?.clinica) && aprobada(act?.revision?.medicion)) return act.nivel && NOMBRE_NIVEL[act.nivel] ? act.nivel : 'revisada';
  return probada ? 'probada' : 'prototipo';
}

// ¿Se puede usar aquí? modo: 'estudio' | 'clinico' | 'prototipo' (demostración); conNino: hay un niño
// real elegido (no el niño de demostración).
export function puedeUsarse(act, { modo, conNino = false }) {
  if (modo === 'estudio') return { permitido: false, motivo: 'El modo de estudio solo usa las actividades del Protocolo.' };
  const nivel = nivelDe(act);
  const lista = ['revisada', 'validada', 'educativa', 'investigacion'].includes(nivel);
  if (conNino && !lista) return { permitido: false, motivo: `${act.id} es un prototipo pendiente de la revisión de los especialistas: no se usa con niños reales todavía.` };
  return { permitido: true, demostracion: !conNino, motivo: lista ? '' : 'Prototipo para revisión: los registros se marcan como de demostración y no son datos clínicos.' };
}
