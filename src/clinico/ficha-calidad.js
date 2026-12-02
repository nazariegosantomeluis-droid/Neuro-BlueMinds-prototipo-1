// Ficha de calidad del dato al cerrar cada sesión (tanda 11, idea 1 del análisis de novedad). Modo
// clínico: fuera de las sesiones de estudio hasta que el Protocolo la incluya; no cambia nada de lo
// que se registra ni se mide. Sin colores: cada dato lleva uno de tres estados con texto neutral
// (plantillas CAL-09 a CAL-11), comparado con las sesiones anteriores del mismo niño (al menos 5;
// banda de mediana ± 3 MAD escalada, como el panel, decisión R12).
//
// El índice de cambio fiable (Jacobson y Truax, 1991) queda preparado pero apagado hasta tener la
// fiabilidad del piloto (decisiones R12 y R17). El Modelo 6.3 prevé además la versión ajustada por
// práctica; se elegirá con la Dra. González Ureña.
import { wilson, medianaIC, mediana, mad } from '../indicadores/estadistica.js';

export const RCI_ACTIVO = false;
export const MIN_SESIONES_PREVIAS = 5;
const K = 3;
const ESCALA = 1.4826;

const validoLatencia = (r) => !r.omision && !r.anticipatoria && !r.interrumpido && !r.perdida_foco && !r.fallo_tecnico && !r.sonda && (r.tr_corregido_ms ?? r.tr_bruto_ms) > 0;
const conRespuesta = (r) => !r.omision && !r.interrumpido && !r.sonda && !r.fallo_tecnico;

// Medidas de una sesión (sus filas del registro, ya exportadas).
export function medidasDeSesion(filas) {
  const respuesta = filas.filter(conRespuesta);
  const tiempos = filas.filter(validoLatencia).map((r) => r.tr_corregido_ms ?? r.tr_bruto_ms);
  const cuadros = filas.reduce((s, r) => s + (r.cuadros_perdidos ?? 0), 0);
  const total = filas.reduce((s, r) => s + (r.cuadros_total ?? 0), 0);
  const latencias = [...new Set(filas.map((r) => r.latencia_dispositivo_ms).filter((x) => x !== null && x !== undefined))];
  return {
    validos: filas.filter(validoLatencia).length,
    total: filas.length,
    cuadrosPerdidos: cuadros,
    cuadrosTotal: total,
    proporcionCuadros: total ? cuadros / total : null,
    latencia: latencias.length === 1 ? latencias[0] : null,
    fueraDeTarea: filas.filter((r) => r.fuera_de_tarea === true).length,
    aciertos: respuesta.filter((r) => r.acierto).length,
    conRespuesta: respuesta.length,
    acierto: respuesta.length ? respuesta.filter((r) => r.acierto).length / respuesta.length : null,
    aciertoIC: wilson(respuesta.filter((r) => r.acierto).length, respuesta.length),
    medianaTR: tiempos.length ? mediana(tiempos) : null,
    medianaIC: medianaIC(tiempos),
    nTR: tiempos.length,
  };
}

// Estado de un valor frente a los de las sesiones anteriores: 'supera' | 'dentro' | 'faltan'.
export function estadoFrente(valor, previos) {
  const xs = previos.filter((x) => x !== null && Number.isFinite(x));
  if (valor === null || !Number.isFinite(valor) || xs.length < MIN_SESIONES_PREVIAS) return 'faltan';
  const m = mediana(xs);
  const d = mad(xs, ESCALA);
  return Math.abs(valor - m) > K * d ? 'supera' : 'dentro';
}

// Índice de cambio fiable (Jacobson y Truax, 1991): (x2 − x1) / √(2 · (DE · √(1 − r))²). Apagado.
export function indiceCambioFiable(x1, x2, de, fiabilidad, { activo = RCI_ACTIVO } = {}) {
  if (!activo || ![x1, x2, de, fiabilidad].every(Number.isFinite) || fiabilidad >= 1) return null;
  const eem = de * Math.sqrt(1 - fiabilidad);
  return (x2 - x1) / Math.sqrt(2 * eem * eem);
}

// filas: las de la sesión; previas: lista de listas de filas, una por sesión anterior del niño (vacía
// sin niño). desempeno: si se muestran acierto, tiempos y fuera de tarea (decisión R16: solo donde el
// panel muestra indicadores). Devuelve [{ id, valores, estado }] para las plantillas.
// medidasPrevias: las de las sesiones que ya salieron con recibo (historial resumido, src/historia.js),
// antes de las previas que siguen en la tableta.
export function fichaDeCalidad(filas, previas = [], { desempeno = true, medidasPrevias = [] } = {}) {
  const m = medidasDeSesion(filas);
  const ps = [...medidasPrevias, ...previas.map(medidasDeSesion)];
  const r1 = (x) => Math.round(x * 10) / 10;
  const r2 = (x) => x.toFixed(2);
  const out = [
    { id: 'CAL-02', valores: { n: m.validos, total: m.total }, estado: estadoFrente(m.total ? m.validos / m.total : null, ps.map((p) => (p.total ? p.validos / p.total : null))) },
    { id: 'CAL-03', valores: { n: m.cuadrosPerdidos, total: m.cuadrosTotal, p: m.proporcionCuadros === null ? '—' : r1(100 * m.proporcionCuadros) }, estado: estadoFrente(m.proporcionCuadros, ps.map((p) => p.proporcionCuadros)) },
    m.latencia === null ? { id: 'CAL-05', valores: {}, estado: 'faltan' } : { id: 'CAL-04', valores: { ms: r1(m.latencia) }, estado: 'dentro' },
  ];
  if (desempeno) {
    out.push({ id: 'CAL-06', valores: { n: m.fueraDeTarea }, estado: estadoFrente(m.fueraDeTarea, ps.map((p) => p.fueraDeTarea)) });
    out.push(m.aciertoIC ? { id: 'CAL-07', valores: { p: r2(m.acierto), a: r2(m.aciertoIC[0]), b: r2(m.aciertoIC[1]), n: m.conRespuesta }, estado: estadoFrente(m.acierto, ps.map((p) => p.acierto)) } : { id: 'CAL-07', valores: null, estado: 'faltan' });
    out.push(m.medianaIC ? { id: 'CAL-08', valores: { m: r1(m.medianaTR), a: r1(m.medianaIC[0]), b: r1(m.medianaIC[1]), n: m.nTR }, estado: estadoFrente(m.medianaTR, ps.map((p) => p.medianaTR)) } : { id: 'CAL-08', valores: null, estado: 'faltan' });
  }
  return out;
}

const ESTADO = { supera: 'CAL-09', dentro: 'CAL-10', faltan: 'CAL-11' };
const rellenar = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => String(v?.[k] ?? '—'));

// HTML con las plantillas fijas (src/clinico/plantillas.json). esc: función de escape.
export function fichaHTML(items, plantillas, esc) {
  const P = plantillas.plantillas;
  const li = items.map((x) => (x.valores === null ? `<li data-plantilla="${x.id}">${esc(rellenar(P[x.id].texto, {}).replace(/:.*/, ''))}: <span data-plantilla="${ESTADO.faltan}">${esc(P[ESTADO.faltan].texto)}</span></li>` : `<li><span data-plantilla="${x.id}">${esc(rellenar(P[x.id].texto, x.valores))}</span> · <span data-plantilla="${ESTADO[x.estado]}" data-estado="${x.estado}">${esc(P[ESTADO[x.estado]].texto)}</span></li>`));
  return `<section class="panel ficha-calidad" aria-labelledby="ficha-calidad-titulo" data-ficha-calidad>
      <h2 id="ficha-calidad-titulo" data-plantilla="CAL-01">${esc(P['CAL-01'].texto)}</h2>
      <ul class="resumen">${li.join('')}</ul>
      <p class="ayuda" data-plantilla="CAL-12">${esc(P['CAL-12'].texto)}</p>
    </section>`;
}
