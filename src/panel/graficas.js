// Gráficas del panel del terapeuta (etapa 3 de la evolución). SVG propio, sin bibliotecas ni DOM,
// para probarlas en Node y que funcionen sin conexión.
//
// Reglas (Modelo 4.4 y principios de la evolución):
// - Describen; no califican. Un solo color de marca para el dato y grises neutros para la banda de
//   variación habitual. Nunca verde o rojo, nunca una puntuación global.
// - Cada gráfica dice qué representa, su unidad y cuántas observaciones tiene, muestra el intervalo
//   cuando existe y dice cuando no hay datos suficientes.
// - Se muestran fuera del modo de estudio: en el estudio el panel solo usa sus frases fijas
//   (Arquitectura 8.3).
import { esc } from '../html.js';
import { PARAMETROS as P } from '../indicadores/parametros.js';

const N = (x) => x !== null && x !== undefined && Number.isFinite(x);
const r1 = (x) => Math.round(x * 10) / 10;

// Formato de un valor según su unidad: proporciones con 2 decimales, ms sin decimales.
export function formato(x, unidad = '') {
  if (!N(x)) return '—';
  if (/ms$/.test(unidad.trim()) && !/ln/.test(unidad)) return `${Math.round(x)}`;
  return Math.abs(x) >= 100 ? `${Math.round(x)}` : x.toFixed(2);
}

// Dominio de un eje: los valores, los intervalos y la banda, con un margen; las proporciones de 0 a 1.
export function dominio(valores, { proporcion = false } = {}) {
  if (proporcion) return [0, 1];
  const xs = valores.filter(N);
  if (!xs.length) return [0, 1];
  let lo = Math.min(...xs);
  let hi = Math.max(...xs);
  if (lo === hi) {
    const d = Math.abs(lo) * 0.1 || 1;
    lo -= d;
    hi += d;
  }
  const m = (hi - lo) * 0.08;
  return [lo - m, hi + m];
}

// Marcas «redondas» de un eje (1, 2 o 5 × 10^k), entre 3 y 6.
export function marcas([lo, hi], deseadas = 4) {
  const paso0 = (hi - lo) / deseadas;
  const pot = 10 ** Math.floor(Math.log10(paso0));
  const paso = [1, 2, 5, 10].map((f) => f * pot).find((p) => (hi - lo) / p <= deseadas + 1) ?? 10 * pot;
  const out = [];
  for (let k = Math.ceil(lo / paso - 1e-9); k * paso <= hi + 1e-9; k++) out.push(Number((k * paso).toFixed(10)));
  return out;
}

const escala = ([d0, d1], [r0, r1]) => (x) => r0 + ((x - d0) / (d1 - d0 || 1)) * (r1 - r0);

// ---------- Valor del día con su intervalo y la banda de la línea base ----------
// { nombre, unidad, valor, inferior, superior, n, banda: { minimo, maximo } | null, proporcion }
export function intervaloSVG({ nombre, unidad = '', valor, inferior = null, superior = null, n = null, banda = null, proporcion = false }) {
  if (!N(valor)) return '';
  const W = 320;
  const H = 40;
  const dom = dominio([valor, inferior, superior, banda?.minimo, banda?.maximo], { proporcion });
  const x = escala(dom, [12, W - 12]);
  const y = 18;
  const conIC = N(inferior) && N(superior);
  const partes = [];
  if (banda && N(banda.minimo) && N(banda.maximo)) {
    const a = x(Math.max(dom[0], banda.minimo));
    const b = x(Math.min(dom[1], banda.maximo));
    partes.push(`<rect class="g-banda" x="${r1(a)}" y="${y - 9}" width="${r1(Math.max(1, b - a))}" height="18" rx="4"/>`);
  }
  partes.push(`<line class="g-eje" x1="12" x2="${W - 12}" y1="${y}" y2="${y}"/>`);
  if (conIC) partes.push(`<line class="g-ic" x1="${r1(x(inferior))}" x2="${r1(x(superior))}" y1="${y}" y2="${y}"/><line class="g-ic" x1="${r1(x(inferior))}" x2="${r1(x(inferior))}" y1="${y - 5}" y2="${y + 5}"/><line class="g-ic" x1="${r1(x(superior))}" x2="${r1(x(superior))}" y1="${y - 5}" y2="${y + 5}"/>`);
  partes.push(`<circle class="g-punto" cx="${r1(x(valor))}" cy="${y}" r="5"/>`);
  partes.push(`<text class="g-tick" x="12" y="${H - 2}">${esc(formato(dom[0], unidad))}</text><text class="g-tick" x="${W - 12}" y="${H - 2}" text-anchor="end">${esc(formato(dom[1], unidad))}</text>`);
  const u = unidad.trim();
  const etiqueta = `${nombre}: ${formato(valor, u)}${u && u !== '' ? ` ${u}` : ''}${conIC ? `, intervalo de 95 % de ${formato(inferior, u)} a ${formato(superior, u)}` : ''}${N(n) ? ` (n = ${n})` : ''}${banda ? `; variación habitual de ${formato(banda.minimo, u)} a ${formato(banda.maximo, u)}` : '; sin línea base'}.`;
  return `<figure class="grafica grafica-intervalo" data-grafica="intervalo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(etiqueta)}"><title>${esc(etiqueta)}</title>${partes.join('')}</svg></figure>`;
}

// ---------- Lectura de una serie en lenguaje claro (lote L6) ----------
// Decisión P16 (Modelo 6.4; MOD-11): «por arriba» o «por abajo» solo cuando la última sesión y la
// anterior salen de la franja hacia el mismo lado; una sesión suelta fuera no lleva frase de
// comparación. R15: frases simétricas, sin calificar el sentido. R17: nunca «sin cambio».
// puntos: [{ valor, banda, fuera: 'arriba' | 'abajo' | null }] en orden de sesión (fuera ya calculado
// con la banda de la línea base, también la binomial de A4 y A5).
export const LECTURAS_SERIE = Object.freeze({
  sin_dato: 'La última sesión no tiene este indicador.',
  sin_base: 'Todavía no hay línea base completa: los valores se muestran sin compararlos.',
  dentro: 'La última sesión está dentro de su variación habitual.',
  una_fuera: 'La última sesión quedó fuera de la franja. Una sola sesión no se compara: hacen falta dos seguidas del mismo lado.',
  arriba: 'Por arriba de su variación habitual en la última sesión y en la anterior.',
  abajo: 'Por abajo de su variación habitual en la última sesión y en la anterior.',
});
export const PIE_LECTURA = 'Es una descripción, no una causa.';
export function lecturaDeSerie(puntos, { consecutivas = P.bandaVariacion.sesionesConsecutivas } = {}) {
  const ultimo = puntos.at(-1);
  if (!ultimo || !N(ultimo.valor)) return 'sin_dato';
  if (!ultimo.banda) return 'sin_base';
  if (!ultimo.fuera) return 'dentro';
  const tramo = puntos.slice(-consecutivas);
  return tramo.length === consecutivas && tramo.every((p) => N(p.valor) && p.fuera === ultimo.fuera) ? ultimo.fuera : 'una_fuera';
}

// ---------- Evolución de un indicador a lo largo de las sesiones ----------
// puntos: [{ sesion: número, valor, inferior, superior, n, banda: {minimo, maximo} | null }]
// (un punto con valor null es una sesión sin dato). Las sesiones de la línea base se marcan aparte.
export function evolucionSVG({ titulo, unidad = '', puntos, proporcion = false, nota = '' }) {
  const conDato = puntos.filter((p) => N(p.valor));
  const u = unidad.trim();
  const cabecera = `<figcaption><strong>${esc(titulo)}</strong>${u ? ` <span class="g-unidad">(${esc(u)})</span>` : ''}<span class="g-n"> · ${conDato.length} de ${puntos.length} sesiones con dato</span></figcaption>`;
  if (conDato.length < 2) {
    return `<figure class="grafica grafica-evolucion" data-grafica="evolucion" data-insuficiente>${cabecera}<p class="g-vacio">Faltan datos: se necesitan al menos 2 sesiones con este indicador para dibujar su evolución.</p></figure>`;
  }
  const W = 360;
  const H = 168;
  const izq = 44;
  const der = 10;
  const arr = 10;
  const abajo = 26;
  const dom = dominio(puntos.flatMap((p) => [p.valor, p.inferior, p.superior, p.banda?.minimo, p.banda?.maximo]), { proporcion });
  const y = escala(dom, [H - abajo, arr]);
  const xs = puntos.map((p) => p.sesion);
  const x = escala([Math.min(...xs) - 0.5, Math.max(...xs) + 0.5], [izq, W - der]);
  const g = [];
  for (const t of marcas(dom)) {
    if (t < dom[0] || t > dom[1]) continue;
    g.push(`<line class="g-rejilla" x1="${izq}" x2="${W - der}" y1="${r1(y(t))}" y2="${r1(y(t))}"/><text class="g-tick" x="${izq - 6}" y="${r1(y(t)) + 4}" text-anchor="end">${esc(formato(t, u))}</text>`);
  }
  // Banda de variación habitual: un tramo por sesión (en A4 y A5 depende de los ensayos de la sesión).
  const conBanda = puntos.filter((p) => p.banda && N(p.banda.minimo) && N(p.banda.maximo));
  if (conBanda.length) {
    const ancho = Math.max(4, x(1) - x(0));
    for (const p of conBanda) {
      const a = y(Math.min(dom[1], p.banda.maximo));
      const b = y(Math.max(dom[0], p.banda.minimo));
      g.push(`<rect class="g-banda" x="${r1(x(p.sesion) - ancho / 2)}" y="${r1(a)}" width="${r1(ancho)}" height="${r1(Math.max(1, b - a))}"/>`);
    }
  }
  // Línea entre sesiones consecutivas con dato; un hueco donde falta.
  let tramo = [];
  const tramos = [];
  for (const p of puntos) {
    if (N(p.valor)) tramo.push(`${r1(x(p.sesion))},${r1(y(p.valor))}`);
    else if (tramo.length) (tramos.push(tramo), (tramo = []));
  }
  if (tramo.length) tramos.push(tramo);
  for (const t of tramos) if (t.length > 1) g.push(`<polyline class="g-linea" points="${t.join(' ')}"/>`);
  for (const p of puntos) {
    const cx = r1(x(p.sesion));
    if (!N(p.valor)) {
      g.push(`<text class="g-sin" x="${cx}" y="${H - abajo - 4}" text-anchor="middle">·</text>`);
      continue;
    }
    if (N(p.inferior) && N(p.superior)) g.push(`<line class="g-ic" x1="${cx}" x2="${cx}" y1="${r1(y(p.inferior))}" y2="${r1(y(p.superior))}"/>`);
    const desc = `Sesión ${p.sesion}: ${formato(p.valor, u)}${u ? ` ${u}` : ''}${N(p.inferior) && N(p.superior) ? ` (intervalo de 95 % de ${formato(p.inferior, u)} a ${formato(p.superior, u)})` : ''}${N(p.n) ? `, n = ${p.n}` : ''}`;
    // La última sesión con dato se dibuja como rombo: se distingue por la forma, no solo por el color.
    const cy = r1(y(p.valor));
    const marca = p === conDato.at(-1)
      ? `<path class="g-punto g-ultima" d="M${cx} ${r1(cy - 6.5)}L${r1(cx + 6.5)} ${cy}L${cx} ${r1(cy + 6.5)}L${r1(cx - 6.5)} ${cy}Z"/>`
      : `<circle class="g-punto${p.base ? ' g-base' : ''}" cx="${cx}" cy="${cy}" r="4.5"/>`;
    g.push(`<g class="g-marca"><circle class="g-golpe" cx="${cx}" cy="${cy}" r="12"/>${marca}<title>${esc(p === conDato.at(-1) ? `Última sesión. ${desc}` : desc)}</title></g>`);
  }
  for (const p of puntos) g.push(`<text class="g-tick" x="${r1(x(p.sesion))}" y="${H - 8}" text-anchor="middle">${p.sesion}</text>`);
  const resumen = `${titulo}${u ? ` en ${u}` : ''}: ${conDato.map((p) => `sesión ${p.sesion} ${formato(p.valor, u)}`).join('; ')}.`;
  const LADO = { arriba: 'Por arriba', abajo: 'Por abajo' };
  const filas = puntos
    .map((p) => `<tr><td>${p.sesion}</td><td>${esc(formato(p.valor, u))}</td><td>${N(p.inferior) && N(p.superior) ? `${esc(formato(p.inferior, u))} a ${esc(formato(p.superior, u))}` : '—'}</td><td>${N(p.n) ? p.n : '—'}</td><td>${p.banda ? `${esc(formato(p.banda.minimo, u))} a ${esc(formato(p.banda.maximo, u))}` : '—'}</td><td>${!N(p.valor) || !p.banda ? '—' : LADO[p.fuera] ?? 'Dentro'}</td></tr>`)
    .join('');
  const lectura = lecturaDeSerie(puntos);
  return `<figure class="grafica grafica-evolucion nb-serie" data-grafica="evolucion" data-lectura="${lectura}">${cabecera}
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(resumen)}">${g.join('')}</svg>
    <p class="g-lectura">${esc(LECTURAS_SERIE[lectura])} ${esc(PIE_LECTURA)}</p>
    ${nota ? `<p class="g-nota">${esc(nota)}</p>` : ''}
    <details class="g-tabla"><summary>Ver los datos</summary><table><thead><tr><th scope="col">Sesión</th><th scope="col">Valor</th><th scope="col">Intervalo de 95 %</th><th scope="col">n</th><th scope="col">Variación habitual</th><th scope="col">Respecto de la franja</th></tr></thead><tbody>${filas}</tbody></table></details></figure>`;
}

// ---------- Distribución de los tiempos de respuesta de una sesión ----------
// tiempos: ms de las respuestas válidas. Barras de ancho fijo (Freedman-Diaconis, entre 6 y 16
// barras) y la mediana marcada. Con menos de 10 tiempos no se dibuja.
export const MINIMO_HISTOGRAMA = 10;
export function histogramaSVG({ titulo, tiempos }) {
  const ts = tiempos.filter((t) => N(t) && t > 0).sort((a, b) => a - b);
  const cabecera = `<figcaption><strong>${esc(titulo)}</strong> <span class="g-unidad">(ms)</span><span class="g-n"> · n = ${ts.length}</span></figcaption>`;
  if (ts.length < MINIMO_HISTOGRAMA) return `<figure class="grafica grafica-histograma" data-grafica="histograma" data-insuficiente>${cabecera}<p class="g-vacio">Faltan datos: se necesitan al menos ${MINIMO_HISTOGRAMA} tiempos válidos.</p></figure>`;
  const q = (p) => ts[Math.min(ts.length - 1, Math.floor(p * (ts.length - 1)))];
  const iqr = q(0.75) - q(0.25);
  const ancho0 = iqr > 0 ? 2 * iqr * ts.length ** (-1 / 3) : (ts.at(-1) - ts[0]) / 8 || 100;
  const nb = Math.min(16, Math.max(6, Math.ceil((ts.at(-1) - ts[0]) / ancho0)));
  const ancho = (ts.at(-1) - ts[0]) / nb || 1;
  const cuentas = Array.from({ length: nb }, () => 0);
  for (const t of ts) cuentas[Math.min(nb - 1, Math.floor((t - ts[0]) / ancho))]++;
  const W = 360;
  const H = 150;
  const izq = 30;
  const abajo = 26;
  const max = Math.max(...cuentas);
  const x = escala([ts[0], ts.at(-1)], [izq, W - 10]);
  const y = escala([0, max], [H - abajo, 10]);
  const g = [];
  for (const t of marcas([0, max], 3)) g.push(`<line class="g-rejilla" x1="${izq}" x2="${W - 10}" y1="${r1(y(t))}" y2="${r1(y(t))}"/><text class="g-tick" x="${izq - 6}" y="${r1(y(t)) + 4}" text-anchor="end">${t}</text>`);
  cuentas.forEach((c, i) => {
    if (!c) return;
    const a = x(ts[0] + i * ancho) + 1;
    const b = x(ts[0] + (i + 1) * ancho) - 1;
    g.push(`<rect class="g-barra" x="${r1(a)}" y="${r1(y(c))}" width="${r1(Math.max(1, b - a))}" height="${r1(H - abajo - y(c))}" rx="2"><title>${Math.round(ts[0] + i * ancho)} a ${Math.round(ts[0] + (i + 1) * ancho)} ms: ${c}</title></rect>`);
  });
  const med = ts.length % 2 ? ts[(ts.length - 1) / 2] : (ts[ts.length / 2 - 1] + ts[ts.length / 2]) / 2;
  g.push(`<line class="g-mediana" x1="${r1(x(med))}" x2="${r1(x(med))}" y1="8" y2="${H - abajo}"/>`);
  for (const t of marcas([ts[0], ts.at(-1)], 4)) if (t >= ts[0] && t <= ts.at(-1)) g.push(`<text class="g-tick" x="${r1(x(t))}" y="${H - 8}" text-anchor="middle">${t}</text>`);
  const etiqueta = `${titulo}: ${ts.length} tiempos de ${Math.round(ts[0])} a ${Math.round(ts.at(-1))} ms; mediana ${Math.round(med)} ms.`;
  return `<figure class="grafica grafica-histograma" data-grafica="histograma">${cabecera}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(etiqueta)}">${g.join('')}</svg><p class="g-nota">La línea vertical es la mediana (${Math.round(med)} ms). Cuenta respuestas válidas: sin omisiones, anticipatorias ni ensayos interrumpidos.</p></figure>`;
}
