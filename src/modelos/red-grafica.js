// Red de indicadores dibujada (MOD-10, etapa 3, lote L6; docs/propuesta/propuesta.md, B.6). HTML puro.
// Va aparte de src/panel/graficas.js: es una gráfica de Modelos del niño, no del panel.
import { esc } from '../html.js';

const N = (x) => x !== null && x !== undefined && Number.isFinite(x);
const r1 = (x) => Math.round(x * 10) / 10;

// red: salida de redDeIndicadores ({ disponible, n, aristas: [{ a, b, peso, ic, estable }] }). Solo se
// dibujan los pares estables (intervalo que deja fuera el 0). El grosor es la magnitud y el estilo de
// la línea es el signo (continua o discontinua), nunca solo el color. La tabla sigue al lado: es la
// alternativa para lector de pantalla. Exploratoria: no indica causas.
export const LECTURA_RED = 'Muestra qué indicadores suben y bajan juntos en este niño, descontando los demás. Es exploratoria: no indica causas.';
const dec2 = (x) => (Math.round(x * 100) / 100).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function redSVG(red, { nombre = (id) => id } = {}) {
  if (!red?.disponible) return '';
  const nodos = [...new Set(red.aristas.flatMap((x) => [x.a, x.b]))];
  const estables = red.aristas.filter((x) => x.estable && N(x.peso));
  const W = 320;
  const H = 250;
  const cx = W / 2;
  const cy = H / 2;
  const R = 92;
  const pos = new Map(nodos.map((id, i) => {
    const t = -Math.PI / 2 + (2 * Math.PI * i) / nodos.length;
    return [id, [r1(cx + R * Math.cos(t)), r1(cy + R * Math.sin(t))]];
  }));
  const relacion = (x) => (x.peso > 0 ? 'suben y bajan juntos' : 'cuando uno sube, el otro baja');
  const aristas = estables
    .map((x) => {
      const [x1, y1] = pos.get(x.a);
      const [x2, y2] = pos.get(x.b);
      const grosor = r1(1.5 + 6 * Math.min(1, Math.abs(x.peso)));
      return `<line class="g-arista${x.peso < 0 ? ' g-negativa' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${grosor}"><title>${esc(`${nombre(x.a)} y ${nombre(x.b)}: ${relacion(x)} (${dec2(x.peso)})`)}</title></line>`;
    })
    .join('');
  const circulos = nodos
    .map((id) => {
      const [x, y] = pos.get(id);
      return `<g class="g-nodo"><circle cx="${x}" cy="${y}" r="19"/><text x="${x}" y="${r1(y + 4.5)}" text-anchor="middle">${esc(id)}</text><title>${esc(nombre(id))}</title></g>`;
    })
    .join('');
  const etiqueta = estables.length
    ? `Red de ${nodos.length} indicadores con ${estables.length} ${estables.length === 1 ? 'par estable' : 'pares estables'}: ${estables.map((x) => `${x.a} y ${x.b}, ${relacion(x)} (${dec2(x.peso)})`).join('; ')}. Exploratoria: no indica causas.`
    : `Red de ${nodos.length} indicadores sin pares estables. Exploratoria: no indica causas.`;
  return `<figure class="grafica grafica-grafo" data-grafica="red">
    <figcaption><strong>Red de indicadores</strong><span class="g-n"> · ${red.n} sesiones · ${estables.length} ${estables.length === 1 ? 'par estable' : 'pares estables'}</span></figcaption>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(etiqueta)}">${aristas}${circulos}</svg>
    <ul class="nb-leyenda">
      <li><svg viewBox="0 0 28 16" aria-hidden="true"><path d="M2 8H26" stroke="currentColor" stroke-width="3"/></svg>Suben y bajan juntos</li>
      <li><svg viewBox="0 0 28 16" aria-hidden="true"><path d="M2 8H26" stroke="currentColor" stroke-width="3" stroke-dasharray="4 3"/></svg>Cuando uno sube, el otro baja</li>
      <li>Más gruesa: relación más fuerte</li>
      ${nodos.map((id) => `<li><strong>${esc(id)}</strong> ${esc(nombre(id))}</li>`).join('')}
    </ul>
    <p class="g-lectura">${esc(LECTURA_RED)}</p>
  </figure>`;
}
