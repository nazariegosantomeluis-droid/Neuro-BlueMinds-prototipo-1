// Fase 2 (lote 2.4, idea 5 del informe del 23 de diciembre): «Qué tendría que pasar».
//
// Junto a cada juicio de dificultad, una frase dice qué resultado en la próxima sesión cambiaría la
// sugerencia. No es una regla nueva ni una predicción: se calcula pasando por perfilDeDificultad, con
// los mismos parámetros del motor, una sesión HIPOTÉTICA de 10 ensayos sin omisiones ni apoyo, con
// 0 a 10 aciertos. Así el terapeuta sabe qué esperar y puede comprobar si el motor fue coherente.
// Es una hipótesis (tipo de dato «hipotesis»): la próxima sesión real puede tener omisiones, apoyo o
// menos ensayos, y entonces la sugerencia se calcula con lo que de verdad ocurra.
import { perfilDeDificultad, ESTADOS_DIFICULTAD } from './dificultad.js';
import { PARAMETROS_MOTOR as M } from './parametros.js';

export const ENSAYOS_HIPOTETICOS = 10;

function sesionHipotetica(base, aciertos, m = ENSAYOS_HIPOTETICOS) {
  const opciones = base.opciones || 2;
  return {
    actividad: base.actividad,
    banda: base.banda,
    sesion_id: 'HIPOTETICA',
    resumida: false,
    secuencia: Array.from({ length: m }, (_, k) => ({ banda: base.banda, acierto: k < aciertos, opciones })),
    ensayos: m,
    n: m,
    omisiones: 0,
    prematuras: 0,
    apoyoMarcado: false,
    conApoyo: 0,
    calidad: 1,
    nSinApoyo: m,
    aciertosSinApoyo: aciertos,
    rtMediana: NaN,
  };
}

// obs: observaciones de UNA actividad (las mismas que recibe perfilDeDificultad).
// Devuelve { texto, tipo: 'hipotesis', limites: { facilDesde, dificilHasta } } o null si no aplica.
export function quePasaria(obs, { parametros = M, bandaFijada = null } = {}) {
  const actual = perfilDeDificultad(obs, { parametros, bandaFijada });
  if (!actual.banda) return null;
  if (actual.estado === 'calidad_baja')
    return { tipo: 'hipotesis', texto: `Con una próxima sesión de calidad ${parametros.calidadMinima} o más, el motor volverá a juzgar la dificultad.`, limites: null };
  if (actual.estado === 'insuficiente') {
    const faltan = Math.max(1, parametros.reciente.minimo - (actual.n ?? 0));
    return { tipo: 'hipotesis', texto: `Con ${faltan} ${faltan === 1 ? 'respuesta' : 'respuestas'} sin apoyo más en ${actual.banda}, el motor podrá juzgar la dificultad.`, limites: null };
  }
  const estados = Array.from({ length: ENSAYOS_HIPOTETICOS + 1 }, (_, k) => perfilDeDificultad([...obs, sesionHipotetica(actual, k)], { parametros, bandaFijada }).estado);
  const facilDesde = estados.findIndex((e) => e === 'demasiado_facil');
  const dificilHasta = estados.map((e, k) => (e === 'demasiado_dificil' ? k : -1)).reduce((m, k) => Math.max(m, k), -1);
  const n = ENSAYOS_HIPOTETICOS;
  const partes = [];
  partes.push(facilDesde >= 0 ? `si acierta ${facilDesde === n ? `los ${n}` : `${facilDesde} o más de ${n}`} sin apoyo y responde a todos, la sugerencia será «${ESTADOS_DIFICULTAD.demasiado_facil}»` : `ni con ${n} de ${n} la sugerencia pasaría a «${ESTADOS_DIFICULTAD.demasiado_facil}» en una sola sesión`);
  partes.push(dificilHasta >= 0 ? `si acierta ${dificilHasta === 0 ? 'ninguno' : `${dificilHasta} o menos`}, será «${ESTADOS_DIFICULTAD.demasiado_dificil}»` : `con ningún resultado pasaría a «${ESTADOS_DIFICULTAD.demasiado_dificil}» en una sola sesión`);
  return {
    tipo: 'hipotesis',
    texto: `En la próxima sesión de ${n} ensayos en ${actual.banda}: ${partes.join('; ')}. Supone que no hay omisiones ni apoyo; se calcula con las mismas reglas del motor.`,
    limites: { facilDesde: facilDesde >= 0 ? facilDesde : null, dificilHasta: dificilHasta >= 0 ? dificilHasta : null },
  };
}
