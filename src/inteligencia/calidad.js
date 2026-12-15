// Anomalías en la calidad del dato (MOD-25, etapa 7). Lógica pura.
// Marca observaciones que el motor no debe usar para decidir. No borra nada: el registro queda igual
// y el profesional ve por qué se dejó fuera cada sesión.
import { PARAMETROS_MOTOR as M } from './parametros.js';

export const ANOMALIAS = {
  calidad_baja: 'Calidad del dato menor de la mínima (Modelo 3.4).',
  sin_respuestas: 'Ningún ensayo con respuesta.',
  tiempos_imposibles: 'La mediana del tiempo de respuesta es menor de 150 ms: probablemente toques sin mirar o un fallo.',
  sin_fecha: 'La sesión no tiene fecha de inicio válida.',
  repetida: 'La misma sesión y actividad aparecen dos veces.',
};

export function anomalias(obs) {
  const vistas = new Set();
  const out = [];
  for (const o of obs) {
    const motivos = [];
    if (o.calidad !== null && o.calidad !== undefined && o.calidad + 1e-9 < M.calidadMinima) motivos.push('calidad_baja');
    if (o.ensayos > 0 && o.n === 0) motivos.push('sin_respuestas');
    if (Number.isFinite(o.rtMediana) && o.rtMediana < 150) motivos.push('tiempos_imposibles');
    if (!o.fecha) motivos.push('sin_fecha');
    const clave = `${o.sesion_id}|${o.actividad}`;
    if (vistas.has(clave)) motivos.push('repetida');
    vistas.add(clave);
    if (motivos.length) out.push({ sesion_id: o.sesion_id, actividad: o.actividad, motivos });
  }
  return out;
}

// Las observaciones sin anomalías que impiden decidir (la fecha faltante solo impide la retención).
export function usablesParaDecidir(obs) {
  const malas = new Set(anomalias(obs).filter((a) => a.motivos.some((m) => m !== 'sin_fecha')).map((a) => `${a.sesion_id}|${a.actividad}`));
  return obs.filter((o) => !malas.has(`${o.sesion_id}|${o.actividad}`));
}
