// MOD-29 · Calibración del motor (etapa 3, lote L11). Lógica pura, sin DOM.
//
// ¿Acierta el motor en lo que espera? En cada punto del historial de una actividad, con SOLO los datos
// anteriores, se calcula lo que MOD-28 habría predicho para las siguientes 10 respuestas sin apoyo en la
// misma banda (intervalo del 80 %) y se compara con lo que de verdad pasó. Si el motor está bien
// calibrado para este niño, alrededor de 8 de cada 10 resultados caen dentro del intervalo.
//
// Describe al MOTOR, no al niño. No cambia ninguna recomendación ni parámetro (el motor no se ajusta
// solo: cualquier cambio pasa por los especialistas y una versión nueva). Las evaluaciones seguidas
// comparten respuestas, así que no son independientes: el intervalo de Wilson es orientativo.
import { perfilDeDificultad } from './dificultad.js';
import { robustezDificultad, PREDICCION } from './robustez.js';
import { wilson } from '../indicadores/estadistica.js';

export const VERSION_CALIBRACION = 'MOD-29 1.0.0';
export const MINIMO_CALIBRACION = 10;

export function calibracionDelMotor(observaciones = [], fichas = {}) {
  const casos = [];
  const porActividad = new Map();
  for (const o of observaciones) {
    if (o.resumida || !o.banda || !Array.isArray(o.secuencia)) continue;
    if (!porActividad.has(o.actividad)) porActividad.set(o.actividad, []);
    porActividad.get(o.actividad).push(o);
  }
  for (const [actividad, lista] of porActividad) {
    const obs = [...lista].sort((a, b) => (a.fecha ?? 0) - (b.fecha ?? 0));
    for (let k = 1; k < obs.length; k += 1) {
      const perfil = perfilDeDificultad(obs.slice(0, k), { ficha: fichas[actividad] ?? null });
      const rb = robustezDificultad(perfil);
      if (!rb.disponible) continue;
      const futuras = obs.slice(k).flatMap((o) => o.secuencia.filter((s) => s.banda === perfil.banda)).slice(0, PREDICCION.respuestas);
      if (futuras.length < PREDICCION.respuestas) continue;
      const aciertos = futuras.filter((s) => s.acierto).length;
      const [lo, hi] = rb.prediccion.intervalo;
      casos.push({ actividad, banda: perfil.banda, desde: obs[k].sesion_id, intervalo: [lo, hi], aciertos, dentro: aciertos >= lo && aciertos <= hi });
    }
  }
  const n = casos.length;
  const dentro = casos.filter((c) => c.dentro).length;
  const esperado = PREDICCION.nivel;
  const ic = n ? wilson(dentro, n) : null;
  let estado;
  let lectura;
  if (n < MINIMO_CALIBRACION) {
    estado = 'insuficiente';
    lectura = `Todavía hay ${n} ${n === 1 ? 'predicción comprobable' : 'predicciones comprobables'}; hacen falta ${MINIMO_CALIBRACION} para juzgar si el motor acierta en lo que espera.`;
  } else if (ic[1] < esperado) {
    estado = 'estrecho';
    lectura = `Solo ${dentro} de ${n} resultados cayeron dentro de lo esperado (se esperaba alrededor del ${Math.round(100 * esperado)} %). Con este niño el motor se equivoca más de lo que dice: conviene leer sus recomendaciones con más cautela y comentarlo en la revisión.`;
  } else if (ic[0] > esperado) {
    estado = 'amplio';
    lectura = `${dentro} de ${n} resultados cayeron dentro de lo esperado: más de lo previsto. Los intervalos del motor son más anchos de lo necesario con este niño (prudentes).`;
  } else {
    estado = 'compatible';
    lectura = `${dentro} de ${n} resultados cayeron dentro de lo esperado, compatible con el ${Math.round(100 * esperado)} % previsto.`;
  }
  return { componente: 'MOD-29', version: VERSION_CALIBRACION, n, dentro, proporcion: n ? dentro / n : null, esperado, ic, estado, lectura, casos, limite: 'Describe al motor, no al niño. Las evaluaciones seguidas comparten respuestas: el intervalo es orientativo. El motor no se ajusta solo.' };
}
