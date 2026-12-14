// OBSERVAR (etapa 7): de las sesiones del niño a observaciones por sesión y actividad. Lógica pura.
//
// Entrada: el historial del niño de src/panel/panel.js (historialDelNino): una entrada por sesión,
// con sus ensayos o, si la sesión ya salió con recibo, su resumen (src/historia.js). Las sesiones
// resumidas solo conservan aciertos, respuestas, calidad y proporciones por ventana: no tienen el
// orden de los ensayos, ni el apoyo, ni la banda. El motor lo dice cuando un cálculo las deja fuera.
import { utilizable, calidadDeSesion, rtDe } from '../indicadores/nucleo.js';
import { mediana } from '../indicadores/estadistica.js';

// Con apoyo del terapeuta: marcado y distinto de «ninguno» (src/clinico/apoyo.js).
export const conApoyo = (r) => Boolean(r.apoyo) && r.apoyo !== 'ninguno';
// Respuesta que cuenta: utilizable, sin sonda ni omisión (como el dominio A9, decisión R3).
export const respuestaValida = (r) => utilizable(r) && !r.sonda && !r.omision;

const fechaDe = (s) => {
  const t = Date.parse(s?.inicio ?? '');
  return Number.isFinite(t) ? t : null;
};

const masFrecuente = (xs) => {
  const c = new Map();
  for (const x of xs) if (x !== null && x !== undefined && x !== '') c.set(x, (c.get(x) ?? 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
};

// Observación de una actividad en una sesión con ensayos.
function deEnsayos(h, actividad, filas) {
  const usables = filas.filter((r) => utilizable(r) && !r.sonda);
  const resp = usables.filter((r) => !r.omision);
  const sinApoyo = resp.filter((r) => !conApoyo(r));
  const sondas = filas.filter((r) => utilizable(r) && r.sonda && !r.omision);
  const tiempos = resp.filter((r) => !r.anticipatoria && rtDe(r) > 0).map(rtDe);
  return {
    sesion_id: h.sesion.sesion_id,
    numero: h.numero,
    fecha: fechaDe(h.sesion),
    modo_fase: h.sesion.modo_fase ?? null,
    actividad,
    resumida: false,
    banda: masFrecuente(resp.map((r) => r.banda)),
    bandas: [...new Set(usables.map((r) => r.banda).filter(Boolean))],
    modalidades: [...new Set(usables.map((r) => r.modalidad).filter(Boolean))],
    opciones: mediana(resp.map((r) => Number(r.n_opciones)).filter(Number.isFinite)),
    ensayos: usables.length,
    n: resp.length,
    aciertos: resp.filter((r) => r.acierto).length,
    omisiones: usables.filter((r) => r.omision).length,
    prematuras: usables.filter((r) => r.anticipatoria).length,
    conApoyo: resp.filter(conApoyo).length,
    apoyoMarcado: resp.some((r) => r.apoyo),
    nSinApoyo: sinApoyo.length,
    aciertosSinApoyo: sinApoyo.filter((r) => r.acierto).length,
    sondas: { n: sondas.length, aciertos: sondas.filter((r) => r.acierto).length },
    porModalidad: Object.fromEntries(
      [...new Set(sinApoyo.map((r) => r.modalidad).filter(Boolean))].map((m) => {
        const deM = sinApoyo.filter((r) => r.modalidad === m);
        return [m, { n: deM.length, aciertos: deM.filter((r) => r.acierto).length }];
      }),
    ),
    calidad: calidadDeSesion(filas),
    rtMediana: mediana(tiempos),
    terminadaAntes: Boolean(h.sesion.terminada_antes),
    motivoTerminacion: h.sesion.motivo_terminacion ?? null,
    // Para el seguimiento de conocimiento: las respuestas sin apoyo, en orden, con su azar.
    secuencia: sinApoyo.map((r) => ({ acierto: Boolean(r.acierto), opciones: Number(r.n_opciones) || null, banda: r.banda, modalidad: r.modalidad ?? null, item: r.item })),
    // Para la fatiga: omisiones en la primera y en la segunda mitad de la sesión.
    mitades: mitades(usables),
  };
}

function mitades(usables) {
  if (usables.length < 10) return null;
  const m = Math.floor(usables.length / 2);
  const prop = (xs) => xs.filter((r) => r.omision).length / xs.length;
  return { omisionesPrimera: prop(usables.slice(0, m)), omisionesSegunda: prop(usables.slice(m)) };
}

// Observación de una actividad en una sesión resumida.
function deResumen(h, actividad, pa) {
  const v = pa.ventanas ?? [];
  const media = (k) => (v.length ? v.reduce((t, x) => t + (x[k] ?? 0), 0) / v.length : null);
  const n = pa.respuestas?.n ?? 0;
  const propOm = media('omisiones');
  // Ensayos aproximados: las respuestas más las omisiones de las ventanas (sin la última incompleta).
  const ensayos = propOm !== null && propOm < 1 ? Math.round(n / (1 - propOm)) : n;
  return {
    sesion_id: h.sesion.sesion_id,
    numero: h.numero,
    fecha: fechaDe(h.sesion),
    modo_fase: h.sesion.modo_fase ?? null,
    actividad,
    resumida: true,
    banda: null,
    bandas: [],
    modalidades: [],
    opciones: null,
    ensayos,
    n,
    aciertos: pa.respuestas?.aciertos ?? 0,
    omisiones: propOm === null ? 0 : Math.round(propOm * ensayos),
    prematuras: media('prematuras') === null ? 0 : Math.round(media('prematuras') * ensayos),
    conApoyo: 0,
    apoyoMarcado: false,
    nSinApoyo: n,
    aciertosSinApoyo: pa.respuestas?.aciertos ?? 0,
    sondas: { n: 0, aciertos: 0 },
    porModalidad: {},
    calidad: pa.calidad ?? h.resumen?.calidad ?? null,
    rtMediana: null,
    terminadaAntes: Boolean(h.sesion.terminada_antes),
    motivoTerminacion: h.sesion.motivo_terminacion ?? null,
    secuencia: null,
    mitades: null,
  };
}

// Todas las observaciones del niño, en orden de sesión. ACT-17 (pausa guiada) no tiene ensayos.
export function observaciones(historial) {
  const out = [];
  for (const h of historial ?? []) {
    if (h.resumen) {
      for (const [a, pa] of Object.entries(h.resumen.por_actividad ?? {})) out.push(deResumen(h, a, pa));
      continue;
    }
    const porActividad = new Map();
    for (const r of h.ensayos ?? []) {
      if (!porActividad.has(r.actividad)) porActividad.set(r.actividad, []);
      porActividad.get(r.actividad).push(r);
    }
    for (const [a, filas] of porActividad) out.push(deEnsayos(h, a, filas));
  }
  return out;
}

// Sesiones del niño (una por entrada del historial) con lo que hace falta para planear pausas.
export const sesionesDe = (historial) =>
  (historial ?? []).map((h) => ({
    sesion_id: h.sesion.sesion_id,
    fecha: fechaDe(h.sesion),
    terminadaAntes: Boolean(h.sesion.terminada_antes),
    motivo: h.sesion.motivo_terminacion ?? null,
    limite15: Boolean(h.sesion.limite_15_min),
    pausas: Number(h.sesion.pausas) || 0,
    calidad: h.resumen ? h.resumen.calidad : calidadDeSesion(h.ensayos ?? []),
  }));
