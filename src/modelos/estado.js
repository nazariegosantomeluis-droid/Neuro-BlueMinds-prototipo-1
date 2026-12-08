// Red bayesiana de estado de la sesión (tanda 15, modo clínico; decisión de Luis, 8 dic 2026).
//
// Dos estados ocultos de la sesión, cansancio (C) y desregulación (D), y cinco señales observables que
// la tableta ya mide. Cada señal depende de los estados con un «o ruidoso» (noisy-OR): la señal aparece
// por una fuga pequeña o porque alguno de sus estados la produce. La inferencia es exacta (se
// enumeran los 4 estados posibles). Las señales sin dato no entran (se marginan).
//
// Los parámetros son una PROPUESTA DECLARADA, no entrenada: no hay todavía datos con los que
// calibrarla. Se calibran con los episodios de desregulación que marque el terapeuta (validación de
// criterio). Nada de esto decide ni propone acciones: solo se muestra en el modo clínico, como la
// alerta temprana (INV-9).
export const VERSION_RED = '0.1.0-propuesta';

export const PARAMETROS_RED = {
  previa: { C: 0.2, D: 0.1 },
  // señal: { fuga, C: probabilidad de producirla si hay cansancio, D: si hay desregulación }
  senales: {
    enlentecimiento: { fuga: 0.1, C: 0.6, D: 0.2, texto: 'Se fue haciendo más lento dentro de la sesión (pendiente de A6 con intervalo sobre 0)' },
    omisiones: { fuga: 0.05, C: 0.35, D: 0.45, texto: 'Más ensayos sin respuesta que en sus sesiones anteriores' },
    prematuras: { fuga: 0.05, C: 0.1, D: 0.5, texto: 'Más respuestas anticipatorias que en sus sesiones anteriores' },
    variabilidad: { fuga: 0.1, C: 0.3, D: 0.35, texto: 'Tiempos más variables que en sus sesiones anteriores' },
    regulacion: { fuga: 0.03, C: 0.1, D: 0.7, texto: 'La tableta ofreció la pausa por la señal de regulación' },
  },
};

// evidencia: { senal: true | false | null }. Devuelve P(C), P(D) dadas las señales, y cuáles usó.
export function inferirEstado(evidencia, p = PARAMETROS_RED) {
  const usadas = Object.entries(evidencia).filter(([k, v]) => p.senales[k] && (v === true || v === false));
  if (!usadas.length) return { disponible: false, motivo: 'Ninguna señal tiene datos suficientes en esta sesión.' };
  let total = 0;
  let pC = 0;
  let pD = 0;
  for (const c of [0, 1])
    for (const d of [0, 1]) {
      let w = (c ? p.previa.C : 1 - p.previa.C) * (d ? p.previa.D : 1 - p.previa.D);
      for (const [k, v] of usadas) {
        const s = p.senales[k];
        const noAparece = (1 - s.fuga) * (c ? 1 - s.C : 1) * (d ? 1 - s.D : 1);
        w *= v ? 1 - noAparece : noAparece;
      }
      total += w;
      if (c) pC += w;
      if (d) pD += w;
    }
  return { disponible: true, cansancio: pC / total, desregulacion: pD / total, senales: Object.fromEntries(usadas), version: VERSION_RED };
}

// Señales de una actividad en una sesión, a partir de sus indicadores y de los de sus sesiones
// anteriores (misma actividad). Una señal es verdadera si el valor supera la mediana + 2 MAD de las
// anteriores (con 3 o más); sin anteriores suficientes queda sin dato (null).
export function senalesDeSesion({ indicadores, anteriores = [], ofrecioRegulacion = null }) {
  const valor = (lista, id) => lista.find((x) => x.indicador === id && x.disponible)?.valor ?? null;
  const sobreSuHistoria = (id) => {
    const v = valor(indicadores, id);
    const prev = anteriores.map((a) => valor(a, id)).filter((x) => x !== null);
    if (v === null || prev.length < 3) return null;
    const o = [...prev].sort((a, b) => a - b);
    const med = o[Math.floor(o.length / 2)];
    const mad = 1.4826 * [...o.map((x) => Math.abs(x - med))].sort((a, b) => a - b)[Math.floor(o.length / 2)];
    return v > med + 2 * Math.max(mad, 1e-9);
  };
  const a6 = indicadores.find((x) => x.indicador === 'A6' && x.disponible);
  return {
    enlentecimiento: a6 ? a6.ic_inferior > 0 : null,
    omisiones: sobreSuHistoria('A5'),
    prematuras: sobreSuHistoria('A4'),
    variabilidad: sobreSuHistoria('A3'),
    regulacion: ofrecioRegulacion,
  };
}
