// Parámetros del motor de inteligencia adaptativa (etapa 7). Lógica pura, sin DOM.
//
// Todos los umbrales del motor viven aquí, con su justificación. No cambian durante una sesión ni
// se ajustan solos: un cambio es una versión nueva (VERSION_MOTOR) con su entrada en
// docs/decisiones/registro.md. La huella de estos parámetros queda en cada recomendación, así se
// puede saber con qué reglas se produjo.
//
// Nada de este archivo toca la regla de adaptación del Protocolo (C8, src/adaptacion.js) ni la
// envolvente (C9, src/envolvente.js): el motor no actúa dentro de la sesión. Propone al profesional,
// entre sesiones, y el profesional decide.
import { huellaDe } from '../huella.js';
import { PARAMETROS as P_PROTOCOLO } from '../indicadores/parametros.js';

export const VERSION_MOTOR = '0.2.0';

// Procedencia de cada dato que el motor muestra o usa (sección 3.1 del plan). Ninguna inferencia se
// muestra como si fuera una observación.
export const PROCEDENCIA = Object.freeze({
  observacion: 'Observación registrada (lo que pasó en la sesión).',
  medido: 'Dato medido por la tableta.',
  inferencia: 'Inferencia estadística, con su incertidumbre.',
  hipotesis: 'Hipótesis del modelo: puede no ser cierta.',
  profesional: 'Información que dio o confirmó el profesional.',
});

export const PARAMETROS_MOTOR = Object.freeze({
  // Datos recientes con que se juzga la dificultad de una actividad en su banda actual.
  reciente: {
    respuestas: 20, // últimas respuestas válidas (sin sondas, omisiones ni interrupciones) en la banda
    sesiones: 3, // y como máximo de las últimas 3 sesiones con esa actividad
    minimo: 12, // con menos respuestas, «datos insuficientes» y nada específico
    justificacion: 'Dos ventanas de 10 ensayos (Modelo 9.1) más 2 de margen; con 12 respuestas la amplitud del intervalo de Wilson para p = 0.7 ya es menor de 0.5.',
  },
  // Umbrales de precisión relativos al azar g = 1/opciones: bajo = g + 0.3(1 − g), alto = g + 0.8(1 − g).
  // Con 2 opciones: 0.65 y 0.90; con 4: 0.475 y 0.85. Se juzgan con la posterior Beta(1 + a, 1 + e).
  precision: {
    bajoSobreAzar: 0.3,
    altoSobreAzar: 0.8,
    certeza: 0.8, // P(θ > alto) o P(θ < bajo) que hace falta para decirlo
    justificacion: 'La banda adecuada deja aciertos suficientes para aprender sin que el éxito sea seguro (zona de dificultad deseable). Los cortes son propuestas y esperan la revisión de los especialistas.',
  },
  omisiones: { dificultad: 0.3, aviso: 0.15, justificacion: '3 de 10 sin respuesta es el umbral sin línea base de la señal de regulación (Modelo 9.2).' },
  apoyo: { alto: 0.3, bajo: 0.1, justificacion: 'Con apoyo en 3 de cada 10 ensayos o más no se propone subir; con menos de 1 de cada 10 se puede proponer retirar apoyo (desvanecimiento gradual).' },
  calidadMinima: P_PROTOCOLO.calidadMinima.valor,
  // Dominio de una habilidad: estadístico (A9 + BKT) y consolidado (además, retención y generalización).
  dominio: {
    thetaEstrella: P_PROTOCOLO.dominio.thetaEstrella,
    confianza: P_PROTOCOLO.dominio.confianza,
    oportunidadesMinimas: 20,
    sesionesMinimas: 2,
    retencionDias: 7,
    bktUmbral: 0.95,
    justificacion: 'θ* = 0.70 con 95 % es el criterio A9 del Protocolo (decisión D5). La consolidación pide además 2 sesiones distintas, un acierto sostenido tras 7 días o más y, si la habilidad lo admite, una sonda o modalidad distinta.',
  },
  // Bayesian Knowledge Tracing (Corbett y Anderson, 1995). Parámetros declarados, no ajustados.
  bkt: {
    pL0: 0.2,
    pT: 0.1,
    pS: 0.1,
    // Rejilla de sensibilidad: el intervalo que se muestra es el mínimo y el máximo de P(L) en ella.
    rejilla: { pL0: [0.1, 0.2, 0.4], pT: [0.05, 0.1, 0.2], pS: [0.05, 0.1, 0.2] },
    justificacion: 'Sin datos de niños no hay estimación de los parámetros (EM). P(G) es el azar 1/opciones de cada ensayo. La incertidumbre por no conocer los parámetros se muestra como intervalo de sensibilidad.',
  },
  // Sesiones que se miran después de una decisión para describir lo que pasó.
  evaluacion: { sesiones: 3, justificacion: 'Tres sesiones después de aplicar la recomendación, contra las tres anteriores con la misma actividad.' },
  // Repaso para comprobar la retención.
  repaso: { diasSinPractica: 7 },
  // Señal de fatiga para planear la sesión siguiente (no actúa en la sesión: eso lo hace C8).
  fatiga: { subidaOmisiones: 0.2, terminacionesSeguidas: 2 },
  // Prioridad de los tipos de recomendación, de mayor a menor.
  prioridad: ['pausa', 'bajar_dificultad', 'apoyo', 'datos', 'subir_dificultad', 'repaso', 'generalizacion', 'objetivo', 'siguiente_actividad'],
});

export const huellaDelMotor = () => huellaDe({ version: VERSION_MOTOR, parametros: PARAMETROS_MOTOR });

// Azar de un ensayo: 1/opciones (ACT-13 y ACT-12 no tienen opciones fijas: 0.5).
export const azarDe = (opciones) => (Number.isFinite(opciones) && opciones > 1 ? 1 / opciones : 0.5);

export function umbralesDePrecision(opciones, precision = PARAMETROS_MOTOR.precision) {
  const g = azarDe(opciones);
  const p = precision;
  return { azar: g, bajo: g + p.bajoSobreAzar * (1 - g), alto: g + p.altoSobreAzar * (1 - g) };
}

// Un dato con su procedencia: { etiqueta, valor, tipo, fuente }.
export function dato(etiqueta, valor, tipo, fuente = '') {
  if (!(tipo in PROCEDENCIA)) throw new Error(`Procedencia desconocida: ${tipo}.`);
  return { etiqueta, valor, tipo, fuente };
}
