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
export const VERSION_RED = '0.2.0-propuesta';

export const PARAMETROS_RED = {
  previa: { C: 0.2, D: 0.1 },
  // señal: { fuga, C: probabilidad de producirla si hay cansancio, D: si hay desregulación }
  senales: {
    enlentecimiento: { fuga: 0.1, C: 0.6, D: 0.2, texto: 'Se fue haciendo más lento dentro de la sesión (pendiente de A6 con intervalo sobre 0)' },
    omisiones: { fuga: 0.05, C: 0.35, D: 0.45, texto: 'Ensayos sin respuesta (A5) por arriba de su variación habitual' },
    prematuras: { fuga: 0.05, C: 0.1, D: 0.5, texto: 'Respuestas anticipatorias (A4) por arriba de su variación habitual' },
    variabilidad: { fuga: 0.1, C: 0.3, D: 0.35, texto: 'Variabilidad de los tiempos (A3) por arriba de su variación habitual' },
    regulacion: { fuga: 0.03, C: 0.1, D: 0.7, texto: 'La tableta ofreció la pausa por la señal de regulación' },
  },
};

// Calidad mínima de la sesión para leer sus señales (Modelo 3.4: la misma que pide un indicador).
export const CALIDAD_MINIMA = 0.8;

// Posterior exacta de C y D con las señales dadas (solo las que tienen dato).
function posterior(usadas, p) {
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
  return { cansancio: pC / total, desregulacion: pD / total };
}

// evidencia: { senal: true | false | null }; calidad: la de la sesión (0 a 1) o null. Devuelve P(C),
// P(D) dadas las señales, cuáles usó y cuánto movió cada una la probabilidad (lo que cambia si se
// quita esa señal, en puntos de 0 a 1).
export function inferirEstado(evidencia, p = PARAMETROS_RED, { calidad = null } = {}) {
  if (calidad !== null && calidad < CALIDAD_MINIMA) return { disponible: false, motivo: `La calidad de la sesión (${calidad.toFixed(2)}) es menor de ${CALIDAD_MINIMA}: sus señales no se leen.` };
  const usadas = Object.entries(evidencia).filter(([k, v]) => p.senales[k] && (v === true || v === false));
  if (!usadas.length) return { disponible: false, motivo: 'Ninguna señal tiene datos suficientes en esta sesión (las de A3 a A5 necesitan la línea base de la fase 1).' };
  const todo = posterior(usadas, p);
  const contribuciones = Object.fromEntries(
    usadas.map(([k]) => {
      const sin = posterior(usadas.filter(([j]) => j !== k), p);
      return [k, { cansancio: todo.cansancio - sin.cansancio, desregulacion: todo.desregulacion - sin.desregulacion }];
    }),
  );
  return { disponible: true, ...todo, senales: Object.fromEntries(usadas), contribuciones, version: VERSION_RED };
}

// Señales de una actividad en una sesión (etapa 1, E-07): A3, A4 y A5 se juzgan con la MISMA banda
// de línea base que usa el panel (D3, R12, P7; `ladoFuera`): la señal es verdadera si el valor queda
// por arriba de su variación habitual, falsa si no, y sin dato (null) si no hay línea base o el
// indicador no está disponible. bandas: Map de `bandasDeLineaBase`; ladoFuera: la del panel.
export function senalesDeSesion({ indicadores, bandas = null, ladoFuera = null, actividad = null, ofrecioRegulacion = null }) {
  const de = (id) => indicadores.find((x) => x.indicador === id && x.disponible) ?? null;
  const sobreSuHistoria = (id) => {
    const x = de(id);
    const banda = bandas?.get(`${actividad}|${id}`) ?? null;
    if (!x || !banda || !ladoFuera) return null;
    return ladoFuera(x.valor, banda, x.n ?? null) === 'arriba';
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
