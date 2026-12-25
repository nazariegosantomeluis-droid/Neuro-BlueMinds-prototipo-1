// Línea de tiempo de bandas por actividad (etapa 3, lote L6; docs/propuesta/propuesta.md, B.6). Lógica
// pura y HTML, sin DOM. «Qué dificultad tuvo cada actividad y por qué cambió.»
//
// Se sigue la BANDA DE INICIO de cada sesión, que es la que se prepara. Los cambios dentro de una
// sesión son pasajeros y se anotan aparte:
//   - en la familiarización, la escalera de la familiarización;
//   - en las demás fases, la regla de adaptación C8 (con la envolvente de seguridad). Si la sesión
//     guardó sus propuestas ejecutadas se dice «registrada»; si no, se dice que no hay registro.
// Un cambio de la banda de inicio entre dos sesiones se atribuye:
//   - al motor, solo si hay una decisión del profesional (aceptada o modificada) sobre una propuesta
//     del motor para esa actividad y esa banda, tomada entre las dos sesiones;
//   - si no, al profesional al preparar la sesión (las bandas de inicio solo cambian ahí).
// Ningún modelo infiere quién decidió: son reglas sobre lo guardado.
import { esc } from '../html.js';
import { botonOrigenHTML } from '../trazabilidad-pantalla.js';

const N = (x) => Number.isFinite(x);
const QUIEN = {
  motor: 'Propuesta del motor, aceptada por el profesional',
  motor_modificada: 'Propuesta del motor, modificada por el profesional',
  profesional: 'El profesional, al preparar la sesión',
  inicial: 'Banda inicial de la actividad',
};
const DURANTE = {
  escalera: 'Escalera de la familiarización',
  c8: 'Lo hizo la regla de adaptación C8',
  c8_sin_registro: 'La sesión no guardó el registro de la regla C8',
};
export const TEXTOS_BANDAS = Object.freeze({ QUIEN, DURANTE });

// Bandas por las que pasó una actividad en una sesión, en el orden en que aparecieron.
export function recorridoDe(h, actividad) {
  if (h.ensayos?.length) {
    const out = [];
    for (const r of h.ensayos) if (r.actividad === actividad && r.banda && out.at(-1) !== r.banda) out.push(r.banda);
    return out;
  }
  const par = (h.resumen?.recorridas ?? []).find(([a]) => a === actividad);
  return par ? [...par[1]].filter(Boolean) : [];
}

const tiempo = (iso) => {
  const t = Date.parse(iso ?? '');
  return N(t) ? t : null;
};

// historial: historialDelNino. decisiones: las del almacén de aprendizaje del niño.
export function lineaDeBandas(historial, actividad, { decisiones = [] } = {}) {
  const sesiones = historial
    .map((h) => ({ h, recorrido: recorridoDe(h, actividad) }))
    .filter((x) => x.recorrido.length)
    .map(({ h, recorrido }) => ({ numero: h.numero, sesionId: h.sesion.sesion_id, inicio: h.sesion.inicio ?? null, fase: h.sesion.modo_fase ?? null, banda: recorrido[0], recorrido, c8Registrada: (h.sesion.adaptacion_propuestas ?? []).some((p) => p?.ejecutada) }));
  const cambios = [];
  sesiones.forEach((s, k) => {
    // Primero cómo empezó la sesión; después lo que pasó dentro de ella.
    const previa = sesiones[k - 1];
    if (!previa) cambios.push({ numero: s.numero, inicio: s.inicio, momento: 'inicio', de: null, a: s.banda, tipo: 'inicial', texto: QUIEN.inicial });
    else if (previa.banda !== s.banda) {
      const desde = tiempo(previa.inicio) ?? -Infinity;
      const hasta = tiempo(s.inicio) ?? Infinity;
      const d = decisiones.find((x) => (x.decision === 'aceptada' || x.decision === 'modificada') && x.recomendacion?.actividad === actividad && x.recomendacion?.bandaPropuesta === s.banda && x.fecha > desde && x.fecha <= hasta);
      const tipo = d ? (d.decision === 'modificada' ? 'motor_modificada' : 'motor') : 'profesional';
      cambios.push({ numero: s.numero, inicio: s.inicio, momento: 'entre', de: previa.banda, a: s.banda, tipo, texto: QUIEN[tipo], decision: d?.id ?? null });
    }
    if (s.recorrido.length > 1) {
      const tipo = s.fase === 'familiarizacion' ? 'escalera' : s.c8Registrada ? 'c8' : 'c8_sin_registro';
      cambios.push({ numero: s.numero, inicio: s.inicio, momento: 'durante', de: s.recorrido[0], a: s.recorrido.at(-1), recorrido: s.recorrido, tipo, texto: DURANTE[tipo] });
    }
  });
  return { actividad, sesiones, cambios };
}

const fechaCorta = (iso) => {
  const t = tiempo(iso);
  return t === null ? '' : new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
};
const r1 = (x) => Math.round(x * 10) / 10;

// Gráfica de escalones de la banda de inicio, con lo recorrido dentro de cada sesión, más la lista de
// cambios (que también es la alternativa para lector de pantalla). ordenBandas: ['B1', 'B2', …].
export function bandasSVG(linea, { nombre = linea.actividad, ordenBandas = null } = {}) {
  const { sesiones, cambios } = linea;
  if (!sesiones.length) return '';
  const orden = ordenBandas?.length ? ordenBandas : [...new Set(sesiones.flatMap((s) => s.recorrido))].sort();
  const nivel = (b) => Math.max(0, orden.indexOf(b));
  const W = 360;
  const izq = 34;
  const der = 10;
  const arr = 10;
  const abajo = 24;
  const H = arr + abajo + Math.max(2, orden.length) * 26;
  const y = (b) => r1(H - abajo - (nivel(b) + 0.5) * ((H - abajo - arr) / orden.length));
  const paso = (W - izq - der) / sesiones.length;
  const x = (k) => r1(izq + paso * (k + 0.5));
  const g = [];
  orden.forEach((b) => g.push(`<line class="g-rejilla" x1="${izq}" x2="${W - der}" y1="${y(b)}" y2="${y(b)}"/><text class="g-tick" x="${izq - 6}" y="${y(b) + 4}" text-anchor="end">${esc(b)}</text>`));
  // Lo recorrido dentro de la sesión: una barra discontinua entre la banda más baja y la más alta.
  sesiones.forEach((s, k) => {
    if (s.recorrido.length < 2) return;
    const niveles = s.recorrido.map(nivel);
    const lo = orden[Math.min(...niveles)];
    const hi = orden[Math.max(...niveles)];
    g.push(`<line class="g-recorrido" x1="${x(k)}" x2="${x(k)}" y1="${y(lo)}" y2="${y(hi)}"/>`);
  });
  // Escalones de la banda de inicio.
  const d = sesiones.map((s, k) => `${k ? `H${x(k)}V${y(s.banda)}` : `M${x(k)} ${y(s.banda)}`}`).join('');
  g.push(`<path class="g-escalon" d="${d}"/>`);
  sesiones.forEach((s, k) => {
    const entre = cambios.find((c) => c.momento === 'entre' && c.numero === s.numero);
    const forma = entre?.tipo?.startsWith('motor')
      ? `<path class="g-punto g-motor" d="M${x(k)} ${r1(y(s.banda) - 6.5)}L${r1(x(k) + 6.5)} ${y(s.banda)}L${x(k)} ${r1(y(s.banda) + 6.5)}L${r1(x(k) - 6.5)} ${y(s.banda)}Z"/>`
      : entre
        ? `<rect class="g-punto g-profesional" x="${r1(x(k) - 5)}" y="${r1(y(s.banda) - 5)}" width="10" height="10"/>`
        : `<circle class="g-punto" cx="${x(k)}" cy="${y(s.banda)}" r="4"/>`;
    g.push(`<g class="g-marca">${forma}<title>${esc(`Sesión ${s.numero}: empezó en ${s.banda}${s.recorrido.length > 1 ? `, pasó por ${s.recorrido.join(', ')}` : ''}`)}</title></g>`);
    if (sesiones.length <= 16 || k % 2 === 0) g.push(`<text class="g-tick" x="${x(k)}" y="${H - 8}" text-anchor="middle">${s.numero}</text>`);
  });
  const lista = cambios
    .map((c) => `<li data-cambio-banda="${c.tipo}"><strong>Sesión ${c.numero}${c.inicio ? ` (${esc(fechaCorta(c.inicio))})` : ''}</strong>: ${c.momento === 'inicio' ? `empezó en ${esc(c.a)}` : c.momento === 'durante' ? `${esc(c.recorrido.join(' → '))} durante la sesión` : `${esc(c.de)} → ${esc(c.a)} al empezar`}. ${esc(c.texto)}.</li>`)
    .join('');
  const etiqueta = `${nombre}: banda de inicio por sesión, ${sesiones.map((s) => `sesión ${s.numero} ${s.banda}`).join('; ')}.`;
  return `<figure class="grafica grafica-bandas" data-grafica="bandas" data-actividad="${esc(linea.actividad)}">
    <figcaption><strong>${esc(nombre)}</strong><span class="g-n"> · ${sesiones.length} ${sesiones.length === 1 ? 'sesión' : 'sesiones'}</span></figcaption>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(etiqueta)}">${g.join('')}</svg>
    <ul class="g-cambios">${lista}</ul>
    ${botonOrigenHTML(`bandas|${linea.actividad}`, `las bandas de ${linea.actividad}`)}
  </figure>`;
}

export const LEYENDA_BANDAS = `
  <ul class="nb-leyenda" data-leyenda-bandas>
    <li><svg viewBox="0 0 28 16" aria-hidden="true"><path d="M2 12H12V4H26" fill="none" stroke="currentColor" stroke-width="2"/></svg>Banda con que empezó cada sesión</li>
    <li><svg viewBox="0 0 28 16" aria-hidden="true"><path d="M14 1V15" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/></svg>Bandas recorridas dentro de la sesión</li>
    <li><svg viewBox="0 0 28 16" aria-hidden="true"><path d="M14 1.5L20.5 8L14 14.5L7.5 8Z" fill="currentColor"/></svg>Cambio propuesto por el motor y aceptado</li>
    <li><svg viewBox="0 0 28 16" aria-hidden="true"><rect x="9" y="3" width="10" height="10" fill="currentColor"/></svg>Cambio del profesional</li>
  </ul>`;

// Sección completa del panel: una gráfica por actividad con bandas.
export function bandasHTML(historial, { decisiones = [], fichas = {} } = {}) {
  const actividades = [...new Set(historial.flatMap((h) => (h.ensayos?.length ? h.ensayos.map((r) => r.actividad) : (h.resumen?.recorridas ?? []).map(([a]) => a))))].filter(Boolean).sort();
  const figuras = actividades
    .map((a) => {
      const linea = lineaDeBandas(historial, a, { decisiones });
      const ordenBandas = (fichas[a]?.bandas ?? []).map((b) => b.id ?? b).filter(Boolean);
      return linea.sesiones.length ? bandasSVG(linea, { nombre: fichas[a]?.nombre ? `${a} ${fichas[a].nombre}` : a, ordenBandas }) : '';
    })
    .join('');
  if (!figuras) return '';
  return `<section class="nb-seccion panel-bandas" aria-labelledby="bandas-titulo" data-bandas>
    <header><h2 id="bandas-titulo">Bandas por actividad</h2></header>
    <p class="ayuda">Qué dificultad tuvo cada actividad y por qué cambió. Quién decidió sale de lo guardado: una decisión sobre una propuesta del motor, la preparación de la sesión o los cambios de la regla durante la sesión.</p>
    ${LEYENDA_BANDAS}
    <div class="graficas">${figuras}</div>
  </section>`;
}
