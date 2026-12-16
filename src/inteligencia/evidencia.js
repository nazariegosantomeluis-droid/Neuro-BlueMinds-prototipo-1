// F4 · Nivel de evidencia de cada regla de recomendación (etapa 3; docs/propuesta/innovacion.md, F4).
// Lógica pura. Dice DE DÓNDE VIENE la práctica que recomienda cada regla, para que el profesional sepa
// cuánto pesa la sugerencia. No dice nada de este niño ni valida nada.
//
// La clasificación es una PROPUESTA del equipo: la confirman o corrigen los especialistas
// (docs/validation/specialist-review-package.md). En todos los casos, los UMBRALES que disparan la regla
// son propuestas sin validar con niños, aunque la práctica recomendada tenga evidencia.
export const NIVELES_EVIDENCIA = Object.freeze({
  pbe: Object.freeze({ nombre: 'Práctica basada en evidencia en autismo', detalle: 'La práctica está entre las 28 con evidencia de efecto positivo en niños y jóvenes autistas (Hume et al., 2021).' }),
  general: Object.freeze({ nombre: 'Evidencia en otras poblaciones', detalle: 'Hay evidencia de la práctica en otras poblaciones; no está confirmada en niños autistas de 4 a 10 años.' }),
  consenso: Object.freeze({ nombre: 'Principio de medición o de práctica clínica', detalle: 'Es una regla de prudencia sobre los datos o de buena práctica profesional, no una intervención con efecto medido.' }),
  propuesta: Object.freeze({ nombre: 'Propuesta del equipo sin validar', detalle: 'La propuso el equipo de Neuro-BlueMinds; no tiene evidencia directa todavía.' }),
});

export const ESTADO_CLASIFICACION = 'Clasificación propuesta por el equipo; pendiente de confirmar por los especialistas.';
export const AVISO_UMBRALES = 'Los umbrales que disparan esta regla son propuestas sin validar con niños.';

export const EVIDENCIA_REGLA = Object.freeze({
  'REC-01': 'propuesta',
  'REC-02': 'propuesta',
  'REC-03': 'pbe',
  'REC-04': 'propuesta',
  'REC-05': 'pbe',
  'REC-06': 'consenso',
  'REC-07': 'consenso',
  'REC-08': 'general',
  'REC-09': 'consenso',
  'REC-10': 'consenso',
  'REC-11': 'consenso',
  'REC-12': 'consenso',
  'OPO-01': 'propuesta',
});

export function evidenciaDe(regla) {
  const id = EVIDENCIA_REGLA[regla] ?? 'propuesta';
  return { id, ...NIVELES_EVIDENCIA[id], estado: ESTADO_CLASIFICACION, umbrales: AVISO_UMBRALES };
}
