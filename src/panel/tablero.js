// Tablero visual del niño (rediseño R3; revisión del 20 de diciembre de 2026). Tres gráficas que
// responden preguntas de consulta, para leer en segundos:
//   1. ¿Cómo respondió?          dona de los tipos de respuesta (acierto, error, sin respuesta, no válida).
//   2. ¿Cuánto tarda en responder? histograma de los tiempos de respuesta válidos (graficas.js).
//   3. ¿En qué actividad le va mejor? barras de aciertos por actividad, con su intervalo de 95 %.
// Reglas (las mismas del panel, graficas.js): describen, no califican; nunca verde ni rojo para el
// resultado; cada gráfica dice su unidad, su n y cuándo faltan datos; cada color va con su nombre y su
// número escrito (no solo color) y todas traen sus datos en una tabla. Solo fuera del modo de estudio.
// Colores: categóricos de docs/design/design-system.md (validados con el validador de paletas: ninguna
// pareja vecina se confunde con daltonismo). SVG propio, sin bibliotecas ni DOM.
import { botonOrigenHTML } from '../trazabilidad-pantalla.js';
import { esc } from '../html.js';
import { utilizable, validoLatencia, rtDe } from '../indicadores/nucleo.js';
import { wilson } from '../indicadores/estadistica.js';
import { histogramaSVG } from './graficas.js';

const r1 = (x) => Math.round(x * 10) / 10;
const pct = (x) => `${Math.round(100 * x)} %`;

// Tipos de respuesta, en el orden fijo de la dona (el color sigue al tipo, nunca a su tamaño).
export const TIPOS_RESPUESTA = Object.freeze([
  ['acierto', 'Acierto', 'serie-1'],
  ['error', 'Otra opción', 'serie-2'],
  ['omision', 'Sin respuesta', 'serie-3'],
  ['noValida', 'No válida (anticipada o interrumpida)', 'serie-neutra'],
]);

// Cuenta los ensayos de las sesiones con ensayos guardados (las resumidas solo traen aciertos y n).
export function tiposDeRespuesta(historial) {
  const c = { acierto: 0, error: 0, omision: 0, noValida: 0 };
  let resumidas = 0;
  for (const h of historial) {
    if (h.resumen) {
      resumidas += 1;
      continue;
    }
    for (const r of h.ensayos) {
      if (r.sonda) continue;
      if (!utilizable(r) || r.anticipatoria) c.noValida += 1;
      else if (r.omision) c.omision += 1;
      else if (r.acierto) c.acierto += 1;
      else c.error += 1;
    }
  }
  return { cuentas: c, total: c.acierto + c.error + c.omision + c.noValida, resumidas };
}

// Dona: cada parte con su nombre, su número y su porcentaje en la leyenda; la más grande no se
// destaca (no hay «ganador»). Separación de 2 px del fondo entre partes.
export function donaSVG({ titulo, pregunta, partes, nota = '' }) {
  const total = partes.reduce((a, p) => a + p.n, 0);
  const cabecera = `<figcaption><strong>${esc(titulo)}</strong><span class="g-n"> · n = ${total}</span><span class="nb-tablero-pregunta">${esc(pregunta)}</span></figcaption>`;
  if (total < 10) return `<figure class="grafica nb-tablero-grafica" data-grafica="dona" data-insuficiente>${cabecera}<p class="g-vacio">Faltan datos: se necesitan al menos 10 ensayos.</p></figure>`;
  const R = 60;
  const r = 38;
  const cx = 70;
  const cy = 70;
  let angulo = -Math.PI / 2;
  const punto = (rad, a) => `${r1(cx + rad * Math.cos(a))} ${r1(cy + rad * Math.sin(a))}`;
  const arcos = partes
    .filter((p) => p.n > 0)
    .map((p) => {
      const barrido = (p.n / total) * Math.PI * 2;
      const a0 = angulo;
      const a1 = angulo + barrido;
      angulo = a1;
      if (p.n === total) return `<g class="nb-dona-parte" data-parte="${esc(p.id)}"><circle cx="${cx}" cy="${cy}" r="${(R + r) / 2}" fill="none" stroke="var(--${p.color})" stroke-width="${R - r}"/></g>`;
      const grande = barrido > Math.PI ? 1 : 0;
      const d = `M ${punto(R, a0)} A ${R} ${R} 0 ${grande} 1 ${punto(R, a1)} L ${punto(r, a1)} A ${r} ${r} 0 ${grande} 0 ${punto(r, a0)} Z`;
      return `<path class="nb-dona-parte" data-parte="${esc(p.id)}" d="${d}" fill="var(--${p.color})"><title>${esc(p.etiqueta)}: ${p.n} (${pct(p.n / total)})</title></path>`;
    })
    .join('');
  const etiqueta = `${titulo}: ${partes.map((p) => `${p.etiqueta} ${p.n} (${pct(p.n / total)})`).join('; ')}.`;
  const leyenda = `<ul class="nb-tablero-leyenda">${partes
    .map((p) => `<li data-parte="${esc(p.id)}"><span class="nb-muestra" style="--muestra: var(--${p.color})" aria-hidden="true"></span><span class="nb-tablero-nombre">${esc(p.etiqueta)}</span><span class="nb-tablero-valor">${p.n} · ${pct(p.n / total)}</span></li>`)
    .join('')}</ul>`;
  return `<figure class="grafica nb-tablero-grafica" data-grafica="dona">${cabecera}
    <div class="nb-dona"><svg viewBox="0 0 140 140" role="img" aria-label="${esc(etiqueta)}">${arcos}<text class="nb-dona-centro" x="${cx}" y="${cy - 2}" text-anchor="middle">${total}</text><text class="nb-dona-sub" x="${cx}" y="${cy + 14}" text-anchor="middle">ensayos</text></svg>${leyenda}</div>
    ${nota ? `<p class="g-nota">${esc(nota)}</p>` : ''}
    <details class="g-tabla"><summary>Ver los datos</summary><div class="nb-tabla-desplazable" tabindex="0" role="region" aria-label="Datos de la gráfica"><table><thead><tr><th scope="col">Tipo</th><th scope="col">Ensayos</th><th scope="col">Porcentaje</th></tr></thead><tbody>${partes.map((p) => `<tr><td>${esc(p.etiqueta)}</td><td>${p.n}</td><td>${pct(p.n / total)}</td></tr>`).join('')}</tbody></table></div></details></figure>`;
}

// Aciertos por actividad (respuestas utilizables, sin sondas ni omisiones), con Wilson de 95 %.
export function aciertosPorActividad(historial) {
  const m = new Map();
  for (const h of historial) {
    const filas = h.resumen
      ? Object.entries(h.resumen.por_actividad ?? {}).map(([a, v]) => [a, v.respuestas?.aciertos ?? 0, v.respuestas?.n ?? 0])
      : [...new Set(h.ensayos.map((r) => r.actividad))].map((a) => {
          const resp = h.ensayos.filter((x) => x.actividad === a && utilizable(x) && !x.sonda && !x.omision);
          return [a, resp.filter((x) => x.acierto).length, resp.length];
        });
    for (const [a, x, n] of filas) {
      const v = m.get(a) ?? { actividad: a, aciertos: 0, n: 0 };
      v.aciertos += x;
      v.n += n;
      m.set(a, v);
    }
  }
  return [...m.values()].filter((v) => v.n > 0).sort((a, b) => a.actividad.localeCompare(b.actividad)).map((v) => ({ ...v, p: v.aciertos / v.n, ic: wilson(v.aciertos, v.n) }));
}

// Barras horizontales en un solo color (es la misma medida en todas), con el intervalo como bigote y
// la n escrita. El eje va de 0 a 100 %: no se recorta para exagerar diferencias.
export function barrasActividadSVG({ titulo, pregunta, filas, fichas = {} }) {
  const cabecera = `<figcaption><strong>${esc(titulo)}</strong> <span class="g-unidad">(% de respuestas)</span><span class="nb-tablero-pregunta">${esc(pregunta)}</span></figcaption>`;
  if (!filas.length) return `<figure class="grafica nb-tablero-grafica" data-grafica="barras" data-insuficiente>${cabecera}<p class="g-vacio">Todavía no hay respuestas registradas.</p></figure>`;
  const W = 360;
  const fila = 30;
  const izq = 64;
  const der = W - 52;
  const H = filas.length * fila + 24;
  const x = (p) => izq + p * (der - izq);
  const g = [0, 0.5, 1].map((t) => `<line class="g-rejilla" x1="${r1(x(t))}" x2="${r1(x(t))}" y1="4" y2="${H - 18}"/><text class="g-tick" x="${r1(x(t))}" y="${H - 4}" text-anchor="middle">${Math.round(t * 100)}</text>`);
  filas.forEach((f, i) => {
    const y = 8 + i * fila;
    g.push(`<text class="g-tick nb-barra-rotulo" x="${izq - 8}" y="${y + 13}" text-anchor="end">${esc(f.actividad)}</text>`);
    g.push(`<rect class="nb-barra-fondo" x="${izq}" y="${y + 3}" width="${r1(der - izq)}" height="14" rx="4"/>`);
    g.push(`<rect class="nb-barra-dato" x="${izq}" y="${y + 3}" width="${r1(Math.max(2, x(f.p) - izq))}" height="14" rx="4"><title>${esc(f.actividad)}: ${f.aciertos} de ${f.n} (${pct(f.p)}); intervalo de 95 %: ${pct(f.ic[0])} a ${pct(f.ic[1])}</title></rect>`);
    g.push(`<line class="nb-barra-ic" x1="${r1(x(f.ic[0]))}" x2="${r1(x(f.ic[1]))}" y1="${y + 10}" y2="${y + 10}"/><line class="nb-barra-ic" x1="${r1(x(f.ic[0]))}" x2="${r1(x(f.ic[0]))}" y1="${y + 5}" y2="${y + 15}"/><line class="nb-barra-ic" x1="${r1(x(f.ic[1]))}" x2="${r1(x(f.ic[1]))}" y1="${y + 5}" y2="${y + 15}"/>`);
    g.push(`<text class="g-tick nb-barra-n" x="${der + 6}" y="${y + 13}">${pct(f.p)}</text>`);
  });
  const etiqueta = `${titulo}: ${filas.map((f) => `${f.actividad} ${pct(f.p)} de ${f.n}`).join('; ')}.`;
  const nombre = (a) => (fichas[a]?.nombre ? `${a} ${fichas[a].nombre}` : a);
  return `<figure class="grafica nb-tablero-grafica" data-grafica="barras">${cabecera}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(etiqueta)}">${g.join('')}</svg>
    <ul class="nb-origen-lista">${filas.map((f) => `<li><strong>${esc(f.actividad)}</strong> ${pct(f.p)} ${botonOrigenHTML(`actividad|${f.actividad}|${f.aciertos}|${f.n}`, `el porcentaje de ${f.actividad}`)}</li>`).join('')}</ul>
    <p class="g-nota">La línea sobre cada barra es el intervalo de 95 %: con pocas respuestas es ancho y dos actividades pueden no ser distintas aunque sus barras lo parezcan. Cada actividad mide una tarea distinta: compararlas no dice qué habilidad está «más avanzada».</p>
    <details class="g-tabla"><summary>Ver los datos</summary><div class="nb-tabla-desplazable" tabindex="0" role="region" aria-label="Datos de la gráfica"><table><thead><tr><th scope="col">Actividad</th><th scope="col">Aciertos</th><th scope="col">Respuestas</th><th scope="col">Porcentaje</th><th scope="col">Intervalo de 95 %</th></tr></thead><tbody>${filas.map((f) => `<tr><td>${esc(nombre(f.actividad))}</td><td>${f.aciertos}</td><td>${f.n}</td><td>${pct(f.p)}</td><td>${pct(f.ic[0])} a ${pct(f.ic[1])}</td></tr>`).join('')}</tbody></table></div></details></figure>`;
}

// El tablero: las tres gráficas de todas las sesiones con ensayos del niño.
export function tableroHTML(historial, { fichas = {} } = {}) {
  if (!historial.length) return '';
  const t = tiposDeRespuesta(historial);
  const partes = TIPOS_RESPUESTA.map(([id, etiqueta, color]) => ({ id, etiqueta, color, n: t.cuentas[id] }));
  const tiempos = historial.flatMap((h) => (h.resumen ? [] : h.ensayos.filter(validoLatencia).map(rtDe)));
  const dona = donaSVG({
    titulo: '¿Cómo respondió?',
    pregunta: 'Todos los ensayos de sus sesiones, por tipo de respuesta.',
    partes,
    nota: `«No válida»: respuestas antes de 150 ms (anticipadas) o ensayos interrumpidos. Las barras de cada actividad usan las mismas respuestas que el panel (incluyen las anticipadas).${t.resumidas ? ` No incluye ${t.resumidas === 1 ? 'una sesión importada' : `${t.resumidas} sesiones importadas`} solo como resumen.` : ''}`,
  });
  const histo = histogramaSVG({ titulo: '¿Cuánto tarda en responder?', tiempos }).replace('</figcaption>', '<span class="nb-tablero-pregunta">Tiempos de respuesta válidos de todas sus sesiones. Responder rápido no es lo mismo que responder bien.</span></figcaption>');
  const barras = barrasActividadSVG({ titulo: '¿Cómo le va en cada actividad?', pregunta: 'Aciertos sobre las respuestas que dio, por actividad.', filas: aciertosPorActividad(historial), fichas });
  return `<section class="nb-seccion nb-tablero" aria-labelledby="tablero-titulo" data-tablero>
    <header><h2 id="tablero-titulo">Resumen visual</h2></header>
    <p class="ayuda">Tres preguntas que se leen en segundos. Son <span class="nb-naturaleza" data-naturaleza="medicion">Medición</span> de los ensayos, no una evaluación del niño; cada una trae sus datos en una tabla.</p>
    <div class="nb-tablero-rejilla">${dona}${histo.replace('class="grafica grafica-histograma"', 'class="grafica grafica-histograma nb-tablero-grafica"')}${barras}</div>
  </section>`;
}
