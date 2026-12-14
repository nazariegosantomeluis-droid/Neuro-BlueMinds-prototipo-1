// Gráficas del sistema de diseño (etapa 8). SVG propio, sin bibliotecas ni DOM (se prueban en Node y
// funcionan sin conexión). Cada gráfica dice qué muestra, su n, su intervalo, y trae su tabla de datos
// como alternativa accesible. El dato va en azul de marca; la incertidumbre como banda translúcida; la
// calidad baja con punto punteado; el apoyo con punto relleno; nunca verde ni rojo.
import { esc } from '../html.js';

const pct = (x) => `${Math.round(100 * x)} %`;

// Trayectoria de una proporción por sesión con su intervalo de 95 % y una referencia (θ*).
// serie: [{ k, p, ic, n, calidadBaja, apoyo, sesion_id, fecha }]
export function trayectoriaSVG(serie, { titulo = 'Precisión sin apoyo por sesión', referencia = null, ancho = 640, alto = 240, id = 'tray' } = {}) {
  const puntos = serie.filter((s) => s.p !== null && s.p !== undefined);
  if (!puntos.length) return `<p class="nb-vacio-texto" data-sin-datos>${esc(titulo)}: sin datos todavía.</p>`;
  const m = { izq: 44, der: 16, arr: 14, aba: 30 };
  const W = ancho - m.izq - m.der;
  const H = alto - m.arr - m.aba;
  const kMin = puntos[0].k;
  const kMax = Math.max(puntos.at(-1).k, kMin + 1);
  const X = (k) => m.izq + ((k - kMin) / (kMax - kMin)) * W;
  const Y = (p) => m.arr + (1 - p) * H;
  const banda = puntos.filter((s) => s.ic);
  const poligono = banda.length >= 2 ? [...banda.map((s) => `${X(s.k).toFixed(1)},${Y(s.ic[1]).toFixed(1)}`), ...[...banda].reverse().map((s) => `${X(s.k).toFixed(1)},${Y(s.ic[0]).toFixed(1)}`)].join(' ') : '';
  const linea = puntos.map((s, i) => `${i ? 'L' : 'M'}${X(s.k).toFixed(1)} ${Y(s.p).toFixed(1)}`).join(' ');
  const ejeY = [0, 0.25, 0.5, 0.75, 1].map((v) => `<line class="nb-eje" x1="${m.izq}" x2="${m.izq + W}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${m.izq - 8}" y="${Y(v) + 4}" text-anchor="end">${pct(v)}</text>`).join('');
  const paso = Math.max(1, Math.ceil(puntos.length / 8));
  const ejeX = puntos.filter((_, i) => i % paso === 0 || i === puntos.length - 1).map((s) => `<text x="${X(s.k)}" y="${alto - 8}" text-anchor="middle">${s.k}</text>`).join('');
  const resumen = `${puntos.length} sesiones; de ${pct(puntos[0].p)} a ${pct(puntos.at(-1).p)}${referencia !== null ? `; referencia ${pct(referencia)}` : ''}.`;
  return `<figure class="nb-figura">
    <svg class="nb-grafica" viewBox="0 0 ${ancho} ${alto}" role="img" aria-labelledby="${id}-t ${id}-d">
      <title id="${id}-t">${esc(titulo)}</title><desc id="${id}-d">${esc(resumen)} Banda: intervalo de 95 %. Punto punteado: calidad baja. Punto relleno: con apoyo.</desc>
      ${ejeY}
      ${referencia !== null ? `<line class="nb-referencia" x1="${m.izq}" x2="${m.izq + W}" y1="${Y(referencia)}" y2="${Y(referencia)}"/><text x="${m.izq + 6}" y="${Y(referencia) + 16}" text-anchor="start">θ* ${pct(referencia)}</text>` : ''}
      ${poligono ? `<polygon class="nb-banda" points="${poligono}" data-banda/>` : ''}
      <path class="nb-linea" d="${linea}" data-linea/>
      ${puntos.map((s) => `<circle class="nb-punto" cx="${X(s.k).toFixed(1)}" cy="${Y(s.p).toFixed(1)}" r="4.5" data-calidad="${s.calidadBaja ? 'baja' : 'ok'}" data-apoyo="${s.apoyo >= 0.1 ? 'si' : 'no'}"><title>Sesión ${s.k}: ${pct(s.p)} (${s.n} respuestas)</title></circle>`).join('')}
      ${ejeX}
    </svg>
    <figcaption class="nb-leyenda">${esc(titulo)}. Eje horizontal: número de sesión. ${esc(resumen)}</figcaption>
    <details class="nb-datos-tabla"><summary>Ver los datos</summary><table><thead><tr><th scope="col">Sesión</th><th scope="col">Precisión</th><th scope="col">IC 95 %</th><th scope="col">n</th><th scope="col">Calidad</th><th scope="col">Apoyo</th></tr></thead><tbody>${puntos.map((s) => `<tr><td>${s.k}</td><td>${pct(s.p)}</td><td>${s.ic ? `${pct(s.ic[0])} a ${pct(s.ic[1])}` : '—'}</td><td>${s.n}</td><td>${s.calidadBaja ? 'baja' : 'suficiente'}</td><td>${pct(s.apoyo ?? 0)}</td></tr>`).join('')}</tbody></table></details>
  </figure>`;
}

// Mini trayectoria para fichas contextuales (sin ejes).
export function chispaSVG(serie, { ancho = 220, alto = 48 } = {}) {
  const puntos = serie.filter((s) => s.p !== null && s.p !== undefined);
  if (puntos.length < 2) return '';
  const X = (i) => 4 + (i / (puntos.length - 1)) * (ancho - 8);
  const Y = (p) => 4 + (1 - p) * (alto - 8);
  return `<svg class="nb-grafica nb-chispa" viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="Precisión por sesión: de ${pct(puntos[0].p)} a ${pct(puntos.at(-1).p)} en ${puntos.length} sesiones"><path class="nb-linea" d="${puntos.map((s, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(s.p).toFixed(1)}`).join(' ')}" data-linea/></svg>`;
}
